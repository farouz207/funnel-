-- Separate test upsells from the main test order and preserve the visitor's decision.
create table if not exists public.upsell_rules (
  id uuid primary key default gen_random_uuid(),
  primary_product_id text not null,
  upsell_product_id text not null,
  priority integer not null check (priority > 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (primary_product_id, upsell_product_id),
  unique (primary_product_id, priority),
  check (primary_product_id <> upsell_product_id)
);

alter table public.upsell_rules enable row level security;
revoke all on public.upsell_rules from anon, authenticated;
grant all on public.upsell_rules to service_role;

insert into public.upsell_rules (primary_product_id, upsell_product_id, priority) values
  ('prd_02fasuix', 'prd_blh5yjvs', 1), ('prd_02fasuix', 'prd_eyp8iae0', 2), ('prd_02fasuix', 'prd_kiiv88rp', 3),
  ('prd_54p6et1s', 'prd_xliy797i', 1), ('prd_54p6et1s', 'prd_k7csju40', 2), ('prd_54p6et1s', 'prd_eyp8iae0', 3),
  ('prd_k7csju40', 'prd_mjgnoduw', 1), ('prd_k7csju40', 'prd_54p6et1s', 2), ('prd_k7csju40', 'prd_em0o0etu', 3),
  ('prd_mjgnoduw', 'prd_k7csju40', 1), ('prd_mjgnoduw', 'prd_em0o0etu', 2), ('prd_mjgnoduw', 'prd_blh5yjvs', 3),
  ('prd_em0o0etu', 'prd_mjgnoduw', 1), ('prd_em0o0etu', 'prd_blh5yjvs', 2), ('prd_em0o0etu', 'prd_gmy2xm4v', 3),
  ('prd_eyp8iae0', 'prd_xbq4d048', 1), ('prd_eyp8iae0', 'prd_02fasuix', 2), ('prd_eyp8iae0', 'prd_gmy2xm4v', 3),
  ('prd_xbq4d048', 'prd_xliy797i', 1), ('prd_xbq4d048', 'prd_eyp8iae0', 2), ('prd_xbq4d048', 'prd_54p6et1s', 3),
  ('prd_gmy2xm4v', 'prd_02fasuix', 1), ('prd_gmy2xm4v', 'prd_em0o0etu', 2), ('prd_gmy2xm4v', 'prd_kiiv88rp', 3),
  ('prd_blh5yjvs', 'prd_em0o0etu', 1), ('prd_blh5yjvs', 'prd_mjgnoduw', 2), ('prd_blh5yjvs', 'prd_02fasuix', 3),
  ('prd_kiiv88rp', 'prd_02fasuix', 1), ('prd_kiiv88rp', 'prd_blh5yjvs', 2), ('prd_kiiv88rp', 'prd_gmy2xm4v', 3),
  ('prd_vqzd2xnd', 'prd_xliy797i', 1), ('prd_vqzd2xnd', 'prd_54p6et1s', 2), ('prd_vqzd2xnd', 'prd_xbq4d048', 3),
  ('prd_xliy797i', 'prd_xbq4d048', 1), ('prd_xliy797i', 'prd_eyp8iae0', 2), ('prd_xliy797i', 'prd_54p6et1s', 3)
on conflict (primary_product_id, upsell_product_id) do update
  set priority = excluded.priority, updated_at = now(), active = true;

alter table public.test_orders
  add column if not exists order_type text not null default 'primary',
  add column if not exists parent_test_order_id uuid references public.test_orders(id) on delete cascade;

alter table public.test_orders
  drop constraint if exists test_orders_order_type_check,
  drop constraint if exists test_orders_parent_order_check;

alter table public.test_orders
  add constraint test_orders_order_type_check check (order_type in ('primary', 'upsell')),
  add constraint test_orders_parent_order_check check (
    (order_type = 'primary' and parent_test_order_id is null)
    or (order_type = 'upsell' and parent_test_order_id is not null)
  );

create unique index if not exists idx_test_orders_one_upsell_per_primary
  on public.test_orders (parent_test_order_id)
  where order_type = 'upsell';

create table if not exists public.test_upsell_offers (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  contact_id uuid not null references public.contacts(id) on delete cascade,
  primary_test_order_id uuid not null unique references public.test_orders(id) on delete cascade,
  product_id text not null,
  product_name text not null,
  product_status text not null check (product_status = 'published'),
  product_type text,
  quoted_amount integer check (quoted_amount is null or quoted_amount >= 0),
  currency text not null default 'XOF',
  decision_status text not null default 'offered'
    check (decision_status in ('offered', 'accepted', 'declined')),
  upsell_test_order_id uuid unique references public.test_orders(id) on delete set null,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

create index if not exists idx_test_upsell_offers_session
  on public.test_upsell_offers (session_id, created_at desc);

alter table public.test_upsell_offers enable row level security;
revoke all on public.test_upsell_offers from anon, authenticated;
grant all on public.test_upsell_offers to service_role;

-- The offer decision and child test order are one database transaction. A test order
-- can never be interpreted as paid; payment_status remains constrained to not_paid.
create or replace function public.respond_to_test_upsell(
  p_primary_test_order_id uuid,
  p_session_id uuid,
  p_action text
)
returns table (decision_status text, test_order_id uuid)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_primary public.test_orders%rowtype;
  v_offer public.test_upsell_offers%rowtype;
  v_child_id uuid;
begin
  if p_action not in ('accepted', 'declined') then
    raise exception 'invalid_upsell_action';
  end if;

  select * into v_primary
    from public.test_orders
   where id = p_primary_test_order_id
     and session_id = p_session_id
     and order_type = 'primary'
     and product_code = 'catalog'
     and verification_status = 'verified'
   for update;

  if not found then
    raise exception 'verified_primary_test_order_required';
  end if;

  select * into v_offer
    from public.test_upsell_offers
   where primary_test_order_id = p_primary_test_order_id
     and session_id = p_session_id
   for update;

  if not found then
    raise exception 'upsell_offer_not_found';
  end if;

  if v_offer.decision_status = 'accepted' then
    return query select v_offer.decision_status, v_offer.upsell_test_order_id;
    return;
  elsif v_offer.decision_status = 'declined' then
    return query select v_offer.decision_status, null::uuid;
    return;
  end if;

  if p_action = 'declined' then
    update public.test_upsell_offers
       set decision_status = 'declined', decided_at = now()
     where id = v_offer.id;
    return query select 'declined'::text, null::uuid;
    return;
  end if;

  insert into public.test_orders (
    session_id, contact_id, product_code, chariow_product_id,
    product_name, product_status, product_type, quoted_amount, currency,
    customer_first_name, customer_last_name, customer_email,
    mode, payment_status, verification_status, verified_at,
    order_type, parent_test_order_id
  ) values (
    v_primary.session_id, v_primary.contact_id, 'catalog', v_offer.product_id,
    v_offer.product_name, v_offer.product_status, v_offer.product_type,
    v_offer.quoted_amount, v_offer.currency,
    v_primary.customer_first_name, v_primary.customer_last_name, v_primary.customer_email,
    'simulation', 'not_paid', 'verified', now(),
    'upsell', v_primary.id
  )
  returning id into v_child_id;

  update public.test_upsell_offers
     set decision_status = 'accepted', upsell_test_order_id = v_child_id, decided_at = now()
   where id = v_offer.id;

  return query select 'accepted'::text, v_child_id;
end;
$$;

revoke all on function public.respond_to_test_upsell(uuid, uuid, text)
  from public, anon, authenticated;
grant execute on function public.respond_to_test_upsell(uuid, uuid, text)
  to service_role;

-- Real Chariow sales also keep their own order type and parent relation. This is
-- ready for the separate upsell checkout, while live checkout remains feature gated.
alter table public.orders
  drop constraint if exists orders_product_code_check;
alter table public.orders
  add constraint orders_product_code_check
  check (product_code in ('guide', 'charisme', 'catalog'));

alter table public.orders
  add column if not exists order_type text not null default 'primary',
  add column if not exists parent_order_id uuid references public.orders(id),
  add column if not exists custom_metadata jsonb not null default '{}'::jsonb;

alter table public.orders
  drop constraint if exists orders_order_type_check,
  drop constraint if exists orders_parent_order_check;
alter table public.orders
  add constraint orders_order_type_check check (order_type in ('primary', 'upsell')),
  add constraint orders_parent_order_check check (
    (order_type = 'primary' and parent_order_id is null)
    or (order_type = 'upsell' and parent_order_id is not null)
  );

create unique index if not exists idx_orders_one_upsell_per_primary
  on public.orders (parent_order_id)
  where order_type = 'upsell';

create table if not exists public.upsell_offers (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.contacts(id) on delete cascade,
  primary_order_id uuid not null unique references public.orders(id) on delete cascade,
  product_id text not null,
  product_name text not null,
  product_status text not null check (product_status = 'published'),
  product_type text,
  quoted_amount integer check (quoted_amount is null or quoted_amount >= 0),
  currency text not null default 'XOF',
  decision_status text not null default 'offered'
    check (decision_status in ('offered', 'checkout_started', 'accepted', 'declined', 'unavailable')),
  external_upsell_sale_id text unique,
  checkout_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.upsell_offers enable row level security;
revoke all on public.upsell_offers from anon, authenticated;
grant all on public.upsell_offers to service_role;

create index if not exists idx_upsell_offers_contact_created
  on public.upsell_offers (contact_id, created_at desc);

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
returns table (contact_id uuid, order_id uuid)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_contact_id uuid;
  v_order_id uuid;
  v_parent_order_id uuid;
  v_parent_external_order_id text;
  v_order_type text;
  v_metadata jsonb := coalesce(p_metadata, '{}'::jsonb);
begin
  v_order_type := coalesce(nullif(v_metadata->>'order_type', ''), 'primary');
  if v_order_type not in ('primary', 'upsell') then
    raise exception 'invalid_order_type';
  end if;

  insert into public.contacts (email_normalized, first_name)
  values (p_email_normalized, coalesce(nullif(trim(p_first_name), ''), 'Client Bloom'))
  on conflict (email_normalized) do update
    set first_name = case
      when coalesce(nullif(trim(excluded.first_name), ''), '') <> ''
        and public.contacts.first_name = 'Client Bloom'
      then excluded.first_name
      else public.contacts.first_name
    end,
    updated_at = now()
  returning id into v_contact_id;

  if v_order_type = 'upsell' then
    v_parent_external_order_id := nullif(v_metadata->>'parent_external_order_id', '');
    if v_parent_external_order_id is null then
      raise exception 'upsell_parent_reference_required';
    end if;
    select id into v_parent_order_id
      from public.orders
     where external_order_id = v_parent_external_order_id
       and contact_id = v_contact_id
       and order_type = 'primary'
       and status = 'paid'
     limit 1;
    if v_parent_order_id is null then
      raise exception 'paid_primary_order_required';
    end if;
  end if;

  insert into public.orders (
    contact_id, external_order_id, product_code, external_product_id,
    amount_minor, currency, status, raw_event_id, occurred_at, updated_at,
    order_type, parent_order_id, custom_metadata
  ) values (
    v_contact_id, p_external_order_id, p_product_code, p_external_product_id,
    coalesce(p_amount_minor, 0), coalesce(nullif(trim(p_currency), ''), 'XOF'),
    p_order_status, p_external_event_id, now(), now(),
    v_order_type, v_parent_order_id, v_metadata
  )
  on conflict (external_order_id) do update
    set status = case
          when public.orders.status = 'paid' and excluded.status in ('pending', 'failed')
          then public.orders.status
          else excluded.status
        end,
        amount_minor = coalesce(excluded.amount_minor, public.orders.amount_minor),
        currency = coalesce(excluded.currency, public.orders.currency),
        raw_event_id = coalesce(excluded.raw_event_id, public.orders.raw_event_id),
        order_type = excluded.order_type,
        parent_order_id = coalesce(public.orders.parent_order_id, excluded.parent_order_id),
        custom_metadata = coalesce(public.orders.custom_metadata, '{}'::jsonb) || excluded.custom_metadata,
        updated_at = now()
  returning id into v_order_id;

  if p_order_status = 'paid' and p_product_code in ('guide', 'charisme') then
    update public.contacts c
       set lifecycle_stage = case
         when p_product_code = 'charisme' then 'charisme_buyer'
         when c.lifecycle_stage = 'charisme_buyer' then 'charisme_buyer'
         else 'guide_buyer'
       end,
       updated_at = now()
     where c.id = v_contact_id;
  end if;

  insert into public.events (contact_id, event_type, source, external_event_id, metadata)
  values (v_contact_id, p_event_type, 'chariow', p_external_event_id,
    v_metadata || jsonb_build_object('order_type', v_order_type, 'parent_order_id', v_parent_order_id))
  on conflict (external_event_id) do nothing;

  if v_order_type = 'upsell' and p_order_status = 'paid' then
    update public.upsell_offers
       set decision_status = 'accepted', updated_at = now()
     where primary_order_id = v_parent_order_id
       and product_id = p_external_product_id
       and decision_status in ('offered', 'checkout_started');
  end if;

  return query select v_contact_id, v_order_id;
end;
$$;

revoke all on function public.record_chariow_order_event(
  text, text, text, text, text, integer, text, text, text, text, jsonb
) from public, anon, authenticated;
grant execute on function public.record_chariow_order_event(
  text, text, text, text, text, integer, text, text, text, text, jsonb
) to service_role;
