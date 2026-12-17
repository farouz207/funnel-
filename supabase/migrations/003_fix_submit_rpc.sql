-- Fix PL/pgSQL column ambiguity (42702) in submit_bloom_funnel
create or replace function public.submit_bloom_funnel(
  p_idempotency_key text,
  p_first_name text,
  p_email_normalized text,
  p_marketing_consent boolean,
  p_policy_version text,
  p_difficulties text[],
  p_other_difficulty text,
  p_situations text[],
  p_primary_goal text,
  p_personal_note text,
  p_attribution jsonb,
  p_session_id uuid
)
returns table (
  contact_id uuid,
  response_id uuid,
  first_name text,
  already_processed boolean
)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_existing_response record;
  v_contact_id uuid;
  v_response_id uuid;
begin
  select qr.id, qr.contact_id, c.first_name
    into v_existing_response
  from public.questionnaire_responses qr
  join public.contacts c on c.id = qr.contact_id
  where qr.idempotency_key = p_idempotency_key
  limit 1;

  if found then
    return query
      select v_existing_response.contact_id,
             v_existing_response.id,
             v_existing_response.first_name,
             true;
    return;
  end if;

  insert into public.contacts (email_normalized, first_name)
  values (p_email_normalized, p_first_name)
  on conflict (email_normalized) do update
    set first_name = excluded.first_name,
        updated_at = now()
  returning id into v_contact_id;

  insert into public.questionnaire_responses (
    contact_id,
    idempotency_key,
    difficulties,
    other_difficulty,
    situations,
    primary_goal,
    personal_note,
    attribution
  )
  values (
    v_contact_id,
    p_idempotency_key,
    p_difficulties,
    p_other_difficulty,
    p_situations,
    p_primary_goal,
    p_personal_note,
    coalesce(p_attribution, '{}'::jsonb)
  )
  returning id into v_response_id;

  insert into public.consents (
    contact_id,
    purpose,
    granted,
    policy_version,
    source
  )
  values (
    v_contact_id,
    'marketing_email',
    p_marketing_consent,
    p_policy_version,
    'parcours_form'
  );

  insert into public.events (
    contact_id,
    session_id,
    event_type,
    source,
    external_event_id,
    metadata
  )
  values (
    v_contact_id,
    p_session_id,
    'questionnaire_completed',
    'web',
    'funnel_submit:' || p_idempotency_key,
    jsonb_build_object(
      'response_id', v_response_id,
      'marketing_consent', p_marketing_consent
    )
  );

  if p_session_id is not null then
    update public.events e
       set contact_id = v_contact_id
     where e.session_id = p_session_id
       and e.contact_id is null;
  end if;

  return query
    select v_contact_id, v_response_id, p_first_name, false;
end;
$$;
