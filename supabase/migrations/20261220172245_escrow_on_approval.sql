-- Renova aprueba una campaña firmando su fondo protegido: se publica cuando ya puede recibir donaciones.
-- Nada se borra: las campañas se archivan y queda su historia.

-- ---------------------------------------------------------------------------
-- 1. Archivar en vez de borrar
-- ---------------------------------------------------------------------------
alter table public.campaigns add column deleted_at timestamptz;
comment on column public.campaigns.deleted_at is 'Archivada: deja de verse y de operar, pero sus datos y su auditoría quedan.';

create or replace function public.lock_institution_campaign(
  p_institution_id uuid, p_campaign_id uuid, p_statuses public.campaign_status[]
)
returns public.campaigns
language plpgsql security invoker set search_path = ''
as $$
declare
  v_campaign public.campaigns;
begin
  select * into v_campaign from public.campaigns
  where id = p_campaign_id and institution_id = p_institution_id and deleted_at is null for update;
  if not found then
    raise exception 'CAMPAIGN_NOT_FOUND';
  end if;
  if not v_campaign.status = any (p_statuses) then
    raise exception 'CAMPAIGN_WRONG_STATUS';
  end if;
  return v_campaign;
end;
$$;

create or replace function public.delete_campaign_draft(p_institution_id uuid, p_campaign_id uuid)
returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  perform public.lock_institution_campaign(p_institution_id, p_campaign_id, array['draft']::public.campaign_status[]);
  update public.campaigns set deleted_at = now() where id = p_campaign_id;
  insert into public.audit_logs (action, entity_type, entity_id, data)
  values ('campaign.deleted', 'campaign', p_campaign_id::text, jsonb_build_object('institutionId', p_institution_id));
end;
$$;

create or replace function public.list_public_campaigns()
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select coalesce(jsonb_agg(public.campaign_json(c.id, false) order by c.is_featured desc, c.published_at desc), '[]'::jsonb)
  from public.campaigns c
  where c.status in ('active', 'awaiting_evidence', 'completed') and c.deleted_at is null;
$$;

create or replace function public.list_institution_campaigns(p_institution_id uuid)
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select coalesce(jsonb_agg(public.campaign_json(c.id, true) order by c.created_at desc), '[]'::jsonb)
  from public.campaigns c where c.institution_id = p_institution_id and c.deleted_at is null;
$$;

-- ---------------------------------------------------------------------------
-- 2. Aprobar es crear el fondo protegido
-- ---------------------------------------------------------------------------
-- Campañas que esperan a Renova: en revisión, o activas sin fondo (aprobadas antes de este cambio).
create function public.list_review_campaigns()
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select coalesce(jsonb_agg(public.campaign_json(c.id, true) order by c.submitted_at), '[]'::jsonb)
  from public.campaigns c
  where c.deleted_at is null and (
    c.status = 'in_review'
    or (c.status = 'active' and not exists (
      select 1 from public.escrows e where e.campaign_id = c.id and e.contract_id is not null
    ))
  );
$$;

-- Aprobar solo ocurre al confirmarse el fondo protegido (confirm_chain_transaction).
create or replace function public.review_campaign(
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
  if p_decision = 'approved' then
    raise exception 'APPROVE_WITH_ESCROW';
  end if;
  select * into v_campaign from public.campaigns where id = p_campaign_id and deleted_at is null for update;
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
  update public.campaigns set status = p_decision::text::public.campaign_status where id = p_campaign_id;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, data)
  values (p_reviewer_id, 'campaign.' || p_decision, 'campaign', p_campaign_id::text,
          jsonb_build_object('reviewId', v_review_id));
end;
$$;

-- Fija roles, montos y tasa del contrato. Lo firma el superadministrador que aprueba.
drop function public.prepare_escrow(uuid, uuid, public.stellar_network, text, numeric);
create function public.prepare_escrow(
  p_reviewer_id uuid, p_campaign_id uuid, p_network public.stellar_network,
  p_asset_issuer text, p_cop_per_usdc numeric
)
returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  v_campaign public.campaigns;
  v_escrow public.escrows;
  v_signer text;
  v_renova text;
  v_receiver text;
begin
  select w.address into v_signer
  from public.user_roles ur
  join public.roles r on r.id = ur.role_id and r.is_superuser
  join public.users u on u.id = ur.user_id and u.disabled_at is null
  join public.wallets w on w.user_id = u.id and w.network = p_network and w.is_primary
  where ur.user_id = p_reviewer_id
  limit 1;
  if v_signer is null then
    raise exception 'RENOVA_WALLET_MISSING';
  end if;

  select * into v_campaign from public.campaigns
  where id = p_campaign_id and deleted_at is null for update;
  if not found then
    raise exception 'CAMPAIGN_NOT_FOUND';
  end if;
  if v_campaign.status not in ('in_review', 'active') then
    raise exception 'CAMPAIGN_WRONG_STATUS';
  end if;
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
    select w.address into v_receiver
    from public.institutions i
    join public.wallets w on w.id = i.payout_wallet_id and w.network = p_network
    where i.id = v_campaign.institution_id;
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
    'signer', v_signer,
    'serviceProvider', v_escrow.service_provider_address,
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

-- El backend la llama solo después de ver el resultado en la red.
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
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. Índice de Trustless Work
-- ---------------------------------------------------------------------------
alter table public.chain_transactions add column indexed_at timestamptz;
comment on column public.chain_transactions.indexed_at is
  'Cuándo Trustless Work registró la transacción en su índice. Sin esto su API no reconoce el escrow.';
create index chain_transactions_unindexed_idx on public.chain_transactions (created_at)
  where status = 'confirmed' and indexed_at is null;

-- ---------------------------------------------------------------------------
-- 4. Donar exige una campaña vigente
-- ---------------------------------------------------------------------------
create or replace function public.create_donation(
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
  select * into v_campaign from public.campaigns where id = p_campaign_id and deleted_at is null for update;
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
-- 5. Solo el backend puede ejecutar estas funciones
-- ---------------------------------------------------------------------------
do $$
declare
  v_function regprocedure;
begin
  for v_function in
    select p.oid::regprocedure from pg_catalog.pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.proname in (
      'lock_institution_campaign', 'delete_campaign_draft', 'list_public_campaigns',
      'list_institution_campaigns', 'list_review_campaigns', 'review_campaign', 'prepare_escrow',
      'confirm_chain_transaction', 'create_donation'
    )
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', v_function);
    execute format('grant execute on function %s to service_role', v_function);
  end loop;
end;
$$;
