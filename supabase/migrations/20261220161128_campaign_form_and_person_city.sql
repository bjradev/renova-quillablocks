-- El formulario de campaña pregunta cada dato una sola vez y toda ciudad sale de la lista del DANE.

-- ---------------------------------------------------------------------------
-- 1. La ciudad de cada persona deja de ser texto libre
-- ---------------------------------------------------------------------------
alter table public.person_profiles
  add column municipality_code text references public.municipalities (code) on delete restrict;
update public.person_profiles p set municipality_code = m.code
from public.municipalities m
where m.department_code = p.department_code and lower(m.name) = lower(btrim(p.city));
-- Si una ciudad no se reconoce, esta línea detiene la migración y no se pierde nada.
alter table public.person_profiles alter column municipality_code set not null;
alter table public.person_profiles drop column city, drop column department_code;
create index person_profiles_municipality_idx on public.person_profiles (municipality_code);

drop function public.save_person_profile(uuid, text, text, text, text, text, text, text);
create function public.save_person_profile(
  p_user_id uuid,
  p_first_name text,
  p_last_name text,
  p_document_type text,
  p_document_number text,
  p_address text,
  p_municipality_code text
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
    user_id, first_name, last_name, document_type, document_number, address, municipality_code
  )
  values (
    p_user_id, p_first_name, p_last_name, p_document_type, p_document_number, p_address, p_municipality_code
  )
  on conflict (user_id) do update set
    first_name = excluded.first_name,
    last_name = excluded.last_name,
    document_type = excluded.document_type,
    document_number = excluded.document_number,
    address = excluded.address,
    municipality_code = excluded.municipality_code;
end;
$$;
revoke execute on function public.save_person_profile(uuid, text, text, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.save_person_profile(uuid, text, text, text, text, text, text) to service_role;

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
        'address', p.address, 'city', mu.name,
        'municipalityCode', mu.code, 'departmentCode', mu.department_code,
        'kycStatus', p.kyc_status
      )
      from public.person_profiles p
      join public.municipalities mu on mu.code = p.municipality_code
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
        'avatarColor', i.avatar_color,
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
      where m.user_id = u.id
      order by m.joined_at
      limit 1
    )
  )
  from public.users u
  where u.pollar_user_id = p_pollar_user_id;
$$;

-- Ubicación de la organización que ningún formulario pedía. Solo se quita si está vacía.
do $$
begin
  if exists (select 1 from public.institutions where locality is not null or department_code is not null) then
    raise exception 'institutions ya tiene ubicación: no se quita.';
  end if;
end;
$$;
alter table public.institutions drop column locality, drop column department_code;

-- ---------------------------------------------------------------------------
-- 2. Campaña: cada hito es un entregable con su pago
-- ---------------------------------------------------------------------------
-- Los entregables que ya existían pasan a la lista de hitos, sin monto, para no perderlos.
do $$
begin
  if exists (
    select 1 from public.campaigns c join public.campaign_deliverables d on d.campaign_id = c.id
    where c.status <> 'draft'
  ) then
    raise exception 'Hay campañas enviadas con entregables: se deben unir a mano.';
  end if;
  if exists (select 1 from public.campaigns where activity_date is not null) then
    raise exception 'Hay campañas con fecha de actividad: no se quita.';
  end if;
end;
$$;
insert into public.campaign_milestones (campaign_id, position, title, amount_cop)
select d.campaign_id,
  coalesce((select max(m.position) + 1 from public.campaign_milestones m where m.campaign_id = d.campaign_id), 0)
    + row_number() over (partition by d.campaign_id order by d.position) - 1,
  d.title, 0
from public.campaign_deliverables d;
drop table public.campaign_deliverables;
alter table public.campaigns drop column activity_date;
comment on table public.campaign_milestones is 'Entregable comprobable y el pago que libera cuando Renova aprueba su evidencia.';
comment on column public.campaigns.goal_cop is 'Suma del presupuesto. La calcula save_campaign_draft.';

-- Los documentos se suben junto al presupuesto que respaldan.
alter type public.campaign_wizard_step rename to campaign_wizard_step_old;
create type public.campaign_wizard_step as enum ('project', 'money', 'results', 'review');
alter table public.campaigns alter column wizard_step drop default;
alter table public.campaigns alter column wizard_step type public.campaign_wizard_step
  using (case wizard_step::text when 'documents' then 'money' else wizard_step::text end)::public.campaign_wizard_step;
alter table public.campaigns alter column wizard_step set default 'project';
drop type public.campaign_wizard_step_old;

create or replace function public.campaign_json(p_campaign_id uuid, p_private boolean)
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'id', c.id,
    'institutionId', c.institution_id,
    'title', c.title,
    'summary', c.summary,
    -- Bogotá es municipio y departamento a la vez: se muestra una sola vez.
    'location', concat_ws(', ', mu.name, nullif(d.name, mu.name)),
    'departmentCode', c.department_code,
    'municipalityCode', c.municipality_code,
    -- La dirección exacta no es pública: en muchas actividades hay niños.
    'address', case when p_private then c.address end,
    'imageUrl', c.cover_image_url,
    'imageAlt', c.cover_image_alt,
    'raisedCop', t.raised_cop,
    'goalCop', c.goal_cop,
    'donorsCount', t.donors_count,
    'releasedCop', t.released_cop,
    'daysLeft', case
      when c.ends_at is null then c.duration_days
      else greatest(0, ceil(extract(epoch from c.ends_at - now()) / 86400))::integer
    end,
    'createdAt', (coalesce(c.published_at, c.created_at) at time zone 'America/Bogota')::date,
    'featured', c.is_featured,
    'status', c.status,
    'wizardStep', c.wizard_step,
    'institution', jsonb_build_object(
      'name', i.name,
      'avatarColor', i.avatar_color,
      'verifiedAt', 'Sello Renova · Verificada ' || extract(year from s.issued_at at time zone 'America/Bogota')
    ),
    'escrow', (
      select jsonb_build_object(
        'contractId', e.contract_id, 'network', e.network, 'copPerUsdc', e.cop_per_usdc
      )
      from public.escrows e where e.campaign_id = c.id and e.contract_id is not null
    ),
    'budgetItems', coalesce((
      select jsonb_agg(jsonb_build_object('id', b.id, 'title', b.title, 'amountCop', b.amount_cop) order by b.position)
      from public.campaign_budget_items b where b.campaign_id = c.id
    ), '[]'::jsonb),
    'paymentMilestones', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', m.milestone_id, 'title', m.title, 'amountCop', m.amount_cop, 'amountUsdc', m.amount_usdc,
        'status', m.status, 'isFunded', m.is_funded,
        'releaseTxHash', m.release_tx_hash, 'releasedAt', m.released_at,
        'evidenceTxHash', (
          select x.tx_hash from public.chain_transactions x
          join public.milestone_submissions ls on ls.id = m.last_submission_id
          where x.milestone_id = m.milestone_id and x.kind = 'submit_evidence'
            and x.status = 'confirmed' and x.created_at >= ls.submitted_at
          order by x.confirmed_at desc limit 1
        ),
        'reviewNotes', case when p_private then (
          select ls.review_notes from public.milestone_submissions ls where ls.id = m.last_submission_id
        ) end
      ) order by m.position)
      from public.milestone_progress m where m.campaign_id = c.id
    ), '[]'::jsonb),
    'evidence', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', f.id, 'milestoneId', ms.milestone_id, 'name', f.name, 'size', f.size_bytes,
        'mimeType', f.mime_type, 'sha256', f.sha256, 'isPublic', sf.is_public, 'uploadedAt', f.uploaded_at
      ) order by f.uploaded_at)
      from public.submission_files sf
      join public.milestone_submissions ms on ms.id = sf.submission_id
      join public.campaign_milestones cm on cm.id = ms.milestone_id
      join public.files f on f.id = sf.file_id
      where cm.campaign_id = c.id and (p_private or sf.is_public)
    ), '[]'::jsonb),
    'donations', coalesce((
      select jsonb_agg(to_jsonb(x) order by x."confirmedAt" desc)
      from (
        select dd.id, dd.amount_cop as "amountCop", dd.amount_usdc as "amountUsdc",
               dd.tx_hash as "txHash", dd.confirmed_at as "confirmedAt"
        from public.donation_details dd
        where dd.campaign_id = c.id and dd.status = 'confirmed'
        order by dd.confirmed_at desc
        limit case when p_private then null else 10 end
      ) x
    ), '[]'::jsonb),
    'supportingDocuments', case when p_private then coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', f.id, 'kind', cd.kind, 'name', f.name, 'size', f.size_bytes, 'uploadedAt', f.uploaded_at
      ) order by f.uploaded_at)
      from public.campaign_documents cd join public.files f on f.id = cd.file_id
      where cd.campaign_id = c.id
    ), '[]'::jsonb) else '[]'::jsonb end,
    'reviewDecision', case when p_private then (
      select jsonb_build_object(
        'reason', r.reason, 'details', r.details, 'reviewerName', 'Equipo Renova',
        'decidedAt', (r.decided_at at time zone 'America/Bogota')::date,
        'previousStatus', r.previous_status,
        'missingItems', coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', ri.id, 'label', ri.label, 'detail', ri.detail, 'resolved', ri.resolved_at is not null
          ) order by ri.position)
          from public.campaign_review_issues ri where ri.review_id = r.id
        ), '[]'::jsonb),
        'responses', coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', rr.id, 'kind', rr.kind, 'message', rr.message, 'submittedAt', rr.submitted_at,
            'documents', coalesce((
              select jsonb_agg(jsonb_build_object(
                'id', f.id, 'kind', cd.kind, 'name', f.name, 'size', f.size_bytes, 'uploadedAt', f.uploaded_at
              ) order by f.uploaded_at)
              from public.campaign_documents cd join public.files f on f.id = cd.file_id
              where cd.response_id = rr.id
            ), '[]'::jsonb)
          ) order by rr.submitted_at)
          from public.campaign_review_responses rr where rr.review_id = r.id
        ), '[]'::jsonb)
      )
      from public.campaign_reviews r
      where r.campaign_id = c.id and r.decision <> 'approved'
      order by r.decided_at desc limit 1
    ) end
  )
  from public.campaigns c
  join public.institutions i on i.id = c.institution_id
  join public.campaign_totals t on t.campaign_id = c.id
  left join public.departments d on d.code = c.department_code
  left join public.municipalities mu on mu.code = c.municipality_code
  left join public.seals s on s.institution_id = i.id and s.revoked_at is null
  where c.id = p_campaign_id;
$$;

create or replace function public.save_campaign_draft(
  p_user_id uuid, p_institution_id uuid, p_campaign_id uuid, p_draft jsonb
)
returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  v_id uuid := coalesce(p_campaign_id, gen_random_uuid());
begin
  if p_campaign_id is null then
    if not exists (
      select 1 from public.seals where institution_id = p_institution_id and revoked_at is null
    ) then
      raise exception 'SEAL_REQUIRED';
    end if;
    insert into public.campaigns (id, institution_id, created_by, slug)
    values (v_id, p_institution_id, p_user_id, 'campana-' || v_id);
  else
    perform public.lock_institution_campaign(p_institution_id, v_id, array['draft']::public.campaign_status[]);
  end if;

  update public.campaigns set
    title = btrim(p_draft ->> 'title'),
    summary = btrim(p_draft ->> 'summary'),
    department_code = nullif(p_draft ->> 'departmentCode', ''),
    municipality_code = nullif(p_draft ->> 'municipalityCode', ''),
    address = btrim(p_draft ->> 'address'),
    cover_image_url = nullif(p_draft ->> 'imageUrl', ''),
    cover_image_alt = nullif(btrim(p_draft ->> 'title'), ''),
    -- La meta es la suma del presupuesto: no se pregunta aparte.
    goal_cop = coalesce((
      select sum((x ->> 'amountCop')::bigint) from jsonb_array_elements(p_draft -> 'budgetItems') x
    ), 0),
    duration_days = (p_draft ->> 'daysLeft')::smallint,
    wizard_step = (p_draft ->> 'wizardStep')::public.campaign_wizard_step
  where id = v_id;

  delete from public.campaign_budget_items where campaign_id = v_id;
  insert into public.campaign_budget_items (campaign_id, position, title, amount_cop)
  select v_id, row_number() over (order by x.n) - 1, btrim(x.item ->> 'title'), (x.item ->> 'amountCop')::bigint
  from jsonb_array_elements(p_draft -> 'budgetItems') with ordinality as x(item, n)
  where btrim(x.item ->> 'title') <> '' or (x.item ->> 'amountCop')::bigint > 0;

  delete from public.campaign_milestones where campaign_id = v_id;
  insert into public.campaign_milestones (campaign_id, position, title, amount_cop)
  select v_id, row_number() over (order by x.n) - 1, btrim(x.item ->> 'title'), (x.item ->> 'amountCop')::bigint
  from jsonb_array_elements(p_draft -> 'paymentMilestones') with ordinality as x(item, n)
  where btrim(x.item ->> 'title') <> '' or (x.item ->> 'amountCop')::bigint > 0;

  delete from public.campaign_documents where campaign_id = v_id;
  perform public.attach_campaign_documents(
    p_institution_id, v_id,
    array(select jsonb_array_elements_text(p_draft -> 'documentIds'))::uuid[],
    'budget_support', null
  );
  return v_id;
end;
$$;

create or replace function public.submit_campaign(p_user_id uuid, p_institution_id uuid, p_campaign_id uuid)
returns void
language plpgsql security invoker set search_path = ''
as $$
declare
  v_campaign public.campaigns;
begin
  v_campaign := public.lock_institution_campaign(
    p_institution_id, p_campaign_id, array['draft']::public.campaign_status[]
  );
  if not exists (
    select 1 from public.seals where institution_id = p_institution_id and revoked_at is null
  ) then
    raise exception 'SEAL_REQUIRED';
  end if;
  if v_campaign.title = '' or v_campaign.summary = '' or v_campaign.municipality_code is null
     or v_campaign.address = ''
     or v_campaign.goal_cop <= 0
     or exists (
       select 1 from (
         select title, amount_cop from public.campaign_budget_items where campaign_id = p_campaign_id
         union all
         select title, amount_cop from public.campaign_milestones where campaign_id = p_campaign_id
       ) x where x.title = '' or x.amount_cop = 0
     )
     or not exists (
       select 1 from public.campaign_documents where campaign_id = p_campaign_id and kind = 'budget_support'
     ) then
    raise exception 'CAMPAIGN_INCOMPLETE';
  end if;
  if v_campaign.goal_cop is distinct from (
       select sum(amount_cop) from public.campaign_milestones where campaign_id = p_campaign_id) then
    raise exception 'CAMPAIGN_SUMS_MISMATCH';
  end if;

  update public.campaigns set status = 'in_review', submitted_at = now(), wizard_step = 'review'
  where id = p_campaign_id;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id)
  values (p_user_id, 'campaign.submitted', 'campaign', p_campaign_id::text);
end;
$$;
