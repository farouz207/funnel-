-- Simulated orders stay separate from real Chariow orders.
create table if not exists public.test_orders (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  contact_id uuid not null references public.contacts(id) on delete cascade,
  product_code text not null check (product_code in ('guide', 'charisme')),
  chariow_product_id text not null,
  product_name text not null,
  product_status text not null,
  product_type text,
  quoted_amount integer check (quoted_amount is null or quoted_amount >= 0),
  currency text not null default 'XOF',
  customer_first_name text not null,
  customer_last_name text,
  customer_email text not null,
  mode text not null default 'simulation' check (mode = 'simulation'),
  payment_status text not null default 'not_paid' check (payment_status = 'not_paid'),
  verification_status text not null default 'created'
    check (verification_status in ('created', 'verified', 'unavailable')),
  created_at timestamptz not null default now(),
  verified_at timestamptz
);

create index if not exists idx_test_orders_session_created
  on public.test_orders (session_id, created_at desc);

alter table public.test_orders enable row level security;
revoke all on public.test_orders from anon, authenticated;
grant all on public.test_orders to service_role;
