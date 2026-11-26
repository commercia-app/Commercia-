-- Commercia: première structure multi-entreprises.
-- À exécuter dans le SQL Editor de Supabase.
create extension if not exists pgcrypto;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  business_type text,
  currency text not null default 'XAF',
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner','manager','cashier')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  category text,
  purchase_price numeric(14,2) not null default 0 check (purchase_price >= 0),
  selling_price numeric(14,2) not null check (selling_price >= 0),
  stock_quantity numeric(14,2) not null default 0 check (stock_quantity >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  total_amount numeric(14,2) not null default 0 check (total_amount >= 0),
  payment_method text not null default 'cash',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid not null references public.products(id),
  quantity numeric(14,2) not null check (quantity > 0),
  unit_price numeric(14,2) not null check (unit_price >= 0),
  unit_cost numeric(14,2) not null default 0 check (unit_cost >= 0)
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  label text not null,
  amount numeric(14,2) not null check (amount > 0),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.customer_debts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  customer_id uuid not null references public.customers(id),
  description text,
  amount_due numeric(14,2) not null check (amount_due >= 0),
  amount_paid numeric(14,2) not null default 0 check (amount_paid >= 0),
  created_at timestamptz not null default now(),
  check (amount_paid <= amount_due)
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references public.organizations(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','business','premium')),
  status text not null default 'trial' check (status in ('trial','active','past_due','cancelled')),
  current_period_end timestamptz,
  provider_reference text,
  created_at timestamptz not null default now()
);

create or replace function public.is_org_member(org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = org_id and m.user_id = auth.uid()
  );
$$;

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.organization_members enable row level security;
alter table public.products enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.expenses enable row level security;
alter table public.customers enable row level security;
alter table public.customer_debts enable row level security;
alter table public.subscriptions enable row level security;

create policy "members read organizations" on public.organizations
for select to authenticated using (public.is_org_member(id));

create policy "users read own profile" on public.profiles
for select to authenticated using (id = auth.uid());
create policy "users update own profile" on public.profiles
for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "members read memberships" on public.organization_members
for select to authenticated using (user_id = auth.uid() or public.is_org_member(organization_id));

create policy "members manage products" on public.products
for all to authenticated using (public.is_org_member(organization_id))
with check (public.is_org_member(organization_id));

create policy "members manage sales" on public.sales
for all to authenticated using (public.is_org_member(organization_id))
with check (public.is_org_member(organization_id));

create policy "members read sale items through sale" on public.sale_items
for all to authenticated
using (exists (select 1 from public.sales s where s.id = sale_id and public.is_org_member(s.organization_id)))
with check (exists (select 1 from public.sales s where s.id = sale_id and public.is_org_member(s.organization_id)));

create policy "members manage expenses" on public.expenses
for all to authenticated using (public.is_org_member(organization_id))
with check (public.is_org_member(organization_id));

create policy "members manage customers" on public.customers
for all to authenticated using (public.is_org_member(organization_id))
with check (public.is_org_member(organization_id));

create policy "members manage debts" on public.customer_debts
for all to authenticated using (public.is_org_member(organization_id))
with check (public.is_org_member(organization_id));

create policy "members read subscriptions" on public.subscriptions
for select to authenticated using (public.is_org_member(organization_id));

-- Note: organization creation and membership assignment must be implemented
-- through a trusted server-side flow or a carefully secured database function.
-- Do not expose service-role credentials in client-side code.
