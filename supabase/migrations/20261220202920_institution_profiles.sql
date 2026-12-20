-- Perfil de cada organización, sus medidas de confianza y los aportes de la propia Renova.

alter table public.institutions
  add column suspended_at timestamptz,
  add column suspension_reason text,
  add constraint institutions_suspension_check check ((suspended_at is null) = (suspension_reason is null));
comment on column public.institutions.suspended_at is
  'Aviso público de Renova. No detiene campañas ni pagos: el dinero sigue las reglas de cada contrato.';

alter table public.donations add column is_from_renova boolean not null default false;
comment on column public.donations.is_from_renova is 'La hizo el equipo a nombre de Renova: se muestra con su nombre.';

-- ---------------------------------------------------------------------------
-- 1. Lo que ya existía, con la organización y los aportes de Renova
-- ---------------------------------------------------------------------------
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
      'slug', i.slug,
      'name', i.name,
      'avatarColor', i.avatar_color,
      'suspended', i.suspended_at is not null,
      -- Nulo cuando no tiene un sello vigente.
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
               dd.tx_hash as "txHash", dd.confirmed_at as "confirmedAt",
               dn.is_from_renova as "fromRenova"
        from public.donation_details dd
        join public.donations dn on dn.id = dd.id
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

create or replace function public.get_admin_overview()
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'totals', (
      select jsonb_build_object(
        'raisedCop', coalesce(sum(t.raised_cop), 0),
        'releasedCop', coalesce(sum(t.released_cop), 0),
        'donors', (select count(distinct donor_id) from public.donation_details where status = 'confirmed'),
        'donations', (select count(*) from public.donation_details where status = 'confirmed'),
        'payments', (select count(*) from public.milestone_progress where status = 'released')
      )
      from public.campaign_totals t
    ),
    'institutions', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', i.id, 'name', i.name, 'contactEmail', i.contact_email, 'createdAt', i.created_at,
        'status', o.status, 'suspended', i.suspended_at is not null,
        'financePassed', o.finance_passed, 'trainingCompleted', o.training_completed,
        'campaigns', (
          select count(*) from public.campaigns c
          where c.institution_id = i.id and c.published_at is not null and c.deleted_at is null
        ),
        'raisedCop', (
          select coalesce(sum(t.raised_cop), 0) from public.campaigns c
          join public.campaign_totals t on t.campaign_id = c.id where c.institution_id = i.id
        )
      ) order by i.created_at desc), '[]'::jsonb)
      from public.institutions i
      join public.institution_overview o on o.institution_id = i.id
    ),
    -- Un borrador todavía es privado de la organización.
    'campaigns', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', c.id, 'title', c.title, 'institutionName', i.name, 'status', c.status,
        'goalCop', c.goal_cop, 'raisedCop', t.raised_cop, 'releasedCop', t.released_cop,
        'donors', t.donors_count, 'contractId', e.contract_id,
        'milestones', (select count(*) from public.milestone_progress mp where mp.campaign_id = c.id),
        'paidMilestones', (
          select count(*) from public.milestone_progress mp
          where mp.campaign_id = c.id and mp.status = 'released'
        )
      ) order by c.created_at desc), '[]'::jsonb)
      from public.campaigns c
      join public.institutions i on i.id = c.institution_id
      join public.campaign_totals t on t.campaign_id = c.id
      left join public.escrows e on e.campaign_id = c.id
      where c.status <> 'draft' and c.deleted_at is null
    ),
    'donations', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', d.id, 'campaignTitle', c.title, 'amountCop', d.amount_cop, 'amountUsdc', d.amount_usdc,
        'confirmedAt', d.confirmed_at, 'txHash', d.tx_hash,
        'fromRenova', dn.is_from_renova, 'donorEmail', u.email, 'donorAddress', w.address,
        'certificateNumber', (
          select dc.number from public.donation_certificates dc
          where dc.donation_id = d.id and dc.annulled_at is null
        )
      ) order by d.confirmed_at desc), '[]'::jsonb)
      from (
        select * from public.donation_details where status = 'confirmed'
        order by confirmed_at desc limit 500
      ) d
      join public.donations dn on dn.id = d.id
      join public.campaigns c on c.id = d.campaign_id
      join public.users u on u.id = d.donor_id
      join public.wallets w on w.id = d.wallet_id
    ),
    'activity', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', a.id, 'action', a.action, 'createdAt', a.created_at, 'actorEmail', u.email,
        'subject', case a.entity_type
          when 'campaign' then (select c.title from public.campaigns c where c.id::text = a.entity_id)
          when 'institution' then (select i.name from public.institutions i where i.id::text = a.entity_id)
          when 'seal_application' then (
            select i.name from public.seal_applications s
            join public.institutions i on i.id = s.institution_id where s.id::text = a.entity_id
          )
          when 'milestone' then (
            select c.title || ' · ' || m.title from public.campaign_milestones m
            join public.campaigns c on c.id = m.campaign_id where m.id::text = a.entity_id
          )
          when 'donation_certificate' then (
            select c.title from public.donation_certificates dc
            join public.donation_details dd on dd.id = dc.donation_id
            join public.campaigns c on c.id = dd.campaign_id where dc.id::text = a.entity_id
          )
          when 'file' then (select f.name from public.files f where f.id::text = a.entity_id)
        end
      ) order by a.id desc), '[]'::jsonb)
      from (select * from public.audit_logs order by id desc limit 200) a
      left join public.users u on u.id = a.actor_id
    )
  );
$$;

-- ---------------------------------------------------------------------------
-- 2. Perfil de la organización
-- ---------------------------------------------------------------------------

-- Solo datos que cualquiera puede ver: ni contacto, ni responsable, ni motivos.
create function public.institution_json(p_institution_id uuid)
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'id', i.id, 'slug', i.slug, 'name', i.name, 'avatarColor', i.avatar_color,
    'website', i.website, 'instagram', i.instagram, 'createdAt', i.created_at,
    'sealIssuedAt', o.seal_issued_at,
    'sealRevokedAt', case when o.seal_issued_at is null then (
      select max(s.revoked_at) from public.seals s where s.institution_id = i.id
    ) end,
    'suspendedAt', i.suspended_at,
    'financePassed', o.finance_passed,
    'trainingCompleted', o.training_completed,
    'identityVerified', exists (
      select 1 from public.institution_members m
      join public.person_profiles p on p.user_id = m.user_id
      where m.institution_id = i.id and m.role = 'owner' and p.kyc_status = 'approved'
    ),
    'donorsCount', (
      select count(distinct dd.donor_id) from public.donation_details dd
      join public.campaigns c on c.id = dd.campaign_id
      where c.institution_id = i.id and dd.status = 'confirmed'
    ),
    'renovaCop', (
      select coalesce(sum(dd.amount_cop), 0) from public.donation_details dd
      join public.donations dn on dn.id = dd.id and dn.is_from_renova
      join public.campaigns c on c.id = dd.campaign_id
      where c.institution_id = i.id and dd.status = 'confirmed'
    ),
    'campaigns', (
      select coalesce(jsonb_agg(public.campaign_json(c.id, false) order by c.published_at desc), '[]'::jsonb)
      from public.campaigns c
      where c.institution_id = i.id and c.deleted_at is null
        and c.status in ('active', 'awaiting_evidence', 'completed')
    )
  )
  from public.institutions i
  join public.institution_overview o on o.institution_id = i.id
  where i.id = p_institution_id;
$$;

-- Una organización es pública desde que Renova le otorga su primer sello.
create function public.get_public_institution(p_slug text)
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select public.institution_json(i.id) from public.institutions i
  where i.slug = p_slug and exists (select 1 from public.seals s where s.institution_id = i.id);
$$;

create function public.get_admin_institution(p_institution_id uuid)
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select public.institution_json(i.id) || jsonb_build_object(
    'status', o.status,
    'contactEmail', i.contact_email, 'phoneNumber', i.phone_number,
    'suspensionReason', i.suspension_reason,
    'sealRevocationReason', case when o.seal_issued_at is null then (
      select s.revocation_reason from public.seals s
      where s.institution_id = i.id order by s.revoked_at desc limit 1
    ) end,
    'responsible', (
      select jsonb_build_object(
        'name', p.first_name || ' ' || p.last_name,
        'documentType', p.document_type, 'documentNumber', p.document_number,
        'address', p.address, 'location', concat_ws(', ', mu.name, nullif(d.name, mu.name)),
        'kycStatus', p.kyc_status
      )
      from public.institution_members m
      join public.person_profiles p on p.user_id = m.user_id
      join public.municipalities mu on mu.code = p.municipality_code
      join public.departments d on d.code = mu.department_code
      where m.institution_id = i.id and m.role = 'owner'
      order by m.joined_at limit 1
    )
  )
  from public.institutions i
  join public.institution_overview o on o.institution_id = i.id
  where i.id = p_institution_id;
$$;

-- Sin sello la organización no puede crear campañas. Las que ya publicó siguen su curso.
create function public.set_institution_seal(
  p_reviewer_id uuid, p_institution_id uuid, p_active boolean, p_reason text
)
returns void
language plpgsql security invoker set search_path = ''
as $$
declare
  v_seal_id uuid;
begin
  perform 1 from public.institutions where id = p_institution_id for update;
  if not found then
    raise exception 'INSTITUTION_NOT_FOUND';
  end if;
  if p_active then
    if exists (
      select 1 from public.seals where institution_id = p_institution_id and revoked_at is null
    ) then
      raise exception 'SEAL_UNCHANGED';
    end if;
    if exists (
      select 1 from public.seal_applications where institution_id = p_institution_id and status = 'submitted'
    ) then
      raise exception 'SEAL_IN_REVIEW';
    end if;
    update public.seals set revoked_at = null, revocation_reason = null
    where id = (
      select id from public.seals where institution_id = p_institution_id order by revoked_at desc limit 1
    )
    returning id into v_seal_id;
  else
    if btrim(p_reason) = '' then
      raise exception 'REASON_REQUIRED';
    end if;
    update public.seals set revoked_at = now(), revocation_reason = btrim(p_reason)
    where institution_id = p_institution_id and revoked_at is null
    returning id into v_seal_id;
  end if;
  if v_seal_id is null then
    raise exception 'SEAL_UNCHANGED';
  end if;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, data)
  values (p_reviewer_id, case when p_active then 'seal.restored' else 'seal.revoked' end,
          'institution', p_institution_id::text,
          jsonb_build_object('sealId', v_seal_id, 'reason', nullif(btrim(p_reason), '')));
end;
$$;

-- Por ahora solo es un aviso público: no bloquea nada.
create function public.set_institution_suspension(
  p_reviewer_id uuid, p_institution_id uuid, p_suspended boolean, p_reason text
)
returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  if p_suspended and btrim(p_reason) = '' then
    raise exception 'REASON_REQUIRED';
  end if;
  update public.institutions set
    suspended_at = case when p_suspended then now() end,
    suspension_reason = case when p_suspended then btrim(p_reason) end
  where id = p_institution_id and (suspended_at is not null) <> p_suspended;
  if not found then
    raise exception 'SUSPENSION_UNCHANGED';
  end if;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, data)
  values (p_reviewer_id, case when p_suspended then 'institution.suspended' else 'institution.reactivated' end,
          'institution', p_institution_id::text, jsonb_build_object('reason', nullif(btrim(p_reason), '')));
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. Aportes de Renova
-- ---------------------------------------------------------------------------

-- Es una donación como cualquier otra, con las mismas reglas, firmada por el equipo.
create function public.create_renova_donation(
  p_user_id uuid, p_campaign_id uuid, p_amount_cop bigint,
  p_network public.stellar_network, p_tx_hash text default null
)
returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  v_quote jsonb := public.create_donation(p_user_id, p_campaign_id, p_amount_cop, p_network, p_tx_hash);
begin
  update public.donations set is_from_renova = true where id = (v_quote ->> 'donationId')::uuid;
  return v_quote;
end;
$$;

create function public.list_renova_donations()
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', dd.id, 'amountCop', dd.amount_cop, 'amountUsdc', dd.amount_usdc,
    'confirmedAt', dd.confirmed_at, 'txHash', dd.tx_hash,
    'campaignId', c.id, 'campaignTitle', c.title,
    'institutionName', i.name, 'institutionSlug', i.slug
  ) order by dd.confirmed_at desc), '[]'::jsonb)
  from public.donation_details dd
  join public.donations dn on dn.id = dd.id and dn.is_from_renova
  join public.campaigns c on c.id = dd.campaign_id
  join public.institutions i on i.id = c.institution_id
  where dd.status = 'confirmed';
$$;

revoke execute on function
  public.institution_json(uuid),
  public.get_public_institution(text),
  public.get_admin_institution(uuid),
  public.set_institution_seal(uuid, uuid, boolean, text),
  public.set_institution_suspension(uuid, uuid, boolean, text),
  public.create_renova_donation(uuid, uuid, bigint, public.stellar_network, text),
  public.list_renova_donations()
from public, anon, authenticated;
grant execute on function
  public.institution_json(uuid),
  public.get_public_institution(text),
  public.get_admin_institution(uuid),
  public.set_institution_seal(uuid, uuid, boolean, text),
  public.set_institution_suspension(uuid, uuid, boolean, text),
  public.create_renova_donation(uuid, uuid, bigint, public.stellar_network, text),
  public.list_renova_donations()
to service_role;
