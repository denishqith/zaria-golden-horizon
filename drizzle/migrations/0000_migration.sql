create type public.app_role as enum ('admin','user');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  balance numeric(14,2) not null default 0,
  created_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique(user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.user_roles where user_id=_user_id and role=_role)
$$;

create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create or replace function public.protect_balance() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.balance is distinct from old.balance and current_user = 'authenticated' then
    new.balance := old.balance;
  end if;
  return new;
end $$;
create trigger protect_balance before update on public.profiles for each row execute function public.protect_balance();

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.profiles(id,email,full_name,avatar_url)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'), new.raw_user_meta_data->>'avatar_url');
  insert into public.user_roles(user_id, role) values (new.id, 'user');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create table public.services (
  id uuid primary key default gen_random_uuid(),
  api_service_id integer unique not null,
  name text not null,
  category text not null default 'Other',
  original_rate numeric not null default 0,
  selling_rate numeric not null default 0,
  min_order integer not null default 1,
  max_order integer not null default 1000000,
  description text,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);
grant select on public.services to anon, authenticated;
grant all on public.services to service_role;
alter table public.services enable row level security;
create policy "public active services" on public.services for select to anon, authenticated using (is_active or public.has_role(auth.uid(),'admin'));

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  api_order_id text,
  service_id uuid references public.services(id) on delete set null,
  service_name text not null,
  target_link text not null,
  quantity integer not null,
  total_charge numeric(14,2) not null,
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);
grant select on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "own orders" on public.orders for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));

create table public.topups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(14,2) not null check (amount > 0),
  payment_method text not null check (payment_method in ('KBZPay','WavePay')),
  transaction_last_6_digits text not null check (transaction_last_6_digits ~ '^[0-9]{6}$'),
  screenshot_url text,
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);
grant select, insert on public.topups to authenticated;
grant all on public.topups to service_role;
alter table public.topups enable row level security;
create policy "own topups read" on public.topups for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "own topups insert" on public.topups for insert to authenticated with check (user_id = auth.uid() and status = 'Pending');

create or replace function public.adjust_balance(_user uuid, _delta numeric) returns numeric
language plpgsql security definer set search_path=public as $$
declare nb numeric;
begin
  update public.profiles set balance = balance + _delta where id=_user and balance + _delta >= 0 returning balance into nb;
  if nb is null then raise exception 'Insufficient balance'; end if;
  return nb;
end $$;
revoke execute on function public.adjust_balance(uuid,numeric) from public, anon, authenticated;
grant execute on function public.adjust_balance(uuid,numeric) to service_role;

create policy "upload own receipts" on storage.objects for insert to authenticated with check (bucket_id='receipts' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "read receipts" on storage.objects for select to authenticated using (bucket_id='receipts' and ((storage.foldername(name))[1] = auth.uid()::text or public.has_role(auth.uid(),'admin')));