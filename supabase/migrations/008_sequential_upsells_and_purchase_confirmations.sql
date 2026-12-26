-- Store the four-step upsell chain without changing or deleting existing orders.
alter table public.orders add column if not exists upsell_position smallint;
alter table public.test_orders add column if not exists upsell_position smallint;

update public.orders set upsell_position = 1 where order_type = 'upsell' and upsell_position is null;
update public.test_orders set upsell_position = 1 where order_type = 'upsell' and upsell_position is null;

alter table public.orders drop constraint if exists orders_upsell_position_check;
alter table public.orders add constraint orders_upsell_position_check check (
  (order_type = 'primary' and upsell_position is null)
  or (order_type = 'upsell' and upsell_position is not null and upsell_position between 1 and 4)
);
alter table public.test_orders drop constraint if exists test_orders_upsell_position_check;
alter table public.test_orders add constraint test_orders_upsell_position_check check (
  (order_type = 'primary' and upsell_position is null)
  or (order_type = 'upsell' and upsell_position is not null and upsell_position between 1 and 4)
);

-- Retire the earlier three-item matrix and mirror the single four-item source
-- in lib/bloom/upsell-engine.ts for operational inspection.
delete from public.upsell_rules;
insert into public.upsell_rules (primary_product_id, upsell_product_id, priority) values
  ('prd_02fasuix', 'prd_eyp8iae0', 1), ('prd_02fasuix', 'prd_54p6et1s', 2), ('prd_02fasuix', 'prd_mjgnoduw', 3), ('prd_02fasuix', 'prd_blh5yjvs', 4),
  ('prd_54p6et1s', 'prd_xliy797i', 1), ('prd_54p6et1s', 'prd_vqzd2xnd', 2), ('prd_54p6et1s', 'prd_xbq4d048', 3), ('prd_54p6et1s', 'prd_eyp8iae0', 4),
  ('prd_k7csju40', 'prd_mjgnoduw', 1), ('prd_k7csju40', 'prd_eyp8iae0', 2), ('prd_k7csju40', 'prd_54p6et1s', 3), ('prd_k7csju40', 'prd_blh5yjvs', 4),
  ('prd_mjgnoduw', 'prd_em0o0etu', 1), ('prd_mjgnoduw', 'prd_k7csju40', 2), ('prd_mjgnoduw', 'prd_blh5yjvs', 3), ('prd_mjgnoduw', 'prd_gmy2xm4v', 4),
  ('prd_em0o0etu', 'prd_mjgnoduw', 1), ('prd_em0o0etu', 'prd_blh5yjvs', 2), ('prd_em0o0etu', 'prd_gmy2xm4v', 3), ('prd_em0o0etu', 'prd_kiiv88rp', 4),
  ('prd_eyp8iae0', 'prd_xbq4d048', 1), ('prd_eyp8iae0', 'prd_02fasuix', 2), ('prd_eyp8iae0', 'prd_54p6et1s', 3), ('prd_eyp8iae0', 'prd_gmy2xm4v', 4),
  ('prd_xbq4d048', 'prd_eyp8iae0', 1), ('prd_xbq4d048', 'prd_xliy797i', 2), ('prd_xbq4d048', 'prd_vqzd2xnd', 3), ('prd_xbq4d048', 'prd_02fasuix', 4),
  ('prd_gmy2xm4v', 'prd_eyp8iae0', 1), ('prd_gmy2xm4v', 'prd_em0o0etu', 2), ('prd_gmy2xm4v', 'prd_mjgnoduw', 3), ('prd_gmy2xm4v', 'prd_kiiv88rp', 4),
  ('prd_blh5yjvs', 'prd_mjgnoduw', 1), ('prd_blh5yjvs', 'prd_em0o0etu', 2), ('prd_blh5yjvs', 'prd_k7csju40', 3), ('prd_blh5yjvs', 'prd_kiiv88rp', 4),
  ('prd_kiiv88rp', 'prd_02fasuix', 1), ('prd_kiiv88rp', 'prd_gmy2xm4v', 2), ('prd_kiiv88rp', 'prd_blh5yjvs', 3), ('prd_kiiv88rp', 'prd_mjgnoduw', 4),
  ('prd_vqzd2xnd', 'prd_54p6et1s', 1), ('prd_vqzd2xnd', 'prd_xliy797i', 2), ('prd_vqzd2xnd', 'prd_xbq4d048', 3), ('prd_vqzd2xnd', 'prd_eyp8iae0', 4),
  ('prd_xliy797i', 'prd_vqzd2xnd', 1), ('prd_xliy797i', 'prd_xbq4d048', 2), ('prd_xliy797i', 'prd_54p6et1s', 3), ('prd_xliy797i', 'prd_eyp8iae0', 4)
on conflict (primary_product_id, upsell_product_id) do update
  set priority = excluded.priority, active = true, updated_at = now();

-- An offer belongs to the latest confirmed order in its chain. Several candidates
-- may be skipped as unavailable, so parent order alone is no longer unique.
alter table public.upsell_offers drop constraint if exists upsell_offers_primary_order_id_key;
alter table public.upsell_offers add column if not exists root_order_id uuid references public.orders(id) on delete cascade;
alter table public.upsell_offers add column if not exists sequence_position smallint;
alter table public.upsell_offers add column if not exists copy_version text not null default 'A';
update public.upsell_offers set root_order_id = primary_order_id where root_order_id is null;
update public.upsell_offers set sequence_position = 1 where sequence_position is null;
alter table public.upsell_offers alter column root_order_id set not null;
alter table public.upsell_offers alter column sequence_position set not null;
alter table public.upsell_offers drop constraint if exists upsell_offers_sequence_position_check;
alter table public.upsell_offers add constraint upsell_offers_sequence_position_check check (sequence_position between 1 and 4);
create unique index if not exists idx_upsell_offers_parent_position
  on public.upsell_offers (primary_order_id, sequence_position);
create unique index if not exists idx_upsell_offers_root_position
  on public.upsell_offers (root_order_id, sequence_position);

alter table public.test_upsell_offers drop constraint if exists test_upsell_offers_primary_test_order_id_key;
alter table public.test_upsell_offers add column if not exists root_test_order_id uuid references public.test_orders(id) on delete cascade;
alter table public.test_upsell_offers add column if not exists sequence_position smallint;
alter table public.test_upsell_offers add column if not exists copy_version text not null default 'A';
update public.test_upsell_offers set root_test_order_id = primary_test_order_id where root_test_order_id is null;
update public.test_upsell_offers set sequence_position = 1 where sequence_position is null;
alter table public.test_upsell_offers alter column root_test_order_id set not null;
alter table public.test_upsell_offers alter column sequence_position set not null;
alter table public.test_upsell_offers drop constraint if exists test_upsell_offers_sequence_position_check;
alter table public.test_upsell_offers add constraint test_upsell_offers_sequence_position_check check (sequence_position between 1 and 4);
alter table public.test_upsell_offers drop constraint if exists test_upsell_offers_decision_status_check;
alter table public.test_upsell_offers add constraint test_upsell_offers_decision_status_check
  check (decision_status in ('offered', 'accepted', 'declined', 'unavailable'));
create unique index if not exists idx_test_upsell_offers_parent_position
  on public.test_upsell_offers (primary_test_order_id, sequence_position);
create unique index if not exists idx_test_upsell_offers_root_position
  on public.test_upsell_offers (root_test_order_id, sequence_position);

drop index if exists public.idx_orders_one_upsell_per_primary;
create unique index if not exists idx_orders_one_active_upsell_per_parent
  on public.orders (parent_order_id)
  where order_type = 'upsell' and status in ('pending', 'paid');

create index if not exists idx_upsell_offers_root_status
  on public.upsell_offers (root_order_id, decision_status, sequence_position);
create index if not exists idx_test_upsell_offers_root_status
  on public.test_upsell_offers (root_test_order_id, decision_status, sequence_position);

-- A test acceptance creates another explicitly unpaid test order. The next
-- proposal can only be derived from that child order, so refusal ends the chain.
create or replace function public.respond_to_test_upsell_sequential(
  p_parent_test_order_id uuid,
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
  v_parent public.test_orders%rowtype;
  v_offer public.test_upsell_offers%rowtype;
  v_child_id uuid;
begin
  if p_action not in ('accepted', 'declined') then
    raise exception 'invalid_upsell_action';
  end if;

  select * into v_parent
    from public.test_orders
   where id = p_parent_test_order_id
     and session_id = p_session_id
     and product_code = 'catalog'
     and verification_status = 'verified'
   for update;
  if not found then
    raise exception 'verified_parent_test_order_required';
  end if;

  select * into v_offer
    from public.test_upsell_offers
   where primary_test_order_id = p_parent_test_order_id
     and root_test_order_id = (
       case when v_parent.order_type = 'primary' then v_parent.id
            else (select o.root_test_order_id from public.test_upsell_offers o
                   where o.primary_test_order_id = v_parent.parent_test_order_id
                     and o.decision_status = 'accepted'
                   order by o.sequence_position desc limit 1)
       end
     )
     and session_id = p_session_id
     and decision_status in ('offered', 'accepted', 'declined')
   order by sequence_position desc
   limit 1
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
    order_type, upsell_position, parent_test_order_id
  ) values (
    v_parent.session_id, v_parent.contact_id, 'catalog', v_offer.product_id,
    v_offer.product_name, v_offer.product_status, v_offer.product_type,
    v_offer.quoted_amount, v_offer.currency,
    v_parent.customer_first_name, v_parent.customer_last_name, v_parent.customer_email,
    'simulation', 'not_paid', 'verified', now(),
    'upsell', v_offer.sequence_position, v_parent.id
  )
  returning id into v_child_id;

  update public.test_upsell_offers
     set decision_status = 'accepted', upsell_test_order_id = v_child_id, decided_at = now()
   where id = v_offer.id;

  return query select 'accepted'::text, v_child_id;
end;
$$;

revoke all on function public.respond_to_test_upsell_sequential(uuid, uuid, text)
  from public, anon, authenticated;
grant execute on function public.respond_to_test_upsell_sequential(uuid, uuid, text)
  to service_role;

-- Keep paid order records linked to their immediate parent and sequence slot.
-- An upsell may follow a paid upsell, but never a pending or failed transaction.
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
  v_parent_position smallint;
  v_upsell_position smallint;
  v_parent_external_order_id text;
  v_order_type text;
  v_saved_status text;
  v_root_product_id text;
  v_copy_version text;
  v_metadata jsonb := coalesce(p_metadata, '{}'::jsonb);
begin
  v_order_type := coalesce(nullif(v_metadata->>'order_type', ''), 'primary');
  if v_order_type not in ('primary', 'upsell') then raise exception 'invalid_order_type'; end if;

  insert into public.contacts (email_normalized, first_name)
  values (p_email_normalized, coalesce(nullif(trim(p_first_name), ''), 'Client Bloom'))
  on conflict (email_normalized) do update
    set first_name = case
      when coalesce(nullif(trim(excluded.first_name), ''), '') <> ''
        and public.contacts.first_name = 'Client Bloom' then excluded.first_name
      else public.contacts.first_name
    end,
    updated_at = now()
  returning id into v_contact_id;

  if v_order_type = 'upsell' then
    v_parent_external_order_id := nullif(v_metadata->>'parent_external_order_id', '');
    begin
      v_upsell_position := nullif(v_metadata->>'upsell_position', '')::smallint;
    exception when invalid_text_representation or numeric_value_out_of_range then
      raise exception 'invalid_upsell_position';
    end;
    if v_parent_external_order_id is null or v_upsell_position is null or v_upsell_position not between 1 and 4 then
      raise exception 'upsell_parent_and_position_required';
    end if;
    select id, upsell_position into v_parent_order_id, v_parent_position
      from public.orders
     where external_order_id = v_parent_external_order_id
       and contact_id = v_contact_id
       and product_code = 'catalog'
       and order_type in ('primary', 'upsell')
       and status = 'paid'
     limit 1;
    if v_parent_order_id is null then raise exception 'paid_parent_order_required'; end if;
    if v_upsell_position <= coalesce(v_parent_position, 0) then raise exception 'upsell_position_must_advance'; end if;
  else
    v_upsell_position := null;
  end if;

  insert into public.orders (
    contact_id, external_order_id, product_code, external_product_id,
    amount_minor, currency, status, raw_event_id, occurred_at, updated_at,
    order_type, upsell_position, parent_order_id, custom_metadata
  ) values (
    v_contact_id, p_external_order_id, p_product_code, p_external_product_id,
    coalesce(p_amount_minor, 0), coalesce(nullif(trim(p_currency), ''), 'XOF'),
    p_order_status, p_external_event_id, now(), now(), v_order_type, v_upsell_position,
    v_parent_order_id, v_metadata
  )
  on conflict (external_order_id) do update
    set status = case
          when public.orders.status = 'paid' and excluded.status in ('pending', 'failed', 'cancelled')
          then public.orders.status else excluded.status end,
        amount_minor = coalesce(excluded.amount_minor, public.orders.amount_minor),
        currency = coalesce(excluded.currency, public.orders.currency),
        raw_event_id = coalesce(excluded.raw_event_id, public.orders.raw_event_id),
        order_type = excluded.order_type,
        upsell_position = coalesce(excluded.upsell_position, public.orders.upsell_position),
        parent_order_id = coalesce(public.orders.parent_order_id, excluded.parent_order_id),
        custom_metadata = coalesce(public.orders.custom_metadata, '{}'::jsonb) || excluded.custom_metadata,
        updated_at = now()
  returning id into v_order_id;

  select status into v_saved_status from public.orders where id = v_order_id;

  if p_order_status = 'paid' and p_product_code in ('guide', 'charisme') then
    update public.contacts c
       set lifecycle_stage = case
         when p_product_code = 'charisme' then 'charisme_buyer'
         when c.lifecycle_stage = 'charisme_buyer' then 'charisme_buyer'
         else 'guide_buyer' end,
           updated_at = now()
     where c.id = v_contact_id;
  end if;

  insert into public.events (contact_id, event_type, source, external_event_id, metadata)
  values (v_contact_id, p_event_type, 'chariow', p_external_event_id,
    v_metadata || jsonb_build_object('order_type', v_order_type, 'upsell_position', v_upsell_position, 'parent_order_id', v_parent_order_id))
  on conflict (external_event_id) do nothing;

  if v_order_type = 'upsell' and v_saved_status = 'paid' then
    update public.upsell_offers
       set decision_status = 'accepted', updated_at = now()
     where primary_order_id = v_parent_order_id
       and product_id = p_external_product_id
       and sequence_position = v_upsell_position
       and decision_status in ('offered', 'checkout_started');
  elsif v_order_type = 'upsell' and v_saved_status in ('failed', 'cancelled') then
    update public.upsell_offers
       set decision_status = 'offered', external_upsell_sale_id = null, checkout_url = null, updated_at = now()
     where primary_order_id = v_parent_order_id
       and product_id = p_external_product_id
       and sequence_position = v_upsell_position
       and decision_status = 'checkout_started';
  end if;

  if v_order_type = 'upsell' and v_saved_status = 'paid' then
    select o.external_product_id, coalesce(u.copy_version, 'A')
      into v_root_product_id, v_copy_version
      from public.orders o
      left join public.upsell_offers u
        on u.primary_order_id = v_parent_order_id
       and u.product_id = p_external_product_id
       and u.sequence_position = v_upsell_position
     where o.external_order_id = nullif(v_metadata->>'root_external_order_id', '')
       and o.contact_id = v_contact_id
       and o.order_type = 'primary'
       and o.status = 'paid'
     limit 1;
    if v_root_product_id is not null then
      insert into public.events (contact_id, event_type, source, external_event_id, metadata)
      values (
        v_contact_id,
        'upsell_purchase_confirmed',
        'chariow',
        'upsell_purchase_confirmed:' || p_external_order_id,
        jsonb_build_object(
          'mode', 'live',
          'root_product_id', v_root_product_id,
          'product_id', p_external_product_id,
          'parent_order_id', v_parent_order_id,
          'order_id', v_order_id,
          'sequence_position', v_upsell_position,
          'copy_version', coalesce(v_copy_version, 'A')
        )
      ) on conflict (external_event_id) do nothing;
    end if;
  end if;

  return query select v_contact_id, v_order_id;
end;
$$;

create or replace view public.upsell_conversion_metrics as
select
  metadata->>'root_product_id' as root_product_id,
  metadata->>'product_id' as product_id,
  (metadata->>'sequence_position')::smallint as sequence_position,
  coalesce(metadata->>'copy_version', 'A') as copy_version,
  count(*) filter (where event_type = 'upsell_page_view') as page_views,
  count(*) filter (where event_type = 'upsell_accept_click') as accept_clicks,
  count(*) filter (where event_type = 'upsell_decline_click') as decline_clicks,
  count(*) filter (where event_type = 'upsell_purchase_confirmed') as confirmed_purchases,
  round(
    100.0 * count(*) filter (where event_type = 'upsell_purchase_confirmed')
      / nullif(count(*) filter (where event_type = 'upsell_page_view'), 0),
    2
  ) as page_to_paid_percent
from public.events
where metadata->>'mode' = 'live'
  and event_type in ('upsell_page_view', 'upsell_accept_click', 'upsell_decline_click', 'upsell_purchase_confirmed')
group by 1, 2, 3, 4;
revoke all on public.upsell_conversion_metrics from public, anon, authenticated;
grant select on public.upsell_conversion_metrics to service_role;

revoke all on function public.record_chariow_order_event(text, text, text, text, text, integer, text, text, text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.record_chariow_order_event(text, text, text, text, text, integer, text, text, text, text, jsonb)
  to service_role;
