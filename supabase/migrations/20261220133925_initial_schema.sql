-- Renova: esquema inicial.
-- Solo el backend (NestJS, con la secret key) accede a estas tablas.
-- Nunca se guardan contraseñas ni claves privadas: Pollar custodia el login y las wallets.

-- 1. Permisos: cerrar el acceso público a todo lo que se cree en public
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke execute on functions from anon, authenticated;
alter default privileges for role postgres revoke execute on functions from public;

-- 2. Tipos
create type public.user_role as enum ('donor', 'institution', 'admin');
create type public.institution_status as enum ('pending', 'approved', 'rejected');
create type public.campaign_status as enum (
  'draft', 'in_review', 'changes_requested', 'active',
  'awaiting_evidence', 'completed', 'rejected', 'cancelled'
);
create type public.campaign_wizard_step as enum ('project', 'money', 'results', 'documents', 'review');
create type public.milestone_status as enum ('pending', 'in_review', 'approved', 'released');
create type public.campaign_file_kind as enum ('budget_support', 'additional_document', 'appeal_support', 'evidence');
create type public.review_decision as enum ('approved', 'changes_requested', 'rejected', 'cancelled');
create type public.review_response_kind as enum ('appeal', 'documentation_response');
create type public.donation_status as enum ('pending', 'confirmed', 'failed');

create function public.set_updated_at()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

-- 3. Usuarios (donantes, instituciones y fundación)
create table public.users (
  id uuid primary key default gen_random_uuid(),
  pollar_user_id text not null unique,
  email text,
  wallet_address text unique check (wallet_address ~ '^[GC][A-Z2-7]{55}$'),
  role public.user_role not null default 'donor',
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.users.wallet_address is 'Dirección pública de Stellar. Nula mientras Pollar crea la wallet.';
comment on column public.users.verified_at is 'Cuándo verificó la fundación a esta persona. Nulo: sin verificar.';
create index users_email_idx on public.users (lower(email));

-- 4. Instituciones
create table public.institutions (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null unique references public.users (id) on delete restrict,
  name text not null check (btrim(name) <> ''),
  contact_email text not null,
  phone_country text not null check (phone_country ~ '^[A-Z]{2}$'),
  phone_number text not null,
  instagram text,
  website text,
  city text,
  avatar_color text not null default 'lime' check (avatar_color in ('lime', 'blue', 'neutral', 'pink')),
  status public.institution_status not null default 'pending',
  finance_passed_at timestamptz,
  seal_submitted_at timestamptz,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint institutions_approved_has_date check (status <> 'approved' or approved_at is not null)
);
create index institutions_status_idx on public.institutions (status);

create table public.institution_video_progress (
  institution_id uuid not null references public.institutions (id) on delete cascade,
  video_id text not null,
  watched_at timestamptz not null default now(),
  primary key (institution_id, video_id)
);

-- 5. Campañas. Un escrow por campaña
create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions (id) on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null default '',
  summary text not null default '',
  department text not null default '',
  sector text not null default '',
  address text not null default '',
  activity_date date,
  impact_highlight text not null default '',
  image_url text,
  image_alt text,
  goal_cop bigint not null default 0 check (goal_cop >= 0),
  duration_days integer not null default 30 check (duration_days between 1 and 365),
  featured boolean not null default false,
  status public.campaign_status not null default 'draft',
  wizard_step public.campaign_wizard_step not null default 'project',
  submitted_at timestamptz,
  published_at timestamptz,
  ends_at timestamptz,
  cop_per_usdc numeric(12, 4) check (cop_per_usdc > 0),
  escrow_contract_id text unique check (escrow_contract_id ~ '^C[A-Z2-7]{55}$'),
  escrow_deploy_tx_hash text unique check (escrow_deploy_tx_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint campaigns_submitted_is_complete check (
    status = 'draft' or (btrim(title) <> '' and btrim(summary) <> '' and goal_cop > 0)
  ),
  constraint campaigns_published_is_ready check (
    status not in ('active', 'awaiting_evidence', 'completed')
    or (published_at is not null and ends_at is not null and cop_per_usdc is not null)
  )
);
comment on column public.campaigns.cop_per_usdc is 'Tasa fijada al publicar. Los hitos del escrow no cambian después.';
comment on column public.campaigns.escrow_contract_id is 'Dirección del escrow de Trustless Work. Sin ella no se puede donar.';
create index campaigns_institution_idx on public.campaigns (institution_id, status);
create index campaigns_status_published_idx on public.campaigns (status, published_at desc);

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
  amount_usdc numeric(18, 7) check (amount_usdc > 0),
  status public.milestone_status not null default 'pending',
  evidence_tx_hash text check (evidence_tx_hash ~ '^[0-9a-f]{64}$'),
  approve_tx_hash text unique check (approve_tx_hash ~ '^[0-9a-f]{64}$'),
  release_tx_hash text unique check (release_tx_hash ~ '^[0-9a-f]{64}$'),
  approved_at timestamptz,
  released_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (campaign_id, position),
  unique (id, campaign_id),
  constraint milestones_released_has_proof check (
    status <> 'released' or (release_tx_hash is not null and released_at is not null)
  )
);
comment on column public.campaign_milestones.position is 'Es el milestoneIndex del escrow (0, 1, 2...).';

-- 6. Revisión de la fundación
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
  label text not null,
  detail text not null default '',
  resolved_at timestamptz
);
create index campaign_review_issues_review_idx on public.campaign_review_issues (review_id);

create table public.campaign_review_responses (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null,
  campaign_id uuid not null,
  kind public.review_response_kind not null,
  message text not null,
  submitted_at timestamptz not null default now(),
  unique (id, campaign_id),
  foreign key (review_id, campaign_id)
    references public.campaign_reviews (id, campaign_id) on delete cascade
);
create index campaign_review_responses_review_idx on public.campaign_review_responses (review_id, campaign_id);

-- 7. Archivos: soportes y evidencias. El archivo vive en Storage
create table public.campaign_files (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  milestone_id uuid,
  response_id uuid,
  kind public.campaign_file_kind not null,
  name text not null,
  storage_path text not null unique,
  mime_type text,
  size_bytes bigint not null check (size_bytes > 0),
  uploaded_by uuid references public.users (id) on delete set null,
  uploaded_at timestamptz not null default now(),
  foreign key (milestone_id, campaign_id)
    references public.campaign_milestones (id, campaign_id) on delete cascade,
  foreign key (response_id, campaign_id)
    references public.campaign_review_responses (id, campaign_id) on delete cascade,
  constraint files_milestone_only_for_evidence check (milestone_id is null or kind = 'evidence')
);
create index campaign_files_campaign_idx on public.campaign_files (campaign_id, kind);
create index campaign_files_milestone_idx on public.campaign_files (milestone_id, campaign_id);
create index campaign_files_response_idx on public.campaign_files (response_id, campaign_id);
create index campaign_files_uploaded_by_idx on public.campaign_files (uploaded_by);

-- 8. Donaciones
create table public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_id uuid not null references public.users (id) on delete restrict,
  campaign_id uuid not null references public.campaigns (id) on delete restrict,
  amount_cop bigint not null check (amount_cop > 0),
  amount_usdc numeric(18, 7) not null check (amount_usdc > 0),
  cop_per_usdc numeric(12, 4) not null check (cop_per_usdc > 0),
  status public.donation_status not null default 'pending',
  tx_hash text unique check (tx_hash ~ '^[0-9a-f]{64}$'),
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint donations_confirmed_has_proof check (
    status <> 'confirmed' or (tx_hash is not null and confirmed_at is not null)
  )
);
create index donations_donor_idx on public.donations (donor_id, created_at desc);
create index donations_campaign_idx on public.donations (campaign_id, status);

-- 9. Canjes de puntos
create table public.point_redemptions (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions (id) on delete restrict,
  product_id text not null,
  product_name text not null,
  partner text not null,
  points integer not null check (points > 0),
  created_at timestamptz not null default now()
);
create index point_redemptions_institution_idx on public.point_redemptions (institution_id, created_at desc);

-- 10. Totales: se calculan, no se guardan, para que nunca se desincronicen
create view public.campaign_totals with (security_invoker = true) as
select
  c.id as campaign_id,
  coalesce(sum(d.amount_cop), 0)::bigint as raised_cop,
  coalesce(sum(d.amount_usdc), 0)::numeric(18, 7) as raised_usdc,
  count(distinct d.donor_id)::integer as donors_count
from public.campaigns c
left join public.donations d on d.campaign_id = c.id and d.status = 'confirmed'
group by c.id;

-- 11. updated_at automático
create trigger users_updated_at before update on public.users
  for each row execute function public.set_updated_at();
create trigger institutions_updated_at before update on public.institutions
  for each row execute function public.set_updated_at();
create trigger campaigns_updated_at before update on public.campaigns
  for each row execute function public.set_updated_at();
create trigger campaign_milestones_updated_at before update on public.campaign_milestones
  for each row execute function public.set_updated_at();
create trigger donations_updated_at before update on public.donations
  for each row execute function public.set_updated_at();

-- 12. RLS activado sin políticas: nadie entra salvo el backend
alter table public.users enable row level security;
alter table public.institutions enable row level security;
alter table public.institution_video_progress enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_budget_items enable row level security;
alter table public.campaign_deliverables enable row level security;
alter table public.campaign_milestones enable row level security;
alter table public.campaign_reviews enable row level security;
alter table public.campaign_review_issues enable row level security;
alter table public.campaign_review_responses enable row level security;
alter table public.campaign_files enable row level security;
alter table public.donations enable row level security;
alter table public.point_redemptions enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;

-- 13. Storage: fotos públicas; soportes y evidencias privados
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('campaign-images', 'campaign-images', true, 8388608, array['image/jpeg', 'image/png', 'image/webp']),
  ('campaign-files', 'campaign-files', false, 8388608, null);
