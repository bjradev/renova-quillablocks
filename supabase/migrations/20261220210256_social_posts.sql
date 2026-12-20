-- Publicaciones en Instagram hechas desde Renova con la evidencia de una campaña.
-- La cuenta de hoy es una sola de demostración. La conexión de cada organización llega después.

create type public.social_post_status as enum ('publishing', 'published', 'failed');

create table public.social_posts (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete restrict,
  platform text not null default 'instagram' check (platform = 'instagram'),
  caption text not null check (char_length(caption) between 1 and 2200),
  -- En el orden en que salen en el carrusel.
  file_ids uuid[] not null check (cardinality(file_ids) between 1 and 10),
  status public.social_post_status not null default 'publishing',
  media_id text,
  permalink text,
  error_message text,
  -- Quien publica confirma que no hay niños sin autorización ni datos personales.
  consent_confirmed_at timestamptz not null,
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  published_at timestamptz
);
comment on table public.social_posts is 'Publicaciones de evidencia en redes. Los archivos siguen privados en Renova.';
create index social_posts_campaign_idx on public.social_posts (campaign_id, created_at desc);
create index social_posts_created_by_idx on public.social_posts (created_by);
-- Una publicación a la vez por campaña, para no duplicarla con un doble clic.
create unique index social_posts_one_running_idx on public.social_posts (campaign_id) where status = 'publishing';
alter table public.social_posts enable row level security;

-- Solo fotos de evidencia de esta campaña. Devuelve dónde están, en el orden pedido.
create function public.create_social_post(
  p_user_id uuid, p_institution_id uuid, p_campaign_id uuid,
  p_file_ids uuid[], p_caption text, p_consent boolean
)
returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  v_post_id uuid;
  v_files jsonb;
begin
  perform 1 from public.campaigns
  where id = p_campaign_id and institution_id = p_institution_id and deleted_at is null
    and status in ('active', 'awaiting_evidence', 'completed')
  for update;
  if not found then
    raise exception 'CAMPAIGN_NOT_FOUND';
  end if;
  if not p_consent then
    raise exception 'CONSENT_REQUIRED';
  end if;
  if btrim(coalesce(p_caption, '')) = '' then
    raise exception 'CAPTION_REQUIRED';
  end if;
  if exists (
    select 1 from public.social_posts where campaign_id = p_campaign_id and status = 'publishing'
  ) then
    raise exception 'POST_IN_PROGRESS';
  end if;

  select jsonb_agg(jsonb_build_object('id', f.id, 'path', f.path) order by x.n) into v_files
  from unnest(p_file_ids) with ordinality as x(id, n)
  join public.files f on f.id = x.id
    and f.mime_type in ('image/jpeg', 'image/png', 'image/webp')
  where exists (
    select 1 from public.submission_files sf
    join public.milestone_submissions ms on ms.id = sf.submission_id
    join public.campaign_milestones cm on cm.id = ms.milestone_id
    where sf.file_id = f.id and cm.campaign_id = p_campaign_id
  );
  if cardinality(p_file_ids) not between 1 and 10
     or cardinality(array(select distinct unnest(p_file_ids))) <> cardinality(p_file_ids)
     or coalesce(jsonb_array_length(v_files), 0) <> cardinality(p_file_ids) then
    raise exception 'FILES_INVALID';
  end if;

  insert into public.social_posts (campaign_id, caption, file_ids, consent_confirmed_at, created_by)
  values (p_campaign_id, btrim(p_caption), p_file_ids, now(), p_user_id)
  returning id into v_post_id;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, data)
  values (p_user_id, 'social.requested', 'campaign', p_campaign_id::text,
          jsonb_build_object('postId', v_post_id, 'files', cardinality(p_file_ids)));
  return jsonb_build_object('id', v_post_id, 'files', v_files);
end;
$$;

-- Lo que pasó al publicar. Solo cierra una publicación en curso.
create function public.finish_social_post(
  p_post_id uuid, p_media_id text, p_permalink text, p_error text
)
returns void
language plpgsql security invoker set search_path = ''
as $$
declare
  v_post public.social_posts;
begin
  p_media_id := nullif(p_media_id, '');
  p_permalink := nullif(p_permalink, '');
  p_error := nullif(p_error, '');
  update public.social_posts set
    status = case when p_error is null then 'published' else 'failed' end::public.social_post_status,
    media_id = p_media_id, permalink = p_permalink, error_message = p_error,
    published_at = case when p_error is null then now() end
  where id = p_post_id and status = 'publishing'
  returning * into v_post;
  if found then
    insert into public.audit_logs (actor_id, action, entity_type, entity_id, data)
    values (v_post.created_by, case when p_error is null then 'social.published' else 'social.failed' end,
            'campaign', v_post.campaign_id::text,
            jsonb_build_object('postId', p_post_id, 'permalink', p_permalink, 'reason', p_error));
  end if;
end;
$$;

create function public.list_social_posts(p_institution_id uuid, p_campaign_id uuid)
returns jsonb
language sql security invoker set search_path = ''
as $$
  -- Si el servidor se reinició a mitad de camino, la publicación no se queda colgada.
  with stale as (
    update public.social_posts set status = 'failed',
      error_message = 'La publicación se interrumpió. Inténtalo de nuevo.'
    where campaign_id = p_campaign_id and status = 'publishing' and created_at < now() - interval '6 minutes'
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', p.id, 'status', p.status, 'caption', p.caption, 'fileIds', p.file_ids,
    'permalink', p.permalink, 'error', p.error_message,
    'createdAt', p.created_at, 'publishedAt', p.published_at
  ) order by p.created_at desc), '[]'::jsonb)
  from public.social_posts p
  join public.campaigns c on c.id = p.campaign_id and c.institution_id = p_institution_id
  where p.campaign_id = p_campaign_id;
$$;

revoke all on table public.social_posts from anon, authenticated;
revoke execute on function
  public.create_social_post(uuid, uuid, uuid, uuid[], text, boolean),
  public.finish_social_post(uuid, text, text, text),
  public.list_social_posts(uuid, uuid)
from public, anon, authenticated;
grant execute on function
  public.create_social_post(uuid, uuid, uuid, uuid[], text, boolean),
  public.finish_social_post(uuid, text, text, text),
  public.list_social_posts(uuid, uuid)
to service_role;
