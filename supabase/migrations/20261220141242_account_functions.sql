-- Cuentas: operaciones que tocan varias tablas y deben completarse enteras o no hacerse.
-- Solo las puede ejecutar el backend.

-- Crea o actualiza al usuario y su wallet principal, después de validar su sesión con Pollar.
create function public.sync_user_session(
  p_pollar_user_id text,
  p_email text,
  p_display_name text,
  p_network public.stellar_network,
  p_wallet_address text,
  p_wallet_custody public.wallet_custody
)
returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  v_user_id uuid;
  v_wallet_id uuid;
  v_wallet_owner uuid;
begin
  insert into public.users as u (pollar_user_id, email, display_name)
  values (p_pollar_user_id, p_email, p_display_name)
  on conflict (pollar_user_id) do update
    set email = coalesce(excluded.email, u.email),
        display_name = coalesce(u.display_name, excluded.display_name)
  returning id into v_user_id;

  -- Pollar puede tardar en crear la wallet: se guarda en la siguiente llamada.
  if p_wallet_address is null then
    return v_user_id;
  end if;

  select user_id into v_wallet_owner
  from public.wallets
  where network = p_network and address = p_wallet_address;

  if v_wallet_owner <> v_user_id then
    raise exception 'WALLET_IN_USE';
  end if;

  update public.wallets set is_primary = false
  where user_id = v_user_id and network = p_network and is_primary
    and address <> p_wallet_address;

  insert into public.wallets (user_id, network, address, custody, is_primary)
  values (v_user_id, p_network, p_wallet_address, p_wallet_custody, true)
  on conflict (network, address) do update set is_primary = true
  returning id into v_wallet_id;

  update public.institutions i set payout_wallet_id = v_wallet_id
  from public.institution_members m
  where m.institution_id = i.id and m.user_id = v_user_id and m.role = 'owner'
    and i.payout_wallet_id is null;

  return v_user_id;
end;
$$;

-- Registra una organización con su dueño. Una cuenta pertenece a una sola organización.
create function public.register_institution(
  p_user_id uuid,
  p_slug text,
  p_name text,
  p_contact_email text,
  p_phone_country text,
  p_phone_number text,
  p_instagram text,
  p_website text,
  p_network public.stellar_network
)
returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  v_institution_id uuid;
begin
  -- Bloquea al usuario para que dos envíos simultáneos no creen dos organizaciones.
  perform 1 from public.users where id = p_user_id for update;
  if not found then
    raise exception 'USER_NOT_FOUND';
  end if;
  if exists (select 1 from public.institution_members where user_id = p_user_id) then
    raise exception 'ALREADY_MEMBER';
  end if;

  insert into public.institutions (
    slug, name, contact_email, phone_country, phone_number, instagram, website, payout_wallet_id
  )
  values (
    p_slug, p_name, p_contact_email, p_phone_country, p_phone_number, p_instagram, p_website,
    (select id from public.wallets where user_id = p_user_id and network = p_network and is_primary)
  )
  returning id into v_institution_id;

  insert into public.institution_members (institution_id, user_id, role)
  values (v_institution_id, p_user_id, 'owner');

  insert into public.audit_logs (actor_id, action, entity_type, entity_id)
  values (p_user_id, 'institution.registered', 'institution', v_institution_id::text);

  return v_institution_id;
end;
$$;

-- Todo lo que el frontend necesita saber de quien inició sesión, en una sola consulta.
create function public.get_user_session(p_pollar_user_id text, p_network public.stellar_network)
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'id', u.id,
    'email', u.email,
    'displayName', u.display_name,
    'disabled', u.disabled_at is not null,
    'wallet', (
      select jsonb_build_object('address', w.address, 'network', w.network, 'custody', w.custody)
      from public.wallets w
      where w.user_id = u.id and w.network = p_network and w.is_primary
    ),
    'isSuperAdmin', exists (
      select 1 from public.user_roles ur join public.roles r on r.id = ur.role_id
      where ur.user_id = u.id and r.is_superuser
    ),
    'permissions', coalesce((
      select jsonb_agg(distinct rp.permission_id)
      from public.user_roles ur join public.role_permissions rp on rp.role_id = ur.role_id
      where ur.user_id = u.id
    ), '[]'::jsonb),
    'institution', (
      select jsonb_build_object(
        'id', i.id, 'slug', i.slug, 'name', i.name, 'contactEmail', i.contact_email,
        'locality', i.locality, 'department', d.name, 'avatarColor', i.avatar_color,
        'memberRole', m.role, 'status', o.status, 'sealIssuedAt', o.seal_issued_at,
        'financePassed', o.finance_passed, 'trainingCompleted', o.training_completed,
        'sealSubmitted', o.seal_submitted
      )
      from public.institution_members m
      join public.institutions i on i.id = m.institution_id
      join public.institution_overview o on o.institution_id = i.id
      left join public.departments d on d.code = i.department_code
      where m.user_id = u.id
      order by m.joined_at
      limit 1
    )
  )
  from public.users u
  where u.pollar_user_id = p_pollar_user_id;
$$;

revoke execute on function public.sync_user_session(text, text, text, public.stellar_network, text, public.wallet_custody)
  from public, anon, authenticated;
revoke execute on function public.register_institution(uuid, text, text, text, text, text, text, text, public.stellar_network)
  from public, anon, authenticated;
revoke execute on function public.get_user_session(text, public.stellar_network)
  from public, anon, authenticated;
grant execute on function public.sync_user_session(text, text, text, public.stellar_network, text, public.wallet_custody)
  to service_role;
grant execute on function public.register_institution(uuid, text, text, text, text, text, text, text, public.stellar_network)
  to service_role;
grant execute on function public.get_user_session(text, public.stellar_network)
  to service_role;
