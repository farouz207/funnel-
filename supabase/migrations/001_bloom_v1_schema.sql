-- Bloom V1 Database Schema
-- Designed for V1 (funnel + consent + events) and extensible to V2 (Chariow orders) & V3 (CRM + automations).

create extension if not exists pgcrypto;

-- 1. Contacts (one unique record per normalized email)
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  email_normalized text not null unique,
  first_name text not null,
  lifecycle_stage text not null default 'prospect'
    check (lifecycle_stage in ('prospect', 'guide_buyer', 'charisme_buyer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Questionnaire responses (preserves full submission history per contact)
create table if not exists public.questionnaire_responses (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.contacts(id) on delete cascade,
  idempotency_key text not null unique,
  difficulties text[] not null check (cardinality(difficulties) >= 1),
  other_difficulty text,
  situations text[] not null check (cardinality(situations) >= 1),
  primary_goal text not null,
  personal_note text,
  attribution jsonb not null default '{}'::jsonb,
  submitted_at timestamptz not null default now()
);

create index if not exists idx_questionnaire_responses_contact_submitted
  on public.questionnaire_responses (contact_id, submitted_at desc);

-- 3. Consents (append-only immutable proof ledger)
create table if not exists public.consents (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.contacts(id) on delete cascade,
  purpose text not null check (purpose in ('marketing_email', 'whatsapp')),
  granted boolean not null,
  policy_version text not null,
  source text not null,
  captured_at timestamptz not null default now()
);

create index if not exists idx_consents_contact_purpose_captured
  on public.consents (contact_id, purpose, captured_at desc);

-- 4. Events (unified activity timeline for V1 analytics & V3 automation engine)
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid references public.contacts(id) on delete set null,
  session_id uuid,
  event_type text not null,
  source text not null default 'web',
  external_event_id text unique,
  metadata jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now()
);

create index if not exists idx_events_contact_occurred
  on public.events (contact_id, occurred_at desc);

create index if not exists idx_events_session_type
  on public.events (session_id, event_type)
  where session_id is not null;

-- 5. Privacy requests (allows data subject rights without exposing personal emails)
create table if not exists public.privacy_requests (
  id uuid primary key default gen_random_uuid(),
  email_normalized text not null,
  request_type text not null check (request_type in ('access', 'rectification', 'deletion')),
  details text,
  status text not null default 'pending'
    check (status in ('pending', 'in_progress', 'completed', 'rejected')),
  created_at timestamptz not null default now()
);

-- Strict Row Level Security: zero direct browser access
alter table public.contacts enable row level security;
alter table public.questionnaire_responses enable row level security;
alter table public.consents enable row level security;
alter table public.events enable row level security;
alter table public.privacy_requests enable row level security;

revoke all on public.contacts from anon, authenticated;
revoke all on public.questionnaire_responses from anon, authenticated;
revoke all on public.consents from anon, authenticated;
revoke all on public.events from anon, authenticated;
revoke all on public.privacy_requests from anon, authenticated;

grant usage on schema public to service_role;
grant all on public.contacts, public.questionnaire_responses, public.consents, public.events, public.privacy_requests to service_role;

-- Atomic RPC for funnel submission with built-in idempotency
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
  -- Return existing submission cleanly if this idempotency key was already processed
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

  -- Attach earlier anonymous session events (e.g. questionnaire_started) to the contact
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

revoke all on function public.submit_bloom_funnel(
  text, text, text, boolean, text, text[], text, text[], text, text, jsonb, uuid
) from public, anon, authenticated;

grant execute on function public.submit_bloom_funnel(
  text, text, text, boolean, text, text[], text, text[], text, text, jsonb, uuid
) to service_role;
