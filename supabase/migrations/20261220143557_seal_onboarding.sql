-- Identidad de la persona y solicitud del Sello Renova.
-- donor_profiles pasa a ser person_profiles: la misma persona puede donar y ser responsable
-- de una organización, y sus datos viven en un solo lugar.

do $$
begin
  if exists (select 1 from public.donor_profiles) then
    raise exception 'donor_profiles ya tiene datos: no se reemplaza.';
  end if;
end;
$$;
drop table public.donor_profiles;

create type public.kyc_status as enum ('none', 'pending', 'approved', 'rejected', 'expired');

create table public.person_profiles (
  user_id uuid primary key references public.users (id) on delete restrict,
  first_name text not null check (btrim(first_name) <> ''),
  last_name text not null default '',
  document_type text not null check (document_type in ('CC', 'CE', 'PPT', 'PASSPORT', 'NIT')),
  document_number text not null check (document_number ~ '^[A-Z0-9]{4,20}$'),
  address text not null check (btrim(address) <> ''),
  city text not null check (btrim(city) <> ''),
  department_code text not null references public.departments (code) on delete restrict,
  kyc_status public.kyc_status not null default 'none',
  kyc_provider_id text,
  kyc_expires_at timestamptz,
  kyc_updated_at timestamptz,
  verification_status public.verification_status not null default 'pending',
  verified_by uuid references public.users (id) on delete set null,
  verified_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint person_has_last_name check (document_type = 'NIT' or btrim(last_name) <> ''),
  constraint person_verified_has_date check (verification_status <> 'verified' or verified_at is not null)
);
comment on table public.person_profiles is 'Datos personales del donador o del responsable de una organización. Nunca van a la blockchain.';
comment on column public.person_profiles.kyc_status is 'Estado del KYC de Pollar, informado por la app de la persona. La decisión final es de Renova.';
comment on column public.person_profiles.verification_status is 'Verificación que hace el equipo de Renova.';
create index person_profiles_department_idx on public.person_profiles (department_code);
create index person_profiles_status_idx on public.person_profiles (verification_status);
create index person_profiles_verified_by_idx on public.person_profiles (verified_by);
create trigger person_profiles_updated_at before update on public.person_profiles
  for each row execute function public.set_updated_at();
alter table public.person_profiles enable row level security;
revoke all on public.person_profiles from anon, authenticated;
grant select, insert, update, delete on public.person_profiles to service_role;

-- Guarda los datos del responsable. Se bloquean mientras Renova revisa o después de aprobar.
create function public.save_person_profile(
  p_user_id uuid,
  p_first_name text,
  p_last_name text,
  p_document_type text,
  p_document_number text,
  p_address text,
  p_city text,
  p_department_code text
)
returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  perform 1 from public.users where id = p_user_id for update;
  if exists (
    select 1
    from public.institution_members m
    join public.institution_overview o on o.institution_id = m.institution_id
    where m.user_id = p_user_id and m.role = 'owner' and o.status in ('in_review', 'approved')
  ) then
    raise exception 'PROFILE_LOCKED';
  end if;

  insert into public.person_profiles as p (
    user_id, first_name, last_name, document_type, document_number, address, city, department_code
  )
  values (
    p_user_id, p_first_name, p_last_name, p_document_type, p_document_number, p_address, p_city, p_department_code
  )
  on conflict (user_id) do update set
    first_name = excluded.first_name,
    last_name = excluded.last_name,
    document_type = excluded.document_type,
    document_number = excluded.document_number,
    address = excluded.address,
    city = excluded.city,
    department_code = excluded.department_code;
end;
$$;

-- Califica la evaluación en el servidor: el navegador nunca recibe las respuestas correctas.
create function public.submit_quiz(
  p_user_id uuid, p_institution_id uuid, p_quiz_id text, p_answers jsonb
)
returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  v_total integer;
  v_wrong jsonb;
  v_passed boolean;
begin
  select count(*), coalesce(jsonb_agg(q.id order by q.position) filter (
    where o.id is distinct from (p_answers ->> q.id)
  ), '[]'::jsonb)
  into v_total, v_wrong
  from public.quiz_questions q
  join public.quiz_options o on o.question_id = q.id and o.is_correct
  where q.quiz_id = p_quiz_id;

  if v_total = 0 then
    raise exception 'QUIZ_NOT_FOUND';
  end if;
  v_passed := jsonb_array_length(v_wrong) = 0;

  insert into public.quiz_attempts (quiz_id, institution_id, user_id, correct_count, passed)
  values (p_quiz_id, p_institution_id, p_user_id, v_total - jsonb_array_length(v_wrong), v_passed);

  return jsonb_build_object('passed', v_passed, 'wrongQuestionIds', v_wrong);
end;
$$;

-- Envía la solicitud del Sello solo si todos los pasos anteriores están completos.
create function public.submit_seal_application(
  p_user_id uuid, p_institution_id uuid, p_require_kyc boolean
)
returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  v_overview public.institution_overview;
  v_kyc public.kyc_status;
  v_application_id uuid;
begin
  -- Un solo envío a la vez por organización.
  perform 1 from public.institutions where id = p_institution_id for update;
  if not exists (
    select 1 from public.institution_members
    where institution_id = p_institution_id and user_id = p_user_id and role = 'owner'
  ) then
    raise exception 'NOT_OWNER';
  end if;

  select * into v_overview from public.institution_overview where institution_id = p_institution_id;
  if v_overview.status in ('in_review', 'approved') then
    raise exception 'ALREADY_SUBMITTED';
  end if;
  if not v_overview.finance_passed then
    raise exception 'FINANCE_PENDING';
  end if;
  if not v_overview.training_completed then
    raise exception 'TRAINING_PENDING';
  end if;

  select kyc_status into v_kyc from public.person_profiles where user_id = p_user_id;
  if not found then
    raise exception 'PROFILE_PENDING';
  end if;
  if p_require_kyc and v_kyc <> 'approved' then
    raise exception 'KYC_PENDING';
  end if;

  insert into public.seal_applications (institution_id, submitted_by)
  values (p_institution_id, p_user_id)
  returning id into v_application_id;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, data)
  values (p_user_id, 'seal.requested', 'seal_application', v_application_id::text,
          jsonb_build_object('institutionId', p_institution_id, 'kycStatus', v_kyc));

  return v_application_id;
end;
$$;

-- La sesión ahora incluye el perfil, los videos vistos y las notas de la última revisión.
create or replace function public.get_user_session(p_pollar_user_id text, p_network public.stellar_network)
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'id', u.id,
    'email', u.email,
    'displayName', u.display_name,
    'disabled', u.disabled_at is not null,
    'wallet', (
      select jsonb_build_object('address', w.address, 'network', w.network, 'custody', w.custody)
      from public.wallets w
      where w.user_id = u.id and w.network = p_network and w.is_primary
    ),
    'profile', (
      select jsonb_build_object(
        'firstName', p.first_name, 'lastName', p.last_name,
        'documentType', p.document_type, 'documentNumber', p.document_number,
        'address', p.address, 'city', p.city, 'departmentCode', p.department_code,
        'kycStatus', p.kyc_status
      )
      from public.person_profiles p
      where p.user_id = u.id
    ),
    'isSuperAdmin', exists (
      select 1 from public.user_roles ur join public.roles r on r.id = ur.role_id
      where ur.user_id = u.id and r.is_superuser
    ),
    'permissions', coalesce((
      select jsonb_agg(distinct rp.permission_id)
      from public.user_roles ur join public.role_permissions rp on rp.role_id = ur.role_id
      where ur.user_id = u.id
    ), '[]'::jsonb),
    'institution', (
      select jsonb_build_object(
        'id', i.id, 'slug', i.slug, 'name', i.name, 'contactEmail', i.contact_email,
        'locality', i.locality, 'department', d.name, 'avatarColor', i.avatar_color,
        'memberRole', m.role, 'status', o.status, 'sealIssuedAt', o.seal_issued_at,
        'financePassed', o.finance_passed, 'trainingCompleted', o.training_completed,
        'sealSubmitted', o.status in ('in_review', 'approved'),
        'reviewNotes', (
          select a.review_notes from public.seal_applications a
          where a.institution_id = i.id order by a.submitted_at desc limit 1
        ),
        'watchedVideoIds', coalesce((
          select jsonb_agg(v.video_id order by v.video_id)
          from public.training_video_progress v where v.institution_id = i.id
        ), '[]'::jsonb)
      )
      from public.institution_members m
      join public.institutions i on i.id = m.institution_id
      join public.institution_overview o on o.institution_id = i.id
      left join public.departments d on d.code = i.department_code
      where m.user_id = u.id
      order by m.joined_at
      limit 1
    )
  )
  from public.users u
  where u.pollar_user_id = p_pollar_user_id;
$$;

revoke execute on function public.save_person_profile(uuid, text, text, text, text, text, text, text)
  from public, anon, authenticated;
revoke execute on function public.submit_quiz(uuid, uuid, text, jsonb) from public, anon, authenticated;
revoke execute on function public.submit_seal_application(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function public.save_person_profile(uuid, text, text, text, text, text, text, text) to service_role;
grant execute on function public.submit_quiz(uuid, uuid, text, jsonb) to service_role;
grant execute on function public.submit_seal_application(uuid, uuid, boolean) to service_role;
