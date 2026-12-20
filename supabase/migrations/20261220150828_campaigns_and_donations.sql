-- Campañas, escrow y donaciones: todo lo que la organización y el donante ven y hacen.
-- Las reglas viven aquí para que ninguna llamada del backend pueda saltárselas.

-- ---------------------------------------------------------------------------
-- 1. Lectura
-- ---------------------------------------------------------------------------

-- Una campaña con la forma que usa el frontend.
-- p_private = true agrega lo que solo ve la organización: soportes, revisión y evidencia sin publicar.
create function public.campaign_json(p_campaign_id uuid, p_private boolean)
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'id', c.id,
    'institutionId', c.institution_id,
    'title', c.title,
    'summary', c.summary,
    'location', concat_ws(', ', nullif(c.address, ''), nullif(c.sector, ''), d.name),
    'department', d.name,
    'sector', c.sector,
    'address', c.address,
    'activityDate', c.activity_date,
    'impactHighlight', c.impact_highlight,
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
    'deliverables', coalesce((
      select jsonb_agg(jsonb_build_object('id', x.id, 'title', x.title) order by x.position)
      from public.campaign_deliverables x where x.campaign_id = c.id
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
  left join public.seals s on s.institution_id = i.id and s.revoked_at is null
  where c.id = p_campaign_id;
$$;

create function public.list_public_campaigns()
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select coalesce(jsonb_agg(public.campaign_json(c.id, false) order by c.is_featured desc, c.published_at desc), '[]'::jsonb)
  from public.campaigns c
  where c.status in ('active', 'awaiting_evidence', 'completed');
$$;

create function public.list_institution_campaigns(p_institution_id uuid)
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select coalesce(jsonb_agg(public.campaign_json(c.id, true) order by c.created_at desc), '[]'::jsonb)
  from public.campaigns c where c.institution_id = p_institution_id;
$$;

create function public.get_platform_stats()
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'raisedCop', (select coalesce(sum(raised_cop), 0) from public.campaign_totals),
    'donorsCount', (select count(distinct donor_id) from public.donation_details where status = 'confirmed'),
    'sealedInstitutions', (select count(*) from public.seals where revoked_at is null)
  );
$$;

create function public.list_user_donations(p_user_id uuid)
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', dd.id, 'amountCop', dd.amount_cop, 'amountUsdc', dd.amount_usdc,
    'status', dd.status, 'txHash', case when dd.status = 'confirmed' then dd.tx_hash end,
    'createdAt', dd.created_at, 'confirmedAt', dd.confirmed_at,
    'campaign', public.campaign_json(dd.campaign_id, false)
  ) order by dd.created_at desc), '[]'::jsonb)
  from public.donation_details dd where dd.donor_id = p_user_id;
$$;

create function public.get_institution_points(p_institution_id uuid)
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'earned', p.earned, 'spent', p.spent, 'balance', p.balance,
    'products', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', a.id, 'name', a.name, 'partner', ap.name, 'description', a.description,
        'pointsCost', a.points_cost, 'category', a.category
      ) order by a.points_cost)
      from public.affiliate_products a join public.affiliate_partners ap on ap.id = a.partner_id
      where a.retired_at is null
    ), '[]'::jsonb),
    'redemptions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id, 'institutionId', r.institution_id, 'productId', r.product_id, 'productName', a.name,
        'partner', ap.name, 'points', r.points_spent, 'createdAt', r.created_at
      ) order by r.created_at desc)
      from public.point_redemptions r
      join public.affiliate_products a on a.id = r.product_id
      join public.affiliate_partners ap on ap.id = a.partner_id
      where r.institution_id = p_institution_id
    ), '[]'::jsonb)
  )
  from public.institution_points p where p.institution_id = p_institution_id;
$$;

-- ---------------------------------------------------------------------------
-- 2. La organización arma y envía su campaña
-- ---------------------------------------------------------------------------

-- Bloquea la campaña y confirma que es de la organización y está en el estado esperado.
create function public.lock_institution_campaign(
  p_institution_id uuid, p_campaign_id uuid, p_statuses public.campaign_status[]
)
returns public.campaigns
language plpgsql security invoker set search_path = ''
as $$
declare
  v_campaign public.campaigns;
begin
  select * into v_campaign from public.campaigns
  where id = p_campaign_id and institution_id = p_institution_id for update;
  if not found then
    raise exception 'CAMPAIGN_NOT_FOUND';
  end if;
  if not v_campaign.status = any (p_statuses) then
    raise exception 'CAMPAIGN_WRONG_STATUS';
  end if;
  return v_campaign;
end;
$$;

-- Enlaza archivos ya subidos. Solo acepta los que subió alguien de la misma organización.
create function public.attach_campaign_documents(
  p_institution_id uuid, p_campaign_id uuid, p_file_ids uuid[],
  p_kind public.campaign_document_kind, p_response_id uuid
)
returns void
language plpgsql security invoker set search_path = ''
as $$
declare
  v_inserted integer;
begin
  insert into public.campaign_documents (file_id, campaign_id, kind, response_id)
  select f.id, p_campaign_id, p_kind, p_response_id
  from public.files f
  join public.institution_members m on m.user_id = f.uploaded_by and m.institution_id = p_institution_id
  where f.id = any (p_file_ids) and f.bucket = 'campaign-files';
  get diagnostics v_inserted = row_count;
  if v_inserted <> coalesce(cardinality(p_file_ids), 0) then
    raise exception 'FILE_NOT_FOUND';
  end if;
end;
$$;

create function public.save_campaign_draft(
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
    department_code = (select code from public.departments where name = p_draft ->> 'department'),
    sector = btrim(p_draft ->> 'sector'),
    address = btrim(p_draft ->> 'address'),
    activity_date = nullif(p_draft ->> 'activityDate', '')::date,
    impact_highlight = btrim(p_draft ->> 'impactHighlight'),
    cover_image_url = nullif(p_draft ->> 'imageUrl', ''),
    cover_image_alt = nullif(btrim(p_draft ->> 'title'), ''),
    goal_cop = (p_draft ->> 'goalCop')::bigint,
    duration_days = (p_draft ->> 'daysLeft')::smallint,
    wizard_step = (p_draft ->> 'wizardStep')::public.campaign_wizard_step
  where id = v_id;

  delete from public.campaign_budget_items where campaign_id = v_id;
  insert into public.campaign_budget_items (campaign_id, position, title, amount_cop)
  select v_id, row_number() over (order by x.n) - 1, btrim(x.item ->> 'title'), (x.item ->> 'amountCop')::bigint
  from jsonb_array_elements(p_draft -> 'budgetItems') with ordinality as x(item, n)
  where btrim(x.item ->> 'title') <> '' and (x.item ->> 'amountCop')::bigint > 0;

  delete from public.campaign_deliverables where campaign_id = v_id;
  insert into public.campaign_deliverables (campaign_id, position, title)
  select v_id, row_number() over (order by x.n) - 1, btrim(x.item)
  from jsonb_array_elements_text(p_draft -> 'deliverables') with ordinality as x(item, n)
  where btrim(x.item) <> '';

  delete from public.campaign_milestones where campaign_id = v_id;
  insert into public.campaign_milestones (campaign_id, position, title, amount_cop)
  select v_id, row_number() over (order by x.n) - 1, btrim(x.item ->> 'title'), (x.item ->> 'amountCop')::bigint
  from jsonb_array_elements(p_draft -> 'paymentMilestones') with ordinality as x(item, n)
  where btrim(x.item ->> 'title') <> '' and (x.item ->> 'amountCop')::bigint > 0;

  delete from public.campaign_documents where campaign_id = v_id;
  perform public.attach_campaign_documents(
    p_institution_id, v_id,
    array(select jsonb_array_elements_text(p_draft -> 'documentIds'))::uuid[],
    'budget_support', null
  );
  return v_id;
end;
$$;

create function public.submit_campaign(p_user_id uuid, p_institution_id uuid, p_campaign_id uuid)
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
  if v_campaign.title = '' or v_campaign.summary = '' or v_campaign.department_code is null
     or v_campaign.sector = '' or v_campaign.address = '' or v_campaign.impact_highlight = ''
     or v_campaign.goal_cop <= 0
     or not exists (select 1 from public.campaign_deliverables where campaign_id = p_campaign_id)
     or not exists (
       select 1 from public.campaign_documents where campaign_id = p_campaign_id and kind = 'budget_support'
     ) then
    raise exception 'CAMPAIGN_INCOMPLETE';
  end if;
  if v_campaign.goal_cop is distinct from (
       select sum(amount_cop) from public.campaign_budget_items where campaign_id = p_campaign_id)
     or v_campaign.goal_cop is distinct from (
       select sum(amount_cop) from public.campaign_milestones where campaign_id = p_campaign_id) then
    raise exception 'CAMPAIGN_SUMS_MISMATCH';
  end if;

  update public.campaigns set status = 'in_review', submitted_at = now(), wizard_step = 'review'
  where id = p_campaign_id;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id)
  values (p_user_id, 'campaign.submitted', 'campaign', p_campaign_id::text);
end;
$$;

create function public.delete_campaign_draft(p_institution_id uuid, p_campaign_id uuid)
returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  perform public.lock_institution_campaign(p_institution_id, p_campaign_id, array['draft']::public.campaign_status[]);
  delete from public.campaigns where id = p_campaign_id;
end;
$$;

create function public.respond_campaign_review(
  p_user_id uuid, p_institution_id uuid, p_campaign_id uuid, p_message text, p_file_ids uuid[]
)
returns void
language plpgsql security invoker set search_path = ''
as $$
declare
  v_campaign public.campaigns;
  v_review_id uuid;
  v_response_id uuid;
  v_is_docs boolean;
begin
  v_campaign := public.lock_institution_campaign(
    p_institution_id, p_campaign_id,
    array['changes_requested', 'rejected', 'cancelled']::public.campaign_status[]
  );
  v_is_docs := v_campaign.status = 'changes_requested';
  select id into v_review_id from public.campaign_reviews
  where campaign_id = p_campaign_id order by decided_at desc limit 1;
  if v_review_id is null then
    raise exception 'CAMPAIGN_WRONG_STATUS';
  end if;

  insert into public.campaign_review_responses (review_id, campaign_id, kind, message, submitted_by)
  values (
    v_review_id, p_campaign_id,
    (case when v_is_docs then 'documentation_response' else 'appeal' end)::public.review_response_kind,
    p_message, p_user_id
  )
  returning id into v_response_id;
  perform public.attach_campaign_documents(
    p_institution_id, p_campaign_id, p_file_ids,
    (case when v_is_docs then 'additional_document' else 'appeal_support' end)::public.campaign_document_kind,
    v_response_id
  );
  if v_is_docs then
    update public.campaign_review_issues set resolved_at = now()
    where review_id = v_review_id and resolved_at is null;
  end if;
  update public.campaigns set status = 'in_review' where id = p_campaign_id;
end;
$$;

create function public.finish_campaign(p_user_id uuid, p_institution_id uuid, p_campaign_id uuid)
returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  perform public.lock_institution_campaign(p_institution_id, p_campaign_id, array['active']::public.campaign_status[]);
  update public.campaigns set status = 'awaiting_evidence' where id = p_campaign_id;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id)
  values (p_user_id, 'campaign.finished', 'campaign', p_campaign_id::text);
end;
$$;

-- Decisión de Renova sobre una campaña enviada. Aprobarla la publica.
create function public.review_campaign(
  p_reviewer_id uuid, p_campaign_id uuid, p_decision public.review_decision,
  p_reason text default '', p_details text default '', p_issues jsonb default '[]'::jsonb
)
returns void
language plpgsql security invoker set search_path = ''
as $$
declare
  v_campaign public.campaigns;
  v_review_id uuid;
begin
  select * into v_campaign from public.campaigns where id = p_campaign_id for update;
  if not found then
    raise exception 'CAMPAIGN_NOT_FOUND';
  end if;
  if v_campaign.status <> 'in_review' then
    raise exception 'CAMPAIGN_WRONG_STATUS';
  end if;
  insert into public.campaign_reviews (campaign_id, reviewer_id, decision, previous_status, reason, details)
  values (p_campaign_id, p_reviewer_id, p_decision, v_campaign.status, p_reason, p_details)
  returning id into v_review_id;
  insert into public.campaign_review_issues (review_id, position, label, detail)
  select v_review_id, x.n - 1, x.item ->> 'label', coalesce(x.item ->> 'detail', '')
  from jsonb_array_elements(p_issues) with ordinality as x(item, n);

  if p_decision = 'approved' then
    update public.campaigns
    set status = 'active', published_at = now(), ends_at = now() + make_interval(days => duration_days)
    where id = p_campaign_id;
  else
    update public.campaigns set status = p_decision::text::public.campaign_status where id = p_campaign_id;
  end if;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, data)
  values (p_reviewer_id, 'campaign.' || p_decision, 'campaign', p_campaign_id::text,
          jsonb_build_object('reviewId', v_review_id));
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. Escrow
-- ---------------------------------------------------------------------------

-- Fija roles, montos y tasa del contrato, y devuelve lo necesario para crearlo en la red.
create function public.prepare_escrow(
  p_institution_id uuid, p_campaign_id uuid, p_network public.stellar_network,
  p_asset_issuer text, p_cop_per_usdc numeric
)
returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  v_campaign public.campaigns;
  v_escrow public.escrows;
  v_renova text;
  v_receiver text;
begin
  v_campaign := public.lock_institution_campaign(
    p_institution_id, p_campaign_id, array['active']::public.campaign_status[]
  );
  select * into v_escrow from public.escrows where campaign_id = p_campaign_id;
  if v_escrow.contract_id is not null then
    raise exception 'ESCROW_EXISTS';
  end if;

  if v_escrow.id is null then
    -- Renova aprueba y libera con la wallet de su primer superadministrador.
    select w.address into v_renova
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id and r.is_superuser
    join public.users u on u.id = ur.user_id and u.disabled_at is null
    join public.wallets w on w.user_id = u.id and w.network = p_network and w.is_primary
    order by u.created_at limit 1;
    if v_renova is null then
      raise exception 'RENOVA_WALLET_MISSING';
    end if;
    select w.address into v_receiver
    from public.institutions i
    join public.wallets w on w.id = i.payout_wallet_id and w.network = p_network
    where i.id = p_institution_id;
    if v_receiver is null then
      raise exception 'PAYOUT_WALLET_MISSING';
    end if;

    insert into public.escrows (
      campaign_id, network, asset_issuer, cop_per_usdc, approver_address, release_signer_address,
      dispute_resolver_address, platform_address, service_provider_address
    )
    values (
      p_campaign_id, p_network, p_asset_issuer, p_cop_per_usdc, v_renova, v_renova,
      v_renova, v_renova, v_receiver
    )
    returning * into v_escrow;
    insert into public.escrow_milestones (
      escrow_id, milestone_id, campaign_id, onchain_index, amount_usdc, receiver_address
    )
    select v_escrow.id, m.id, p_campaign_id, m.position, round(m.amount_cop / p_cop_per_usdc, 7), v_receiver
    from public.campaign_milestones m where m.campaign_id = p_campaign_id;
  end if;

  return jsonb_build_object(
    'escrowId', v_escrow.id,
    'title', v_campaign.title,
    'signer', v_escrow.service_provider_address,
    'approver', v_escrow.approver_address,
    'releaseSigner', v_escrow.release_signer_address,
    'disputeResolver', v_escrow.dispute_resolver_address,
    'platform', v_escrow.platform_address,
    'assetIssuer', v_escrow.asset_issuer,
    'milestones', (
      select jsonb_agg(jsonb_build_object(
        'title', m.title, 'amountUsdc', em.amount_usdc, 'receiver', em.receiver_address
      ) order by em.onchain_index)
      from public.escrow_milestones em join public.campaign_milestones m on m.id = em.milestone_id
      where em.escrow_id = v_escrow.id
    ),
    'pendingTransactionId', (
      select t.id from public.chain_transactions t
      where t.escrow_id = v_escrow.id and t.kind = 'deploy' and t.status = 'pending'
    )
  );
end;
$$;

-- El backend llama a estas dos solo después de mirar el resultado en la red.
create function public.confirm_chain_transaction(p_transaction_id uuid, p_tx_hash text, p_contract_id text)
returns void
language plpgsql security invoker set search_path = ''
as $$
declare
  v_tx public.chain_transactions;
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
  end if;
  update public.chain_transactions
  set status = 'confirmed', tx_hash = p_tx_hash, confirmed_at = now(), error_message = null
  where id = p_transaction_id;
end;
$$;

create function public.fail_chain_transaction(p_transaction_id uuid, p_message text)
returns void
language sql security invoker set search_path = ''
as $$
  update public.chain_transactions set status = 'failed', error_message = p_message
  where id = p_transaction_id and status = 'pending';
$$;

-- ---------------------------------------------------------------------------
-- 4. Donar
-- ---------------------------------------------------------------------------

-- Sin p_tx_hash solo valida y cotiza. Con p_tx_hash además registra la donación pendiente.
create function public.create_donation(
  p_user_id uuid, p_campaign_id uuid, p_amount_cop bigint,
  p_network public.stellar_network, p_tx_hash text default null
)
returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  v_campaign public.campaigns;
  v_escrow public.escrows;
  v_wallet public.wallets;
  v_raised_cop bigint;
  v_raised_usdc numeric;
  v_reserved_cop bigint;
  v_amount_usdc numeric(18, 7);
  v_tx_id uuid;
  v_donation_id uuid;
begin
  select * into v_campaign from public.campaigns where id = p_campaign_id for update;
  if not found then
    raise exception 'CAMPAIGN_NOT_FOUND';
  end if;
  if v_campaign.status <> 'active' or v_campaign.ends_at <= now() then
    raise exception 'CAMPAIGN_CLOSED';
  end if;
  select * into v_escrow from public.escrows
  where campaign_id = p_campaign_id and network = p_network and contract_id is not null;
  if not found then
    raise exception 'ESCROW_NOT_READY';
  end if;
  select * into v_wallet from public.wallets
  where user_id = p_user_id and network = p_network and is_primary;
  if not found then
    raise exception 'WALLET_MISSING';
  end if;

  select raised_cop, raised_usdc into v_raised_cop, v_raised_usdc
  from public.campaign_totals where campaign_id = p_campaign_id;
  -- Lo que otros donantes están firmando ahora mismo también cuenta, para no pasar la meta.
  select coalesce(sum(amount_cop), 0) into v_reserved_cop
  from public.donation_details
  where escrow_id = v_escrow.id and status = 'pending' and donor_id <> p_user_id
    and created_at > now() - interval '10 minutes';
  if p_amount_cop <= 0 or p_amount_cop > v_campaign.goal_cop - v_raised_cop - v_reserved_cop then
    raise exception 'AMOUNT_EXCEEDS_GOAL';
  end if;

  -- El último aporte cubre el redondeo, para que el contrato alcance a pagar todos los hitos.
  if p_amount_cop = v_campaign.goal_cop - v_raised_cop then
    select sum(amount_usdc) - v_raised_usdc into v_amount_usdc
    from public.escrow_milestones where escrow_id = v_escrow.id;
  else
    v_amount_usdc := round(p_amount_cop / v_escrow.cop_per_usdc, 7);
  end if;

  if p_tx_hash is not null then
    insert into public.chain_transactions (escrow_id, kind, tx_hash, signer_address, requested_by)
    values (v_escrow.id, 'fund', p_tx_hash, v_wallet.address, p_user_id)
    returning id into v_tx_id;
    insert into public.donations (donor_id, escrow_id, wallet_id, transaction_id, amount_cop, amount_usdc)
    values (p_user_id, v_escrow.id, v_wallet.id, v_tx_id, p_amount_cop, v_amount_usdc)
    returning id into v_donation_id;
  end if;

  return jsonb_build_object(
    'contractId', v_escrow.contract_id, 'signer', v_wallet.address, 'amountUsdc', v_amount_usdc,
    'transactionId', v_tx_id, 'donationId', v_donation_id
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. Evidencia por hito
-- ---------------------------------------------------------------------------
create function public.submit_milestone_evidence(
  p_user_id uuid, p_institution_id uuid, p_campaign_id uuid, p_milestone_id uuid,
  p_message text, p_file_ids uuid[]
)
returns void
language plpgsql security invoker set search_path = ''
as $$
declare
  v_milestone public.milestone_progress;
  v_submission_id uuid;
  v_inserted integer;
begin
  perform public.lock_institution_campaign(
    p_institution_id, p_campaign_id, array['active', 'awaiting_evidence']::public.campaign_status[]
  );
  select * into v_milestone from public.milestone_progress
  where milestone_id = p_milestone_id and campaign_id = p_campaign_id;
  if not found then
    raise exception 'MILESTONE_NOT_FOUND';
  end if;
  if not v_milestone.is_funded then
    raise exception 'MILESTONE_NOT_FUNDED';
  end if;
  if v_milestone.status not in ('pending', 'changes_requested') then
    raise exception 'EVIDENCE_ALREADY_SENT';
  end if;

  insert into public.milestone_submissions (milestone_id, message, submitted_by)
  values (p_milestone_id, p_message, p_user_id) returning id into v_submission_id;
  insert into public.submission_files (file_id, submission_id)
  select f.id, v_submission_id
  from public.files f
  join public.institution_members m on m.user_id = f.uploaded_by and m.institution_id = p_institution_id
  where f.id = any (p_file_ids) and f.bucket = 'campaign-files';
  get diagnostics v_inserted = row_count;
  if v_inserted = 0 or v_inserted <> cardinality(p_file_ids) then
    raise exception 'FILE_NOT_FOUND';
  end if;
end;
$$;

-- Huella de la evidencia vigente, para registrarla en el contrato sin publicar los archivos.
create function public.get_milestone_evidence_proof(
  p_institution_id uuid, p_campaign_id uuid, p_milestone_id uuid
)
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'escrowId', e.id, 'contractId', e.contract_id, 'signer', e.service_provider_address,
    'onchainIndex', mp.onchain_index,
    'fingerprint', (
      select encode(sha256(convert_to(string_agg(f.sha256, '' order by f.sha256), 'UTF8')), 'hex')
      from public.submission_files sf join public.files f on f.id = sf.file_id
      where sf.submission_id = mp.last_submission_id
    )
  )
  from public.milestone_progress mp
  join public.campaigns c on c.id = mp.campaign_id
  join public.escrows e on e.campaign_id = c.id and e.contract_id is not null
  where mp.milestone_id = p_milestone_id and c.id = p_campaign_id
    and c.institution_id = p_institution_id and mp.status = 'in_review';
$$;

-- ---------------------------------------------------------------------------
-- 6. Puntos
-- ---------------------------------------------------------------------------
create function public.redeem_product(p_user_id uuid, p_institution_id uuid, p_product_id text)
returns void
language plpgsql security invoker set search_path = ''
as $$
declare
  v_cost integer;
  v_balance bigint;
begin
  perform 1 from public.institutions where id = p_institution_id for update;
  select points_cost into v_cost from public.affiliate_products
  where id = p_product_id and retired_at is null;
  if not found then
    raise exception 'PRODUCT_NOT_FOUND';
  end if;
  select balance into v_balance from public.institution_points where institution_id = p_institution_id;
  if v_balance < v_cost then
    raise exception 'NOT_ENOUGH_POINTS';
  end if;
  insert into public.point_redemptions (institution_id, product_id, points_spent, redeemed_by)
  values (p_institution_id, p_product_id, v_cost, p_user_id);
end;
$$;

-- ---------------------------------------------------------------------------
-- 7. Solo el backend puede ejecutar estas funciones
-- ---------------------------------------------------------------------------
do $$
declare
  v_function regprocedure;
begin
  for v_function in
    select p.oid::regprocedure from pg_catalog.pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.proname in (
      'campaign_json', 'list_public_campaigns', 'list_institution_campaigns', 'get_platform_stats',
      'list_user_donations', 'get_institution_points', 'lock_institution_campaign',
      'attach_campaign_documents', 'save_campaign_draft', 'submit_campaign', 'delete_campaign_draft',
      'respond_campaign_review', 'finish_campaign', 'review_campaign', 'prepare_escrow',
      'confirm_chain_transaction', 'fail_chain_transaction', 'create_donation',
      'submit_milestone_evidence', 'get_milestone_evidence_proof', 'redeem_product'
    )
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', v_function);
    execute format('grant execute on function %s to service_role', v_function);
  end loop;
end;
$$;
