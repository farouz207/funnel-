-- Bloom V2 Orders & Chariow Webhook Schema
-- Extends V1 cleanly without breaking existing tables.

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.contacts(id) on delete cascade,
  external_order_id text not null unique,
  product_code text not null check (product_code in ('guide', 'charisme')),
  external_product_id text not null,
  amount_minor integer not null default 0,
  currency text not null default 'XOF',
  status text not null check (status in ('pending', 'paid', 'failed', 'cancelled', 'refunded')),
  channel text not null default 'chariow',
  raw_event_id text,
  occurred_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_contact_product_status
  on public.orders (contact_id, product_code, status);

alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant all on public.orders to service_role;

-- Atomic helper to record a verified Chariow order event and update contact lifecycle_stage
create or replace function public.record_chariow_order_event(
  p_email_normalized text,
  p_first_name text,
  p_external_order_id text,
  p_product_code text,
  p_external_product_id text,
  p_amount_minor integer,
  p_currency text,
  p_order_status text,
  p_event_type text,
  p_external_event_id text,
  p_metadata jsonb
)
returns table (
  contact_id uuid,
  order_id uuid
)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_contact_id uuid;
  v_order_id uuid;
begin
  insert into public.contacts (email_normalized, first_name)
  values (
    p_email_normalized,
    coalesce(nullif(trim(p_first_name), ''), 'Client Bloom')
  )
  on conflict (email_normalized) do update
    set first_name = case
      when coalesce(nullif(trim(excluded.first_name), ''), '') <> ''
        and public.contacts.first_name = 'Client Bloom'
      then excluded.first_name
      else public.contacts.first_name
    end,
    updated_at = now()
  returning id into v_contact_id;

  insert into public.orders (
    contact_id,
    external_order_id,
    product_code,
    external_product_id,
    amount_minor,
    currency,
    status,
    raw_event_id,
    occurred_at,
    updated_at
  )
  values (
    v_contact_id,
    p_external_order_id,
    p_product_code,
    p_external_product_id,
    coalesce(p_amount_minor, 0),
    coalesce(nullif(trim(p_currency), ''), 'XOF'),
    p_order_status,
    p_external_event_id,
    now(),
    now()
  )
  on conflict (external_order_id) do update
    set status = case
      -- Never downgrade a paid order back to pending/failed
      when public.orders.status = 'paid' and excluded.status in ('pending', 'failed')
      then public.orders.status
      else excluded.status
    end,
    amount_minor = coalesce(excluded.amount_minor, public.orders.amount_minor),
    currency = coalesce(excluded.currency, public.orders.currency),
    raw_event_id = coalesce(excluded.raw_event_id, public.orders.raw_event_id),
    updated_at = now()
  returning id into v_order_id;

  if p_order_status = 'paid' then
    update public.contacts c
       set lifecycle_stage = case
         when p_product_code = 'charisme' then 'charisme_buyer'
         when c.lifecycle_stage = 'charisme_buyer' then 'charisme_buyer'
         else 'guide_buyer'
       end,
       updated_at = now()
     where c.id = v_contact_id;
  end if;

  insert into public.events (
    contact_id,
    event_type,
    source,
    external_event_id,
    metadata
  )
  values (
    v_contact_id,
    p_event_type,
    'chariow',
    p_external_event_id,
    coalesce(p_metadata, '{}'::jsonb)
  )
  on conflict (external_event_id) do nothing;

  return query select v_contact_id, v_order_id;
end;
$$;

revoke all on function public.record_chariow_order_event(
  text, text, text, text, text, integer, text, text, text, text, jsonb
) from public, anon, authenticated;

grant execute on function public.record_chariow_order_event(
  text, text, text, text, text, integer, text, text, text, text, jsonb
) to service_role;
