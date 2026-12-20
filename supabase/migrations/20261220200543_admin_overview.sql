-- Resumen del equipo de Renova: totales y registros, siempre calculados desde los datos.

-- Incluye lo ya pagado: Renova puede cambiar después qué archivos ven los donantes.
create or replace function public.list_evidence_queue()
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', s.id,
    'milestoneId', mp.milestone_id,
    'milestoneTitle', mp.title,
    'position', mp.position + 1,
    'milestonesCount', (select count(*) from public.campaign_milestones x where x.campaign_id = c.id),
    'amountCop', mp.amount_cop,
    'amountUsdc', mp.amount_usdc,
    'status', mp.status,
    'message', s.message,
    'submittedAt', s.submitted_at,
    'campaignTitle', c.title,
    'institutionName', i.name,
    'contractId', e.contract_id,
    'approveTxHash', mp.approve_tx_hash,
    'releaseTxHash', mp.release_tx_hash,
    'releasedAt', mp.released_at,
    'evidenceTxHash', (
      select t.tx_hash from public.chain_transactions t
      where t.milestone_id = mp.milestone_id and t.kind = 'submit_evidence'
        and t.status = 'confirmed' and t.created_at >= s.submitted_at
      order by t.confirmed_at desc limit 1
    ),
    'files', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', f.id, 'name', f.name, 'size', f.size_bytes,
        'isPublic', sf.is_public, 'mimeType', f.mime_type
      ) order by f.uploaded_at), '[]'::jsonb)
      from public.submission_files sf join public.files f on f.id = sf.file_id
      where sf.submission_id = s.id
    )
  ) order by s.submitted_at), '[]'::jsonb)
  from public.milestone_progress mp
  join public.milestone_submissions s on s.id = mp.last_submission_id
  join public.campaigns c on c.id = mp.campaign_id and c.deleted_at is null
  join public.institutions i on i.id = c.institution_id
  join public.escrows e on e.campaign_id = c.id
  where mp.status in ('in_review', 'approved', 'released');
$$;

create function public.get_admin_overview()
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
        'status', o.status, 'financePassed', o.finance_passed, 'trainingCompleted', o.training_completed,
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
        'donorEmail', u.email, 'donorAddress', w.address,
        'certificateNumber', (
          select dc.number from public.donation_certificates dc
          where dc.donation_id = d.id and dc.annulled_at is null
        )
      ) order by d.confirmed_at desc), '[]'::jsonb)
      from (
        select * from public.donation_details where status = 'confirmed'
        order by confirmed_at desc limit 500
      ) d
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

revoke execute on function public.get_admin_overview(), public.list_evidence_queue()
from public, anon, authenticated;
grant execute on function public.get_admin_overview(), public.list_evidence_queue() to service_role;
