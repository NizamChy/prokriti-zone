-- Admin dashboard numbers, computed in the database so the page never loads every order.
-- Days are Dhaka calendar days. p_from / p_to are inclusive. Cancelled orders don't count
-- as sales; they are reported separately.

create index if not exists orders_created_at_idx on public.orders (created_at);

create or replace function public.dashboard_stats(p_from date, p_to date)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with bounds as (
    select
      (p_from::timestamp at time zone 'Asia/Dhaka') as t0,
      ((p_to + 1)::timestamp at time zone 'Asia/Dhaka') as t1,
      ((p_from - (p_to - p_from + 1))::timestamp at time zone 'Asia/Dhaka') as p0
  ),
  cur as (
    select o.* from public.orders o, bounds b where o.created_at >= b.t0 and o.created_at < b.t1
  ),
  prev as (
    select o.* from public.orders o, bounds b where o.created_at >= b.p0 and o.created_at < b.t0
  ),
  sold as (
    select * from cur where status <> 'cancelled'
  )
  select jsonb_build_object(
    'orders', (select count(*) from sold),
    'revenue', (select coalesce(sum(total), 0) from sold),
    'delivered_revenue', (select coalesce(sum(total), 0) from sold where status = 'delivered'),
    'items', (select coalesce(sum(i.qty), 0) from public.order_items i join sold s on s.id = i.order_id),
    'cancelled', (select count(*) from cur where status = 'cancelled'),
    'customers', (select count(distinct phone) from sold),
    'prev_orders', (select count(*) from prev where status <> 'cancelled'),
    'prev_revenue', (select coalesce(sum(total), 0) from prev where status <> 'cancelled'),
    'daily', (
      select coalesce(jsonb_agg(jsonb_build_object('day', d.day::date, 'orders', coalesce(x.orders, 0), 'revenue', coalesce(x.revenue, 0)) order by d.day), '[]')
      from generate_series(p_from, p_to, interval '1 day') as d(day)
      left join (
        select (created_at at time zone 'Asia/Dhaka')::date as day, count(*) as orders, sum(total) as revenue
        from sold group by 1
      ) x on x.day = d.day::date
    ),
    'top', (
      select coalesce(jsonb_agg(t order by t.revenue desc, t.qty desc), '[]')
      from (
        select i.product_slug as slug, max(i.product_name) as name, sum(i.qty) as qty, sum(i.line_total) as revenue
        from public.order_items i join sold s on s.id = i.order_id
        group by i.product_slug
        order by revenue desc, qty desc
        limit 8
      ) t
    ),
    'statuses', (
      select coalesce(jsonb_object_agg(status, n), '{}')
      from (select status, count(*) as n from cur group by status) s
    ),
    'zones', (
      select coalesce(jsonb_agg(z order by z.orders desc), '[]')
      from (select zone_name as name, count(*) as orders, sum(total) as revenue from sold group by zone_name) z
    ),
    'open', (
      select coalesce(jsonb_object_agg(status, n), '{}')
      from (select status, count(*) as n from public.orders where status in ('pending', 'confirmed', 'shipped') group by status) s
    )
  );
$$;

revoke execute on function public.dashboard_stats(date, date) from public, anon, authenticated;
grant execute on function public.dashboard_stats(date, date) to service_role;
