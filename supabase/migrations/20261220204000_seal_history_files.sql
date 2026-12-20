-- El historial entrega los archivos del evento para mostrarlos como tarjeta.

create or replace function public.get_seal_application_history(
  p_application_id uuid,
  p_limit integer default 8,
  p_offset integer default 0
)
returns jsonb
language plpgsql stable security invoker set search_path = ''
as $$
declare
  v_institution_id uuid;
  v_limit integer := greatest(1, least(coalesce(p_limit, 8), 50));
  v_offset integer := greatest(coalesce(p_offset, 0), 0);
  v_total integer;
  v_items jsonb;
begin
  select a.institution_id into v_institution_id
  from public.seal_applications a
  where a.id = p_application_id;

  if not found then
    raise exception 'APPLICATION_NOT_FOUND';
  end if;

  with events as (
    select
      'audit-' || a.id::text as id,
      a.created_at as occurred_at,
      a.action,
      u.email as actor_email,
      case a.entity_type
        when 'campaign' then (select c.title from public.campaigns c where c.id::text = a.entity_id)
        when 'institution' then (select i.name from public.institutions i where i.id::text = a.entity_id)
        when 'seal_application' then (
          select i.name from public.seal_applications s
          join public.institutions i on i.id = s.institution_id
          where s.id::text = a.entity_id
        )
        when 'milestone' then (
          select c.title || ' · ' || m.title
          from public.campaign_milestones m
          join public.campaigns c on c.id = m.campaign_id
          where m.id::text = a.entity_id
        )
        when 'donation_certificate' then (
          select c.title from public.donation_certificates dc
          join public.donations d on d.id = dc.donation_id
          join public.escrows e on e.id = d.escrow_id
          join public.campaigns c on c.id = e.campaign_id
          where dc.id::text = a.entity_id
        )
        when 'file' then (select f.name from public.files f where f.id::text = a.entity_id)
      end as subject,
      nullif(a.data ->> 'reason', '') as detail,
      nullif(a.data ->> 'txHash', '') as tx_hash,
      nullif(a.data ->> 'contractId', '') as contract_id,
      case
        when a.entity_type = 'file' then coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', f.id,
            'name', f.name,
            'size', f.size_bytes
          ))
          from public.files f
          where f.id::text = a.entity_id
        ), '[]'::jsonb)
        when a.action = 'campaign.submitted' then coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', f.id,
            'name', f.name,
            'size', f.size_bytes
          ) order by f.name)
          from public.campaign_documents cd
          join public.files f on f.id = cd.file_id
          where cd.campaign_id::text = a.entity_id
        ), '[]'::jsonb)
        else '[]'::jsonb
      end as files
    from public.audit_logs a
    left join public.users u on u.id = a.actor_id
    where a.action <> 'role.granted'
      and (
        (a.entity_type = 'institution' and a.entity_id = v_institution_id::text)
        or (a.entity_type = 'seal_application' and exists (
          select 1 from public.seal_applications s
          where s.id::text = a.entity_id and s.institution_id = v_institution_id
        ))
        or (a.data ->> 'institutionId' = v_institution_id::text)
        or (a.entity_type = 'campaign' and exists (
          select 1 from public.campaigns c
          where c.id::text = a.entity_id and c.institution_id = v_institution_id
        ))
        or (a.entity_type = 'milestone' and exists (
          select 1 from public.campaign_milestones m
          join public.campaigns c on c.id = m.campaign_id
          where m.id::text = a.entity_id and c.institution_id = v_institution_id
        ))
        or (a.entity_type = 'file' and (
          exists (
            select 1 from public.submission_files sf
            join public.milestone_submissions ms on ms.id = sf.submission_id
            join public.campaign_milestones m on m.id = ms.milestone_id
            join public.campaigns c on c.id = m.campaign_id
            where sf.file_id::text = a.entity_id and c.institution_id = v_institution_id
          )
          or exists (
            select 1 from public.campaign_documents cd
            join public.campaigns c on c.id = cd.campaign_id
            where cd.file_id::text = a.entity_id and c.institution_id = v_institution_id
          )
        ))
        or (a.entity_type = 'donation_certificate' and exists (
          select 1 from public.donation_certificates dc
          join public.donations d on d.id = dc.donation_id
          join public.escrows e on e.id = d.escrow_id
          join public.campaigns c on c.id = e.campaign_id
          where dc.id::text = a.entity_id and c.institution_id = v_institution_id
        ))
      )

    union all

    select
      'profile-' || p.user_id::text,
      p.created_at,
      'profile.saved',
      u.email,
      p.first_name || ' ' || p.last_name,
      null,
      null,
      null,
      '[]'::jsonb
    from public.person_profiles p
    join public.institution_members m on m.user_id = p.user_id
    left join public.users u on u.id = p.user_id
    where m.institution_id = v_institution_id and m.role = 'owner'

    union all

    select
      'kyc-' || p.user_id::text,
      p.kyc_updated_at,
      'kyc.' || p.kyc_status::text,
      u.email,
      p.first_name || ' ' || p.last_name,
      null,
      null,
      null,
      '[]'::jsonb
    from public.person_profiles p
    join public.institution_members m on m.user_id = p.user_id
    left join public.users u on u.id = p.user_id
    where m.institution_id = v_institution_id
      and m.role = 'owner'
      and p.kyc_updated_at is not null
      and p.kyc_status <> 'none'

    union all

    select
      'quiz-' || q.id::text,
      q.attempted_at,
      case when q.passed then 'quiz.passed' else 'quiz.failed' end,
      u.email,
      'Evaluación de fondos',
      q.correct_count::text || ' respuestas correctas',
      null,
      null,
      '[]'::jsonb
    from public.quiz_attempts q
    left join public.users u on u.id = q.user_id
    where q.institution_id = v_institution_id

    union all

    select
      'training-' || v_institution_id::text,
      max(v.watched_at),
      'training.completed',
      (select u.email from public.users u where u.id = (array_agg(v.watched_by order by v.watched_at desc))[1]),
      'Fortalecimiento',
      count(*)::text || ' videos vistos',
      null,
      null,
      '[]'::jsonb
    from public.training_video_progress v
    where v.institution_id = v_institution_id
    having count(*) >= (
      select count(*) from public.training_videos tv where tv.retired_at is null
    )

    union all

    select
      'campaign-created-' || c.id::text,
      c.created_at,
      'campaign.created',
      u.email,
      c.title,
      null,
      null,
      null,
      '[]'::jsonb
    from public.campaigns c
    left join public.users u on u.id = c.created_by
    where c.institution_id = v_institution_id

    union all

    select
      'evidence-' || s.id::text,
      s.submitted_at,
      'evidence.submitted',
      u.email,
      c.title || ' · ' || m.title,
      nullif(s.message, ''),
      (
        select t.tx_hash from public.chain_transactions t
        where t.milestone_id = s.milestone_id
          and t.kind = 'submit_evidence'
          and t.status = 'confirmed'
          and t.created_at >= s.submitted_at
        order by t.confirmed_at desc
        limit 1
      ),
      e.contract_id,
      coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', f.id,
          'name', f.name,
          'size', f.size_bytes
        ) order by f.name)
        from public.submission_files sf
        join public.files f on f.id = sf.file_id
        where sf.submission_id = s.id
      ), '[]'::jsonb)
    from public.milestone_submissions s
    join public.campaign_milestones m on m.id = s.milestone_id
    join public.campaigns c on c.id = m.campaign_id
    left join public.escrows e on e.campaign_id = c.id
    left join public.users u on u.id = s.submitted_by
    where c.institution_id = v_institution_id

    union all

    select
      'donation-' || d.id::text,
      coalesce(t.confirmed_at, d.created_at),
      'donation.confirmed',
      null,
      c.title,
      d.amount_cop::text || ' COP',
      t.tx_hash,
      e.contract_id,
      '[]'::jsonb
    from public.donations d
    join public.escrows e on e.id = d.escrow_id
    join public.campaigns c on c.id = e.campaign_id
    left join public.chain_transactions t on t.id = d.transaction_id
    where c.institution_id = v_institution_id
      and coalesce(t.status, 'pending') = 'confirmed'

    union all

    select
      'chain-' || t.id::text,
      coalesce(t.confirmed_at, t.created_at),
      'chain.' || t.kind::text,
      u.email,
      c.title || coalesce(' · ' || m.title, ''),
      null,
      t.tx_hash,
      e.contract_id,
      '[]'::jsonb
    from public.chain_transactions t
    join public.escrows e on e.id = t.escrow_id
    join public.campaigns c on c.id = e.campaign_id
    left join public.campaign_milestones m on m.id = t.milestone_id
    left join public.users u on u.id = t.requested_by
    where c.institution_id = v_institution_id
      and t.status = 'confirmed'
      and t.tx_hash is not null
      and t.kind in ('deploy', 'submit_evidence', 'approve', 'release')
      and not exists (
        select 1 from public.audit_logs a
        where a.data ->> 'txHash' = t.tx_hash
      )
      and not exists (
        select 1 from public.milestone_submissions s
        where t.kind = 'submit_evidence'
          and s.milestone_id = t.milestone_id
          and t.created_at >= s.submitted_at
      )

    union all

    select
      'seal-credential-' || sl.id::text,
      sl.issued_at,
      'seal.credential',
      u.email,
      i.name,
      null,
      sl.credential_tx_hash,
      null,
      '[]'::jsonb
    from public.seals sl
    join public.institutions i on i.id = sl.institution_id
    left join public.users u on u.id = sl.issued_by
    where sl.institution_id = v_institution_id
      and sl.credential_tx_hash is not null
  ),
  paged as (
    select * from events
    order by occurred_at desc, id desc
    limit v_limit offset v_offset
  )
  select
    (select count(*) from events),
    coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', e.id,
        'occurredAt', e.occurred_at,
        'action', e.action,
        'actorEmail', e.actor_email,
        'subject', e.subject,
        'detail', e.detail,
        'txHash', e.tx_hash,
        'contractId', e.contract_id,
        'files', e.files
      ) order by e.occurred_at desc, e.id desc)
      from paged e
    ), '[]'::jsonb)
  into v_total, v_items;

  return jsonb_build_object(
    'items', v_items,
    'total', v_total,
    'limit', v_limit,
    'offset', v_offset
  );
end;
$$;

revoke execute on function public.get_seal_application_history(uuid, integer, integer)
from public, anon, authenticated;
grant execute on function public.get_seal_application_history(uuid, integer, integer)
to service_role;
