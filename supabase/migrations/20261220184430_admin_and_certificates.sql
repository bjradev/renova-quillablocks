-- Equipo de Renova: otorga sellos, revisa evidencias y libera pagos. Donantes: certificado de su aporte.

-- ---------------------------------------------------------------------------
-- 1. Sellos
-- ---------------------------------------------------------------------------
create function public.list_seal_applications()
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', a.id,
    'submittedAt', a.submitted_at,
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
  ) order by a.submitted_at), '[]'::jsonb)
  from public.seal_applications a
  join public.institutions i on i.id = a.institution_id
  join public.institution_overview o on o.institution_id = i.id
  where a.status = 'submitted';
$$;

create function public.review_seal_application(
  p_reviewer_id uuid, p_application_id uuid, p_approve boolean, p_notes text
)
returns void
language plpgsql security invoker set search_path = ''
as $$
declare
  v_application public.seal_applications;
begin
  select * into v_application from public.seal_applications where id = p_application_id for update;
  if not found or v_application.status <> 'submitted' then
    raise exception 'APPLICATION_CLOSED';
  end if;
  if not p_approve and btrim(p_notes) = '' then
    raise exception 'NOTES_REQUIRED';
  end if;
  update public.seal_applications set
    status = case when p_approve then 'approved' else 'changes_requested' end::public.submission_status,
    reviewed_by = p_reviewer_id, reviewed_at = now(), review_notes = nullif(btrim(p_notes), '')
  where id = p_application_id;
  if p_approve then
    insert into public.seals (institution_id, application_id, issued_by)
    values (v_application.institution_id, p_application_id, p_reviewer_id);
  end if;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, data)
  values (p_reviewer_id, case when p_approve then 'seal.approved' else 'seal.changes_requested' end,
          'seal_application', p_application_id::text,
          jsonb_build_object('institutionId', v_application.institution_id));
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Evidencias y pagos
-- ---------------------------------------------------------------------------

-- Entregables que esperan a Renova: por revisar, o aprobados que falta pagar.
create function public.list_evidence_queue()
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
        'id', f.id, 'name', f.name, 'size', f.size_bytes, 'isPublic', sf.is_public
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

-- Una evidencia nace privada. Renova decide archivo por archivo qué ven los donantes.
create function public.set_evidence_visibility(p_reviewer_id uuid, p_file_id uuid, p_is_public boolean)
returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  update public.submission_files set is_public = p_is_public where file_id = p_file_id;
  if not found then
    raise exception 'FILE_NOT_FOUND';
  end if;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id)
  values (p_reviewer_id, case when p_is_public then 'evidence.published' else 'evidence.hidden' end,
          'file', p_file_id::text);
end;
$$;

-- Bloquea la entrega y confirma que sigue siendo la última del entregable.
create function public.lock_open_submission(p_submission_id uuid)
returns public.milestone_progress
language plpgsql security invoker set search_path = ''
as $$
declare
  v_milestone public.milestone_progress;
begin
  perform 1 from public.milestone_submissions where id = p_submission_id for update;
  select * into v_milestone from public.milestone_progress where last_submission_id = p_submission_id;
  if not found or v_milestone.status not in ('in_review', 'approved') then
    raise exception 'EVIDENCE_CLOSED';
  end if;
  return v_milestone;
end;
$$;

create function public.request_evidence_changes(p_reviewer_id uuid, p_submission_id uuid, p_notes text)
returns void
language plpgsql security invoker set search_path = ''
as $$
declare
  v_milestone public.milestone_progress := public.lock_open_submission(p_submission_id);
begin
  if btrim(p_notes) = '' then
    raise exception 'NOTES_REQUIRED';
  end if;
  if v_milestone.status = 'approved' then
    raise exception 'EVIDENCE_APPROVED';
  end if;
  if exists (
    select 1 from public.chain_transactions
    where milestone_id = v_milestone.milestone_id and kind = 'approve' and status = 'pending'
  ) then
    raise exception 'APPROVAL_IN_PROGRESS';
  end if;
  update public.milestone_submissions set
    status = 'changes_requested', reviewed_by = p_reviewer_id, reviewed_at = now(), review_notes = btrim(p_notes)
  where id = p_submission_id;
  -- Lo que no se aprobó no se muestra.
  update public.submission_files set is_public = false where submission_id = p_submission_id;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, data)
  values (p_reviewer_id, 'evidence.changes_requested', 'milestone', v_milestone.milestone_id::text,
          jsonb_build_object('submissionId', p_submission_id));
end;
$$;

-- Lo que hace falta para firmar el siguiente paso: aprobar la evidencia o liberar el pago.
create function public.get_milestone_payment(
  p_reviewer_id uuid, p_submission_id uuid, p_network public.stellar_network
)
returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  v_milestone public.milestone_progress := public.lock_open_submission(p_submission_id);
  v_escrow public.escrows;
  v_kind public.chain_transaction_kind;
  v_signer text;
begin
  select * into v_escrow from public.escrows
  where campaign_id = v_milestone.campaign_id and contract_id is not null;
  if not found then
    raise exception 'ESCROW_NOT_READY';
  end if;
  if not v_milestone.is_funded then
    raise exception 'MILESTONE_NOT_FUNDED';
  end if;
  if v_milestone.status = 'approved' then
    v_kind := 'release';
    v_signer := v_escrow.release_signer_address;
  else
    v_kind := 'approve';
    v_signer := v_escrow.approver_address;
    if not exists (
      select 1 from public.chain_transactions t
      join public.milestone_submissions s on s.id = p_submission_id
      where t.milestone_id = v_milestone.milestone_id and t.kind = 'submit_evidence'
        and t.status = 'confirmed' and t.created_at >= s.submitted_at
    ) then
      raise exception 'EVIDENCE_NOT_REGISTERED';
    end if;
  end if;
  -- El contrato solo acepta la wallet con la que se creó.
  if not exists (
    select 1 from public.wallets
    where user_id = p_reviewer_id and network = p_network and address = v_signer
  ) then
    raise exception 'WRONG_SIGNER';
  end if;
  return jsonb_build_object(
    'kind', v_kind, 'escrowId', v_escrow.id, 'contractId', v_escrow.contract_id,
    'milestoneId', v_milestone.milestone_id, 'onchainIndex', v_milestone.onchain_index, 'signer', v_signer,
    'pendingTransactionId', (
      select id from public.chain_transactions
      where milestone_id = v_milestone.milestone_id and kind = v_kind and status = 'pending'
    )
  );
end;
$$;

-- Al confirmarse en la red: la evidencia queda aprobada, y la campaña se completa con el último pago.
create or replace function public.confirm_chain_transaction(p_transaction_id uuid, p_tx_hash text, p_contract_id text)
returns void
language plpgsql security invoker set search_path = ''
as $$
declare
  v_tx public.chain_transactions;
  v_campaign public.campaigns;
  v_review_id uuid;
begin
  select * into v_tx from public.chain_transactions where id = p_transaction_id for update;
  if not found then
    raise exception 'TRANSACTION_NOT_FOUND';
  end if;
  if v_tx.status = 'confirmed' then
    return;
  end if;
  if v_tx.kind = 'deploy' then
    if p_contract_id is null then
      raise exception 'CONTRACT_ID_MISSING';
    end if;
    update public.escrows set contract_id = p_contract_id where id = v_tx.escrow_id and contract_id is null;
    select c.* into v_campaign from public.campaigns c
    join public.escrows e on e.campaign_id = c.id
    where e.id = v_tx.escrow_id for update of c;
    if v_campaign.status = 'in_review' then
      insert into public.campaign_reviews (campaign_id, reviewer_id, decision, previous_status)
      values (v_campaign.id, v_tx.requested_by, 'approved', 'in_review')
      returning id into v_review_id;
      update public.campaigns
      set status = 'active', published_at = now(), ends_at = now() + make_interval(days => duration_days)
      where id = v_campaign.id;
      insert into public.audit_logs (actor_id, action, entity_type, entity_id, data)
      values (v_tx.requested_by, 'campaign.approved', 'campaign', v_campaign.id::text,
              jsonb_build_object('reviewId', v_review_id, 'contractId', p_contract_id, 'txHash', p_tx_hash));
    end if;
  end if;
  update public.chain_transactions
  set status = 'confirmed', tx_hash = p_tx_hash, confirmed_at = now(), error_message = null
  where id = p_transaction_id;

  if v_tx.kind = 'approve' then
    update public.milestone_submissions
    set status = 'approved', reviewed_by = v_tx.requested_by, reviewed_at = now()
    where milestone_id = v_tx.milestone_id and status = 'submitted';
  elsif v_tx.kind = 'release' then
    update public.campaigns c set status = 'completed'
    from public.escrows e
    where e.id = v_tx.escrow_id and c.id = e.campaign_id and c.status in ('active', 'awaiting_evidence')
      and not exists (
        select 1 from public.milestone_progress mp where mp.campaign_id = c.id and mp.status <> 'released'
      );
  end if;
  if v_tx.kind in ('approve', 'release') then
    insert into public.audit_logs (actor_id, action, entity_type, entity_id, data)
    values (v_tx.requested_by, case v_tx.kind when 'approve' then 'evidence.approved' else 'milestone.released' end,
            'milestone', v_tx.milestone_id::text, jsonb_build_object('txHash', p_tx_hash));
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. Certificados de donación
-- ---------------------------------------------------------------------------

-- Los datos del titular solo los ven el donante y Renova: nunca van a la red.
create function public.issue_donation_certificate(
  p_user_id uuid, p_donation_id uuid, p_name text, p_document_type text, p_document_number text
)
returns void
language plpgsql security invoker set search_path = ''
as $$
declare
  v_certificate_id uuid;
begin
  perform 1 from public.donations where id = p_donation_id and donor_id = p_user_id for update;
  if not found then
    raise exception 'DONATION_NOT_FOUND';
  end if;
  if not exists (select 1 from public.donation_details where id = p_donation_id and status = 'confirmed') then
    raise exception 'DONATION_NOT_CONFIRMED';
  end if;
  if exists (
    select 1 from public.donation_certificates where donation_id = p_donation_id and annulled_at is null
  ) then
    raise exception 'CERTIFICATE_EXISTS';
  end if;
  insert into public.donation_certificates (
    donation_id, holder_name, holder_document_type, holder_document_number
  )
  values (p_donation_id, p_name, p_document_type, p_document_number)
  returning id into v_certificate_id;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id)
  values (p_user_id, 'certificate.issued', 'donation_certificate', v_certificate_id::text);
end;
$$;

create or replace function public.list_user_donations(p_user_id uuid)
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', dd.id, 'amountCop', dd.amount_cop, 'amountUsdc', dd.amount_usdc,
    'status', dd.status, 'txHash', case when dd.status = 'confirmed' then dd.tx_hash end,
    'createdAt', dd.created_at, 'confirmedAt', dd.confirmed_at,
    'certificate', (
      select jsonb_build_object(
        'number', dc.number, 'issuedAt', dc.issued_at, 'holderName', dc.holder_name,
        'holderDocumentType', dc.holder_document_type, 'holderDocumentNumber', dc.holder_document_number
      )
      from public.donation_certificates dc where dc.donation_id = dd.id and dc.annulled_at is null
    ),
    'campaign', public.campaign_json(dd.campaign_id, false)
  ) order by dd.created_at desc), '[]'::jsonb)
  from public.donation_details dd where dd.donor_id = p_user_id;
$$;

revoke execute on function
  public.list_seal_applications(),
  public.review_seal_application(uuid, uuid, boolean, text),
  public.list_evidence_queue(),
  public.set_evidence_visibility(uuid, uuid, boolean),
  public.lock_open_submission(uuid),
  public.request_evidence_changes(uuid, uuid, text),
  public.get_milestone_payment(uuid, uuid, public.stellar_network),
  public.issue_donation_certificate(uuid, uuid, text, text, text)
from public, anon, authenticated;
grant execute on function
  public.list_seal_applications(),
  public.review_seal_application(uuid, uuid, boolean, text),
  public.list_evidence_queue(),
  public.set_evidence_visibility(uuid, uuid, boolean),
  public.lock_open_submission(uuid),
  public.request_evidence_changes(uuid, uuid, text),
  public.get_milestone_payment(uuid, uuid, public.stellar_network),
  public.issue_donation_certificate(uuid, uuid, text, text, text)
to service_role;
