-- El visor de evidencias necesita el tipo de cada archivo.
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
  where mp.status in ('in_review', 'approved');
$$;

revoke execute on function public.list_evidence_queue() from public, anon, authenticated;
grant execute on function public.list_evidence_queue() to service_role;

-- Los videos de evidencia pesan más que un PDF o una foto.
update storage.buckets
set file_size_limit = 52428800
where id = 'campaign-files';
