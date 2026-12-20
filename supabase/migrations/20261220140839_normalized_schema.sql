-- Renova: modelo de datos normalizado. Reemplaza a initial_schema (que no tenía datos).
-- Reglas del modelo:
--   1. Cada dato vive en un solo lugar. Lo que se puede calcular, se calcula en una vista.
--   2. Estados fijos = enum. Catálogos que Renova va a editar = tabla.
--   3. Nada financiero se borra en cascada.
--   4. Solo el backend accede (RLS activado, sin políticas, sin permisos para anon).

-- ---------------------------------------------------------------------------
-- 0. Retirar el esquema anterior, solo si está vacío
-- ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from public.users) or exists (select 1 from public.point_redemptions) then
    raise exception 'El esquema anterior ya tiene datos: no se reemplaza.';
  end if;
end;
$$;

drop view public.campaign_totals;
drop table
  public.point_redemptions, public.donations, public.campaign_files,
  public.campaign_review_responses, public.campaign_review_issues, public.campaign_reviews,
  public.campaign_milestones, public.campaign_deliverables, public.campaign_budget_items,
  public.campaigns, public.institution_video_progress, public.institutions, public.users;
drop type
  public.user_role, public.institution_status, public.campaign_status, public.campaign_wizard_step,
  public.milestone_status, public.campaign_file_kind, public.review_decision,
  public.review_response_kind, public.donation_status;

-- ---------------------------------------------------------------------------
-- 1. Tipos
-- ---------------------------------------------------------------------------
create type public.stellar_network as enum ('testnet', 'mainnet');
create type public.wallet_custody as enum ('internal', 'smart', 'external');
create type public.member_role as enum ('owner', 'member');
create type public.verification_status as enum ('pending', 'verified', 'rejected');
create type public.submission_status as enum ('submitted', 'approved', 'changes_requested', 'rejected');
create type public.institution_document_kind as enum ('chamber_of_commerce', 'rut', 'other');
create type public.campaign_status as enum (
  'draft', 'in_review', 'changes_requested', 'active',
  'awaiting_evidence', 'completed', 'rejected', 'cancelled'
);
create type public.campaign_wizard_step as enum ('project', 'money', 'results', 'documents', 'review');
create type public.campaign_document_kind as enum ('budget_support', 'additional_document', 'appeal_support');
create type public.review_decision as enum ('approved', 'changes_requested', 'rejected', 'cancelled');
create type public.review_response_kind as enum ('appeal', 'documentation_response');
create type public.chain_transaction_kind as enum (
  'deploy', 'fund', 'submit_evidence', 'approve', 'release', 'dispute', 'resolve'
);
create type public.chain_transaction_status as enum ('pending', 'confirmed', 'failed');

-- ---------------------------------------------------------------------------
-- 2. Identidad: una persona, una fila. El rol se deduce de sus relaciones
-- ---------------------------------------------------------------------------
create table public.users (
  id uuid primary key default gen_random_uuid(),
  pollar_user_id text not null unique,
  email text,
  display_name text,
  disabled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index users_email_idx on public.users (lower(email));

create table public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete restrict,
  network public.stellar_network not null default 'testnet',
  address text not null check (address ~ '^[GC][A-Z2-7]{55}$'),
  custody public.wallet_custody not null,
  is_primary boolean not null default true,
  created_at timestamptz not null default now(),
  unique (network, address)
);
comment on table public.wallets is 'Solo direcciones públicas. Las claves privadas las custodia Pollar o la extensión del usuario.';
create index wallets_user_idx on public.wallets (user_id);
create unique index wallets_one_primary_idx on public.wallets (user_id, network) where is_primary;

-- Donador: datos personales para verificación y certificado, separados de la cuenta
create table public.donor_profiles (
  user_id uuid primary key references public.users (id) on delete restrict,
  legal_name text not null check (btrim(legal_name) <> ''),
  document_type text not null check (document_type in ('CC', 'CE', 'NIT', 'PASSPORT', 'OTHER')),
  document_number text not null check (btrim(document_number) <> ''),
  country text not null default 'CO' check (country ~ '^[A-Z]{2}$'),
  verification_status public.verification_status not null default 'pending',
  verified_by uuid references public.users (id) on delete set null,
  verified_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint donor_verified_has_date check (verification_status <> 'verified' or verified_at is not null)
);
comment on table public.donor_profiles is 'Datos personales. Nunca van a la blockchain.';
create index donor_profiles_status_idx on public.donor_profiles (verification_status);
create index donor_profiles_verified_by_idx on public.donor_profiles (verified_by);

-- Renova: equipo interno con roles y permisos
create table public.roles (
  id text primary key,
  name text not null,
  description text not null default '',
  is_superuser boolean not null default false
);
create table public.permissions (
  id text primary key,
  description text not null
);
create table public.role_permissions (
  role_id text not null references public.roles (id) on delete cascade,
  permission_id text not null references public.permissions (id) on delete cascade,
  primary key (role_id, permission_id)
);
create index role_permissions_permission_idx on public.role_permissions (permission_id);
create table public.user_roles (
  user_id uuid not null references public.users (id) on delete cascade,
  role_id text not null references public.roles (id) on delete restrict,
  granted_by uuid references public.users (id) on delete set null,
  granted_at timestamptz not null default now(),
  primary key (user_id, role_id)
);
create index user_roles_role_idx on public.user_roles (role_id);
create index user_roles_granted_by_idx on public.user_roles (granted_by);

-- ---------------------------------------------------------------------------
-- 3. Archivos: un registro por archivo. Quién lo usa se define en cada relación
-- ---------------------------------------------------------------------------
create table public.files (
  id uuid primary key default gen_random_uuid(),
  bucket text not null,
  path text not null,
  name text not null,
  mime_type text,
  size_bytes bigint not null check (size_bytes > 0),
  sha256 text check (sha256 ~ '^[0-9a-f]{64}$'),
  uploaded_by uuid references public.users (id) on delete set null,
  uploaded_at timestamptz not null default now(),
  unique (bucket, path)
);
comment on column public.files.sha256 is 'Huella del archivo: es lo único de la evidencia que puede ir a la blockchain.';
create index files_uploaded_by_idx on public.files (uploaded_by);

-- ---------------------------------------------------------------------------
-- 4. Organizaciones y Sello Renova
-- ---------------------------------------------------------------------------
create table public.departments (
  code text primary key check (code ~ '^[0-9]{2}$'),
  name text not null unique
);
comment on table public.departments is 'Departamentos de Colombia, código DIVIPOLA del DANE.';

create table public.institutions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (btrim(name) <> ''),
  tax_id text unique,
  contact_email text not null,
  phone_country text not null check (phone_country ~ '^[A-Z]{2}$'),
  phone_number text not null,
  instagram text,
  website text,
  department_code text references public.departments (code) on delete restrict,
  locality text,
  avatar_color text not null default 'lime' check (avatar_color in ('lime', 'blue', 'neutral', 'pink')),
  payout_wallet_id uuid references public.wallets (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.institutions.payout_wallet_id is 'Wallet que recibe los hitos. Obligatoria antes de crear un escrow.';
create index institutions_department_idx on public.institutions (department_code);
create index institutions_payout_wallet_idx on public.institutions (payout_wallet_id);

create table public.institution_members (
  institution_id uuid not null references public.institutions (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  role public.member_role not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (institution_id, user_id)
);
create index institution_members_user_idx on public.institution_members (user_id);
create unique index institution_members_one_owner_idx on public.institution_members (institution_id) where role = 'owner';

create table public.institution_documents (
  file_id uuid primary key references public.files (id) on delete restrict,
  institution_id uuid not null references public.institutions (id) on delete cascade,
  kind public.institution_document_kind not null
);
create index institution_documents_institution_idx on public.institution_documents (institution_id, kind);

create table public.seal_applications (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions (id) on delete restrict,
  status public.submission_status not null default 'submitted',
  submitted_by uuid references public.users (id) on delete set null,
  submitted_at timestamptz not null default now(),
  reviewed_by uuid references public.users (id) on delete set null,
  reviewed_at timestamptz,
  review_notes text,
  unique (id, institution_id),
  constraint seal_application_decided_has_date check ((status = 'submitted') = (reviewed_at is null))
);
create index seal_applications_institution_idx on public.seal_applications (institution_id, submitted_at desc);
create index seal_applications_status_idx on public.seal_applications (status, submitted_at);
create index seal_applications_submitted_by_idx on public.seal_applications (submitted_by);
create index seal_applications_reviewed_by_idx on public.seal_applications (reviewed_by);
create unique index seal_applications_one_open_idx on public.seal_applications (institution_id) where status = 'submitted';

create table public.seals (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null,
  application_id uuid not null unique,
  issued_by uuid references public.users (id) on delete set null,
  issued_at timestamptz not null default now(),
  revoked_at timestamptz,
  revocation_reason text,
  credential_tx_hash text unique check (credential_tx_hash ~ '^[0-9a-f]{64}$'),
  foreign key (application_id, institution_id)
    references public.seal_applications (id, institution_id) on delete restrict
);
comment on column public.seals.credential_tx_hash is 'Transacción que publica el sello en Stellar, si se emite como credencial verificable.';
create index seals_application_idx on public.seals (application_id, institution_id);
create index seals_issued_by_idx on public.seals (issued_by);
create unique index seals_one_active_idx on public.seals (institution_id) where revoked_at is null;

-- ---------------------------------------------------------------------------
-- 5. Fortalecimiento: catálogo editable por Renova + avance de cada organización
-- ---------------------------------------------------------------------------
create table public.training_modules (
  id text primary key,
  position smallint not null unique,
  title text not null,
  objective text not null default '',
  activity text not null default '',
  deliverable text not null default ''
);
create table public.training_videos (
  id text primary key,
  module_id text not null references public.training_modules (id) on delete restrict,
  position smallint not null unique,
  title text not null,
  summary text not null default '',
  duration_minutes smallint not null check (duration_minutes > 0),
  video_url text,
  retired_at timestamptz
);
create index training_videos_module_idx on public.training_videos (module_id, position);

create table public.training_video_progress (
  institution_id uuid not null references public.institutions (id) on delete cascade,
  video_id text not null references public.training_videos (id) on delete restrict,
  watched_by uuid references public.users (id) on delete set null,
  watched_at timestamptz not null default now(),
  primary key (institution_id, video_id)
);
create index training_video_progress_video_idx on public.training_video_progress (video_id);
create index training_video_progress_watched_by_idx on public.training_video_progress (watched_by);

create table public.quizzes (
  id text primary key,
  title text not null
);
create table public.quiz_questions (
  id text primary key,
  quiz_id text not null references public.quizzes (id) on delete restrict,
  position smallint not null,
  prompt text not null,
  unique (quiz_id, position)
);
create table public.quiz_options (
  question_id text not null references public.quiz_questions (id) on delete cascade,
  id text not null,
  position smallint not null,
  title text not null,
  is_correct boolean not null default false,
  primary key (question_id, id),
  unique (question_id, position)
);
create unique index quiz_options_one_correct_idx on public.quiz_options (question_id) where is_correct;

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id text not null references public.quizzes (id) on delete restrict,
  institution_id uuid not null references public.institutions (id) on delete cascade,
  user_id uuid references public.users (id) on delete set null,
  correct_count smallint not null check (correct_count >= 0),
  passed boolean not null,
  attempted_at timestamptz not null default now()
);
create index quiz_attempts_institution_idx on public.quiz_attempts (institution_id, quiz_id, attempted_at desc);
create index quiz_attempts_quiz_idx on public.quiz_attempts (quiz_id);
create index quiz_attempts_user_idx on public.quiz_attempts (user_id);

-- ---------------------------------------------------------------------------
-- 6. Campañas: el plan que propone la organización
-- ---------------------------------------------------------------------------
create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions (id) on delete restrict,
  created_by uuid references public.users (id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null default '',
  summary text not null default '',
  department_code text references public.departments (code) on delete restrict,
  sector text not null default '',
  address text not null default '',
  activity_date date,
  impact_highlight text not null default '',
  cover_image_url text,
  cover_image_alt text,
  goal_cop bigint not null default 0 check (goal_cop >= 0),
  duration_days smallint not null default 30 check (duration_days between 1 and 365),
  is_featured boolean not null default false,
  status public.campaign_status not null default 'draft',
  wizard_step public.campaign_wizard_step not null default 'project',
  submitted_at timestamptz,
  published_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint campaigns_submitted_is_complete check (
    status = 'draft'
    or (btrim(title) <> '' and btrim(summary) <> '' and goal_cop > 0
        and department_code is not null and submitted_at is not null)
  ),
  constraint campaigns_published_has_dates check (
    status not in ('active', 'awaiting_evidence', 'completed')
    or (published_at is not null and ends_at > published_at)
  )
);
create index campaigns_institution_idx on public.campaigns (institution_id, status);
create index campaigns_created_by_idx on public.campaigns (created_by);
create index campaigns_department_idx on public.campaigns (department_code);
create index campaigns_public_idx on public.campaigns (published_at desc)
  where status in ('active', 'awaiting_evidence', 'completed');
create index campaigns_review_queue_idx on public.campaigns (submitted_at) where status = 'in_review';

create table public.campaign_budget_items (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  position smallint not null check (position >= 0),
  title text not null,
  amount_cop bigint not null check (amount_cop >= 0),
  unique (campaign_id, position)
);
create table public.campaign_deliverables (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  position smallint not null check (position >= 0),
  title text not null,
  unique (campaign_id, position)
);
create table public.campaign_milestones (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  position smallint not null check (position between 0 and 49),
  title text not null,
  amount_cop bigint not null check (amount_cop >= 0),
  unique (campaign_id, position),
  unique (id, campaign_id)
);

-- Revisión de la campaña por Renova, con sus observaciones y respuestas
create table public.campaign_reviews (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  reviewer_id uuid references public.users (id) on delete set null,
  decision public.review_decision not null,
  previous_status public.campaign_status not null,
  reason text not null default '',
  details text not null default '',
  decided_at timestamptz not null default now(),
  unique (id, campaign_id)
);
create index campaign_reviews_campaign_idx on public.campaign_reviews (campaign_id, decided_at desc);
create index campaign_reviews_reviewer_idx on public.campaign_reviews (reviewer_id);

create table public.campaign_review_issues (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.campaign_reviews (id) on delete cascade,
  position smallint not null check (position >= 0),
  label text not null,
  detail text not null default '',
  resolved_at timestamptz,
  unique (review_id, position)
);

create table public.campaign_review_responses (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null,
  campaign_id uuid not null,
  kind public.review_response_kind not null,
  message text not null,
  submitted_by uuid references public.users (id) on delete set null,
  submitted_at timestamptz not null default now(),
  unique (id, campaign_id),
  foreign key (review_id, campaign_id)
    references public.campaign_reviews (id, campaign_id) on delete cascade
);
create index campaign_review_responses_review_idx on public.campaign_review_responses (review_id, campaign_id);
create index campaign_review_responses_submitted_by_idx on public.campaign_review_responses (submitted_by);

create table public.campaign_documents (
  file_id uuid primary key references public.files (id) on delete restrict,
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  kind public.campaign_document_kind not null,
  response_id uuid,
  foreign key (response_id, campaign_id)
    references public.campaign_review_responses (id, campaign_id) on delete cascade
);
create index campaign_documents_campaign_idx on public.campaign_documents (campaign_id, kind);
create index campaign_documents_response_idx on public.campaign_documents (response_id, campaign_id);

-- ---------------------------------------------------------------------------
-- 7. Escrow: lo que quedó fijado en el contrato, separado del plan
-- ---------------------------------------------------------------------------
create table public.escrows (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null unique references public.campaigns (id) on delete restrict,
  network public.stellar_network not null default 'testnet',
  contract_id text unique check (contract_id ~ '^C[A-Z2-7]{55}$'),
  asset_code text not null default 'USDC',
  asset_issuer text not null check (asset_issuer ~ '^G[A-Z2-7]{55}$'),
  cop_per_usdc numeric(12, 4) not null check (cop_per_usdc > 0),
  approver_address text not null check (approver_address ~ '^[GC][A-Z2-7]{55}$'),
  release_signer_address text not null check (release_signer_address ~ '^[GC][A-Z2-7]{55}$'),
  dispute_resolver_address text not null check (dispute_resolver_address ~ '^[GC][A-Z2-7]{55}$'),
  platform_address text not null check (platform_address ~ '^[GC][A-Z2-7]{55}$'),
  service_provider_address text not null check (service_provider_address ~ '^[GC][A-Z2-7]{55}$'),
  created_at timestamptz not null default now(),
  unique (id, campaign_id)
);
comment on column public.escrows.contract_id is 'Nulo hasta que la red confirma la creación. Sin él no se puede donar.';
comment on column public.escrows.cop_per_usdc is 'Tasa fijada al crear el escrow: los montos del contrato no cambian después.';

create table public.escrow_milestones (
  escrow_id uuid not null,
  milestone_id uuid not null,
  campaign_id uuid not null,
  onchain_index smallint not null check (onchain_index between 0 and 49),
  amount_usdc numeric(18, 7) not null check (amount_usdc > 0),
  receiver_address text not null check (receiver_address ~ '^[GC][A-Z2-7]{55}$'),
  primary key (escrow_id, milestone_id),
  unique (escrow_id, onchain_index),
  foreign key (escrow_id, campaign_id) references public.escrows (id, campaign_id) on delete restrict,
  foreign key (milestone_id, campaign_id) references public.campaign_milestones (id, campaign_id) on delete restrict
);
create index escrow_milestones_escrow_idx on public.escrow_milestones (escrow_id, campaign_id);
create index escrow_milestones_milestone_idx on public.escrow_milestones (milestone_id, campaign_id);

-- Libro de transacciones: única fuente de verdad de lo que pasó en la red
create table public.chain_transactions (
  id uuid primary key default gen_random_uuid(),
  escrow_id uuid not null references public.escrows (id) on delete restrict,
  milestone_id uuid,
  kind public.chain_transaction_kind not null,
  status public.chain_transaction_status not null default 'pending',
  tx_hash text unique check (tx_hash ~ '^[0-9a-f]{64}$'),
  signer_address text not null check (signer_address ~ '^[GC][A-Z2-7]{55}$'),
  requested_by uuid references public.users (id) on delete set null,
  error_message text,
  created_at timestamptz not null default now(),
  confirmed_at timestamptz,
  unique (id, escrow_id),
  foreign key (escrow_id, milestone_id)
    references public.escrow_milestones (escrow_id, milestone_id) on delete restrict,
  constraint chain_tx_milestone_matches_kind check (
    (kind in ('deploy', 'fund')) = (milestone_id is null)
  ),
  constraint chain_tx_confirmed_has_proof check (
    status <> 'confirmed' or (tx_hash is not null and confirmed_at is not null)
  )
);
create index chain_transactions_escrow_idx on public.chain_transactions (escrow_id, kind, status);
create index chain_transactions_milestone_idx on public.chain_transactions (escrow_id, milestone_id);
create index chain_transactions_requested_by_idx on public.chain_transactions (requested_by);
create index chain_transactions_pending_idx on public.chain_transactions (created_at) where status = 'pending';
create unique index chain_tx_one_deploy_idx on public.chain_transactions (escrow_id)
  where kind = 'deploy' and status <> 'failed';
create unique index chain_tx_one_approve_release_idx on public.chain_transactions (milestone_id, kind)
  where kind in ('approve', 'release') and status <> 'failed';

-- ---------------------------------------------------------------------------
-- 8. Evidencia por hito: admite varios intentos
-- ---------------------------------------------------------------------------
create table public.milestone_submissions (
  id uuid primary key default gen_random_uuid(),
  milestone_id uuid not null references public.campaign_milestones (id) on delete restrict,
  status public.submission_status not null default 'submitted',
  message text not null default '',
  submitted_by uuid references public.users (id) on delete set null,
  submitted_at timestamptz not null default now(),
  reviewed_by uuid references public.users (id) on delete set null,
  reviewed_at timestamptz,
  review_notes text,
  constraint submission_decided_has_date check ((status = 'submitted') = (reviewed_at is null))
);
create index milestone_submissions_milestone_idx on public.milestone_submissions (milestone_id, submitted_at desc);
create index milestone_submissions_queue_idx on public.milestone_submissions (submitted_at) where status = 'submitted';
create index milestone_submissions_submitted_by_idx on public.milestone_submissions (submitted_by);
create index milestone_submissions_reviewed_by_idx on public.milestone_submissions (reviewed_by);
create unique index milestone_submissions_one_open_idx on public.milestone_submissions (milestone_id)
  where status in ('submitted', 'approved');

create table public.submission_files (
  file_id uuid primary key references public.files (id) on delete restrict,
  submission_id uuid not null references public.milestone_submissions (id) on delete cascade,
  is_public boolean not null default false
);
comment on column public.submission_files.is_public is 'Renova la marca visible tras revisarla. Evita publicar fotos de niños o datos personales.';
create index submission_files_submission_idx on public.submission_files (submission_id);

-- ---------------------------------------------------------------------------
-- 9. Donaciones y certificados
-- ---------------------------------------------------------------------------
create table public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_id uuid not null references public.users (id) on delete restrict,
  escrow_id uuid not null references public.escrows (id) on delete restrict,
  wallet_id uuid not null references public.wallets (id) on delete restrict,
  transaction_id uuid unique,
  amount_cop bigint not null check (amount_cop > 0),
  amount_usdc numeric(18, 7) not null check (amount_usdc > 0),
  created_at timestamptz not null default now(),
  foreign key (transaction_id, escrow_id)
    references public.chain_transactions (id, escrow_id) on delete restrict
);
comment on column public.donations.transaction_id is 'Nulo: aún no firma. El estado de la donación es el de su transacción.';
create index donations_donor_idx on public.donations (donor_id, created_at desc);
create index donations_escrow_idx on public.donations (escrow_id);
create index donations_wallet_idx on public.donations (wallet_id);
create index donations_transaction_idx on public.donations (transaction_id, escrow_id);

create table public.donation_certificates (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity unique,
  donation_id uuid not null references public.donations (id) on delete restrict,
  holder_name text not null,
  holder_document_type text not null,
  holder_document_number text not null,
  file_id uuid unique references public.files (id) on delete restrict,
  issued_by uuid references public.users (id) on delete set null,
  issued_at timestamptz not null default now(),
  annulled_at timestamptz,
  annulment_reason text
);
comment on table public.donation_certificates is 'Copia los datos del titular a propósito: un certificado emitido no cambia si la persona edita su perfil.';
create index donation_certificates_donation_idx on public.donation_certificates (donation_id);
create index donation_certificates_issued_by_idx on public.donation_certificates (issued_by);
create unique index donation_certificates_one_valid_idx on public.donation_certificates (donation_id)
  where annulled_at is null;

-- ---------------------------------------------------------------------------
-- 10. Tienda de puntos
-- ---------------------------------------------------------------------------
create table public.affiliate_partners (
  id text primary key,
  name text not null unique
);
create table public.affiliate_products (
  id text primary key,
  partner_id text not null references public.affiliate_partners (id) on delete restrict,
  name text not null,
  description text not null default '',
  category text not null check (category in ('trazabilidad', 'campo', 'formacion')),
  points_cost integer not null check (points_cost > 0),
  retired_at timestamptz
);
create index affiliate_products_partner_idx on public.affiliate_products (partner_id);

create table public.point_redemptions (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions (id) on delete restrict,
  product_id text not null references public.affiliate_products (id) on delete restrict,
  points_spent integer not null check (points_spent > 0),
  redeemed_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now()
);
comment on column public.point_redemptions.points_spent is 'Precio pagado ese día, aunque el producto cambie después.';
create index point_redemptions_institution_idx on public.point_redemptions (institution_id, created_at desc);
create index point_redemptions_product_idx on public.point_redemptions (product_id);
create index point_redemptions_redeemed_by_idx on public.point_redemptions (redeemed_by);

-- ---------------------------------------------------------------------------
-- 11. Bitácora: quién hizo qué. Solo se agrega
-- ---------------------------------------------------------------------------
create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.users (id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_entity_idx on public.audit_logs (entity_type, entity_id, created_at desc);
create index audit_logs_actor_idx on public.audit_logs (actor_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 12. Vistas: todo lo que el frontend muestra y se puede calcular
-- ---------------------------------------------------------------------------
create view public.donation_details with (security_invoker = true) as
select
  d.id, d.donor_id, d.escrow_id, e.campaign_id, d.wallet_id,
  d.amount_cop, d.amount_usdc, d.created_at,
  coalesce(t.status, 'pending') as status,
  t.tx_hash, t.confirmed_at
from public.donations d
join public.escrows e on e.id = d.escrow_id
left join public.chain_transactions t on t.id = d.transaction_id;

create view public.campaign_totals with (security_invoker = true) as
select
  c.id as campaign_id,
  coalesce(d.raised_cop, 0)::bigint as raised_cop,
  coalesce(d.raised_usdc, 0)::numeric(18, 7) as raised_usdc,
  coalesce(d.donors_count, 0)::integer as donors_count,
  coalesce(r.released_cop, 0)::bigint as released_cop,
  coalesce(r.released_usdc, 0)::numeric(18, 7) as released_usdc
from public.campaigns c
left join public.escrows e on e.campaign_id = c.id
left join lateral (
  select sum(x.amount_cop) as raised_cop, sum(x.amount_usdc) as raised_usdc,
         count(distinct x.donor_id) as donors_count
  from public.donations x
  join public.chain_transactions t on t.id = x.transaction_id and t.status = 'confirmed'
  where x.escrow_id = e.id
) d on true
left join lateral (
  select sum(m.amount_cop) as released_cop, sum(em.amount_usdc) as released_usdc
  from public.chain_transactions t
  join public.escrow_milestones em on em.escrow_id = t.escrow_id and em.milestone_id = t.milestone_id
  join public.campaign_milestones m on m.id = em.milestone_id
  where t.escrow_id = e.id and t.kind = 'release' and t.status = 'confirmed'
) r on true;

create view public.milestone_progress with (security_invoker = true) as
select
  m.id as milestone_id, m.campaign_id, m.position, m.title, m.amount_cop,
  em.amount_usdc, em.onchain_index,
  case
    when rel.id is not null then 'released'
    when app.id is not null then 'approved'
    when s.status = 'submitted' or s.status = 'approved' then 'in_review'
    when s.status in ('changes_requested', 'rejected') then 'changes_requested'
    else 'pending'
  end as status,
  sum(m.amount_cop) over (partition by m.campaign_id order by m.position) <= ct.raised_cop as is_funded,
  s.id as last_submission_id,
  app.tx_hash as approve_tx_hash, app.confirmed_at as approved_at,
  rel.tx_hash as release_tx_hash, rel.confirmed_at as released_at
from public.campaign_milestones m
join public.campaign_totals ct on ct.campaign_id = m.campaign_id
left join public.escrow_milestones em on em.milestone_id = m.id
left join public.chain_transactions app
  on app.milestone_id = m.id and app.kind = 'approve' and app.status = 'confirmed'
left join public.chain_transactions rel
  on rel.milestone_id = m.id and rel.kind = 'release' and rel.status = 'confirmed'
left join lateral (
  select x.id, x.status from public.milestone_submissions x
  where x.milestone_id = m.id order by x.submitted_at desc limit 1
) s on true;

create view public.institution_overview with (security_invoker = true) as
select
  i.id as institution_id,
  case
    when sl.id is not null then 'approved'
    when a.status = 'submitted' then 'in_review'
    when a.status in ('rejected', 'changes_requested') then a.status::text
    when a.status = 'approved' then 'revoked'
    else 'pending'
  end as status,
  sl.issued_at as seal_issued_at,
  exists (
    select 1 from public.quiz_attempts q
    where q.institution_id = i.id and q.quiz_id = 'finance' and q.passed
  ) as finance_passed,
  not exists (
    select 1 from public.training_videos v
    where v.retired_at is null and not exists (
      select 1 from public.training_video_progress p
      where p.institution_id = i.id and p.video_id = v.id
    )
  ) as training_completed,
  a.id is not null as seal_submitted
from public.institutions i
left join public.seals sl on sl.institution_id = i.id and sl.revoked_at is null
left join lateral (
  select x.id, x.status from public.seal_applications x
  where x.institution_id = i.id order by x.submitted_at desc limit 1
) a on true;

create view public.institution_points with (security_invoker = true) as
select
  i.id as institution_id,
  coalesce(e.earned, 0)::bigint as earned,
  coalesce(s.spent, 0)::bigint as spent,
  (coalesce(e.earned, 0) - coalesce(s.spent, 0))::bigint as balance
from public.institutions i
left join lateral (
  select sum(ct.raised_cop / 1000) as earned
  from public.campaigns c join public.campaign_totals ct on ct.campaign_id = c.id
  where c.institution_id = i.id
) e on true
left join lateral (
  select sum(r.points_spent) as spent from public.point_redemptions r where r.institution_id = i.id
) s on true;

-- ---------------------------------------------------------------------------
-- 13. updated_at automático
-- ---------------------------------------------------------------------------
create trigger users_updated_at before update on public.users
  for each row execute function public.set_updated_at();
create trigger donor_profiles_updated_at before update on public.donor_profiles
  for each row execute function public.set_updated_at();
create trigger institutions_updated_at before update on public.institutions
  for each row execute function public.set_updated_at();
create trigger campaigns_updated_at before update on public.campaigns
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 14. Seguridad: RLS en todas las tablas y acceso solo para el backend
-- ---------------------------------------------------------------------------
do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
  end loop;
end;
$$;

revoke all on all tables in schema public from anon, authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
revoke update, delete, truncate on public.audit_logs from service_role;
revoke delete, truncate on public.chain_transactions, public.donations, public.donation_certificates, public.escrows
  from service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('institution-files', 'institution-files', false, 8388608, null),
  ('certificates', 'certificates', false, 8388608, array['application/pdf']);

-- ---------------------------------------------------------------------------
-- 15. Catálogos (salen de los mocks del frontend)
-- ---------------------------------------------------------------------------
insert into public.roles (id, name, description, is_superuser) values
  ('super_admin', 'Superadministrador', 'Acceso total al panel de Renova.', true);
insert into public.permissions (id, description) values
  ('institutions.review', 'Revisar organizaciones y sus documentos'),
  ('seals.issue', 'Otorgar y revocar el Sello Renova'),
  ('campaigns.review', 'Aprobar, devolver, rechazar o cancelar campañas'),
  ('evidence.review', 'Aprobar o devolver evidencias de un hito'),
  ('funds.release', 'Liberar hitos del escrow'),
  ('donors.verify', 'Verificar donantes'),
  ('certificates.issue', 'Emitir y anular certificados de donación'),
  ('catalogs.manage', 'Editar formación y tienda de puntos'),
  ('staff.manage', 'Asignar roles al equipo de Renova'),
  ('audit.read', 'Consultar la bitácora');

insert into public.departments (code, name) values
  ('05', 'Antioquia'), ('08', 'Atlántico'), ('11', 'Bogotá, D.C.'), ('13', 'Bolívar'),
  ('15', 'Boyacá'), ('17', 'Caldas'), ('18', 'Caquetá'), ('19', 'Cauca'), ('20', 'Cesar'),
  ('23', 'Córdoba'), ('25', 'Cundinamarca'), ('27', 'Chocó'), ('41', 'Huila'),
  ('44', 'La Guajira'), ('47', 'Magdalena'), ('50', 'Meta'), ('52', 'Nariño'),
  ('54', 'Norte de Santander'), ('63', 'Quindío'), ('66', 'Risaralda'), ('68', 'Santander'),
  ('70', 'Sucre'), ('73', 'Tolima'), ('76', 'Valle del Cauca'), ('81', 'Arauca'),
  ('85', 'Casanare'), ('86', 'Putumayo'),
  ('88', 'Archipiélago de San Andrés, Providencia y Santa Catalina'),
  ('91', 'Amazonas'), ('94', 'Guainía'), ('95', 'Guaviare'), ('97', 'Vaupés'), ('99', 'Vichada');

insert into public.training_modules (id, position, title, objective, activity, deliverable) values
  ('intro', 0, 'Introducción', 'Conocer el programa, el Sello Renova y el camino a donaciones protegidas.', 'Revisar el recorrido de fortalecimiento y el caso Reciclando al ritmo de la comunidad.', 'Ruta de preparación clara para la organización.'),
  ('marketing', 1, 'Marketing digital', 'Comunicar el propósito, generar confianza y conectar con donantes.', 'Redactar la presentación de la organización y crear una publicación de la causa.', 'Perfil organizacional y primera pieza de comunicación.'),
  ('proyectos', 2, 'Formulación de proyectos', 'Convertir una necesidad del territorio en un proyecto financiable.', 'Formular un proyecto real con la plantilla guiada de Renova.', 'Borrador de campaña con meta, presupuesto, hitos e indicadores.'),
  ('contabilidad', 3, 'Contabilidad y transparencia', 'Administrar los recursos recibidos y demostrar su utilización.', 'Simular la recepción de fondos, un gasto y la carga de evidencias.', 'Registro financiero básico y rendición de cuentas simulada.');

insert into public.training_videos (id, module_id, position, title, summary, duration_minutes) values
  ('v00', 'intro', 0, 'Bienvenido a Renova: de tu causa al impacto', 'Programa, Sello Renova y camino para acceder a donaciones protegidas.', 2),
  ('v01', 'marketing', 1, 'Construye tu identidad', 'Propósito, misión, identidad y propuesta de valor de la organización.', 4),
  ('v02', 'marketing', 2, 'Cuenta historias que generen impacto', 'Storytelling, problemática y el cambio que se quiere lograr.', 5),
  ('v03', 'marketing', 3, 'Difunde tu causa y conecta con donantes', 'WhatsApp, redes, fotografías, videos y llamados a la acción.', 5),
  ('v04', 'proyectos', 4, 'De una necesidad a un proyecto', 'Problema, beneficiarios, objetivos y resultados esperados.', 5),
  ('v05', 'proyectos', 5, '¿Cuánto dinero necesitas realmente?', 'Presupuesto, recursos, cotizaciones y meta de recaudación.', 6),
  ('v06', 'proyectos', 6, 'Organiza tu proyecto por etapas', 'Cronograma, entregables, hitos de pago, indicadores y evidencias.', 6),
  ('v07', 'contabilidad', 7, 'Contabilidad sin complicaciones', 'Ingresos, egresos, saldos y separación de fondos.', 5),
  ('v08', 'contabilidad', 8, 'Cómo registrar y justificar tus gastos', 'Facturas, soportes, movimientos y control presupuestario.', 5),
  ('v09', 'contabilidad', 9, 'Donaciones transparentes con Renova', 'Fondos protegidos, evidencias, hitos y uso de la billetera.', 6);

insert into public.quizzes (id, title) values ('finance', 'Evaluación de fondos');
insert into public.quiz_questions (id, quiz_id, position, prompt) values
  ('separate-funds', 'finance', 0, '¿Cómo deben manejarse las donaciones de una campaña?'),
  ('evidence', 'finance', 1, '¿Qué se necesita para rendir cuentas de un gasto?'),
  ('milestones', 'finance', 2, '¿Cuándo se puede pedir el siguiente desembolso?');
insert into public.quiz_options (question_id, id, position, title, is_correct) values
  ('separate-funds', 'mix', 0, 'Mezclarlas con los gastos diarios de la organización', false),
  ('separate-funds', 'separate', 1, 'Separarlas y usarlas solo para la meta y los entregables aprobados', true),
  ('separate-funds', 'cash', 2, 'Retirarlas en efectivo sin registrar el destino', false),
  ('evidence', 'memory', 0, 'Un resumen verbal al final del proyecto', false),
  ('evidence', 'evidence', 1, 'Factura o soporte, fecha, monto y relación con un entregable', true),
  ('evidence', 'none', 2, 'Nada, si el gasto fue menor', false),
  ('milestones', 'anytime', 0, 'Cuando la organización lo necesite, sin reportar avance', false),
  ('milestones', 'milestone', 1, 'Cuando se cumpla el hito de pago y se publiquen las evidencias', true),
  ('milestones', 'end', 2, 'Solo al terminar, aunque haya hitos intermedios', false);

insert into public.affiliate_partners (id, name) values
  ('trazo', 'Aliado Trazo'), ('campo-vivo', 'Aliado Campo Vivo'),
  ('aula-renova', 'Aliado Aula Renova'), ('semilla', 'Aliado Semilla');
insert into public.affiliate_products (id, partner_id, name, description, category, points_cost) values
  ('informe-trazabilidad', 'trazo', 'Informe de trazabilidad', 'Informe de evidencias y uso de fondos para rendir cuentas.', 'trazabilidad', 8000),
  ('kit-monitoreo', 'campo-vivo', 'Kit de monitoreo de campo', 'GPS, fichas y sensores básicos para brigadas de restauración.', 'campo', 15000),
  ('mentoria-marketing', 'aula-renova', 'Mentoría de marketing digital', 'Sesión para presentar la causa y convocar más donantes.', 'formacion', 18000),
  ('taller-formulacion', 'aula-renova', 'Taller de formulación de proyectos', 'Acompañamiento para meta, presupuesto e hitos de pago.', 'formacion', 20000),
  ('pack-plantulas', 'semilla', 'Pack de plántulas nativas', 'Lote de plántulas para vivero o jornada de siembra.', 'campo', 25000),
  ('camaras-trampa', 'campo-vivo', 'Cámaras trampa', 'Dos cámaras para seguimiento de fauna en el área de la campaña.', 'campo', 40000);
