-- Stores the four answers and deterministic recommendation alongside the existing funnel data.
alter table public.questionnaire_responses
  add column if not exists session_id uuid,
  add column if not exists answers jsonb not null default '{}'::jsonb,
  add column if not exists decision_result jsonb not null default '{}'::jsonb;

create index if not exists idx_questionnaire_responses_session_submitted
  on public.questionnaire_responses (session_id, submitted_at desc)
  where session_id is not null;

-- New catalog recommendations use the exact Chariow product id. Legacy offer codes remain valid.
alter table public.test_orders
  drop constraint if exists test_orders_product_code_check;

alter table public.test_orders
  add constraint test_orders_product_code_check
  check (product_code in ('guide', 'charisme', 'catalog'));

create or replace function public.submit_smart_funnel(
  p_idempotency_key text,
  p_first_name text,
  p_email_normalized text,
  p_marketing_consent boolean,
  p_policy_version text,
  p_answers jsonb,
  p_decision_result jsonb,
  p_attribution jsonb,
  p_session_id uuid
)
returns table (
  contact_id uuid,
  response_id uuid,
  first_name text,
  already_processed boolean,
  decision_result jsonb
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
  v_first_name text;
  v_decision_result jsonb;
begin
  -- Serialize duplicate submissions that share an idempotency key.
  perform pg_advisory_xact_lock(hashtext('smart-funnel'), hashtext(p_idempotency_key));

  select qr.id, qr.contact_id, c.first_name, qr.decision_result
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
             true,
             v_existing_response.decision_result;
    return;
  end if;

  insert into public.contacts (email_normalized, first_name)
  values (p_email_normalized, p_first_name)
  on conflict (email_normalized) do update
    set first_name = excluded.first_name,
        updated_at = now()
  returning id, contacts.first_name into v_contact_id, v_first_name;

  insert into public.questionnaire_responses (
    contact_id,
    idempotency_key,
    difficulties,
    other_difficulty,
    situations,
    primary_goal,
    personal_note,
    attribution,
    session_id,
    answers,
    decision_result
  )
  values (
    v_contact_id,
    p_idempotency_key,
    array[coalesce(p_answers->>'blockerId', 'unspecified')],
    null,
    array[coalesce(p_answers->>'contextId', 'unspecified')],
    coalesce(p_answers->>'outcomeId', 'unspecified'),
    null,
    coalesce(p_attribution, '{}'::jsonb),
    p_session_id,
    coalesce(p_answers, '{}'::jsonb),
    coalesce(p_decision_result, '{}'::jsonb)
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
    'smart_parcours_form'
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
    'smart_funnel_submit:' || p_idempotency_key,
    jsonb_build_object(
      'response_id', v_response_id,
      'primary_need', p_decision_result->>'primary_need',
      'primary_product_id', p_decision_result->>'primary_product_id',
      'educational_module_id', p_decision_result->>'educational_module_id',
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
    select v_contact_id,
           v_response_id,
           coalesce(v_first_name, p_first_name),
           false,
           coalesce(p_decision_result, '{}'::jsonb);
end;
$$;

revoke all on function public.submit_smart_funnel(
  text, text, text, boolean, text, jsonb, jsonb, jsonb, uuid
) from public, anon, authenticated;

grant execute on function public.submit_smart_funnel(
  text, text, text, boolean, text, jsonb, jsonb, jsonb, uuid
) to service_role;

