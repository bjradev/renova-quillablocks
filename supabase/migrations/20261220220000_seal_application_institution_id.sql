-- El listado de solicitudes incluye la organización para unir sellos y organizaciones.

create or replace function public.list_seal_applications()
returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', a.id,
    'institutionId', a.institution_id,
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
