-- El equipo de Renova ve el historial de sellos, campañas y evidencias, no solo lo pendiente.

create or replace function public.list_seal_applications()
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', a.id,
    'submittedAt', a.submitted_at,
    'status', a.status,
    'reviewedAt', a.reviewed_at,
    'reviewNotes', a.review_notes,
    'institution', jsonb_build_object(
      'name', i.name, 'contactEmail', i.contact_email,
      'phoneCountry', i.phone_country, 'phoneNumber', i.phone_number,
      'instagram', i.instagram, 'website', i.website
    ),
    'responsible', (
      select jsonb_build_object(
        'name', p.first_name || ' ' || p.last_name,
        'documentType', p.document_type, 'documentNumber', p.document_number,
        'address', p.address, 'location', concat_ws(', ', mu.name, nullif(d.name, mu.name)),
        'kycStatus', p.kyc_status
      )
      from public.person_profiles p
      join public.municipalities mu on mu.code = p.municipality_code
      join public.departments d on d.code = mu.department_code
      where p.user_id = a.submitted_by
    ),
    'financePassed', o.finance_passed,
    'trainingCompleted', o.training_completed,
    'previousNotes', (
      select x.review_notes from public.seal_applications x
      where x.institution_id = a.institution_id and x.id <> a.id and x.review_notes <> ''
      order by x.submitted_at desc limit 1
    )
  ) order by (a.status = 'submitted') desc, a.submitted_at desc), '[]'::jsonb)
  from public.seal_applications a
  join public.institutions i on i.id = a.institution_id
  join public.institution_overview o on o.institution_id = i.id;
$$;

-- Un borrador sigue siendo privado de la organización.
create or replace function public.list_review_campaigns()
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select coalesce(jsonb_agg(public.campaign_json(c.id, true) order by
    (
      c.status = 'in_review'
      or (c.status = 'active' and not exists (
        select 1 from public.escrows e where e.campaign_id = c.id and e.contract_id is not null
      ))
    ) desc,
    c.submitted_at desc nulls last
  ), '[]'::jsonb)
  from public.campaigns c
  where c.deleted_at is null and c.status <> 'draft';
$$;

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
    'reviewNotes', s.review_notes,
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
  ) order by (mp.status in ('in_review', 'approved')) desc, s.submitted_at desc), '[]'::jsonb)
  from public.milestone_progress mp
  join public.milestone_submissions s on s.id = mp.last_submission_id
  join public.campaigns c on c.id = mp.campaign_id and c.deleted_at is null
  join public.institutions i on i.id = c.institution_id
  join public.escrows e on e.campaign_id = c.id
  where mp.status in ('in_review', 'approved', 'released', 'changes_requested');
$$;
