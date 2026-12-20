-- Run ONCE after schema.sql and schema-seller.sql (SQL Editor > New query > paste > Run)
create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admins enable row level security;
create policy "admin reads self" on public.admins for select to authenticated using (user_id = auth.uid());
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- Listing review: new listings start as 'pending'; only admins can set 'active' or 'rejected'
alter table public.products drop constraint if exists products_status_check;
alter table public.products add constraint products_status_check check (status in ('draft','pending','active','rejected','sold','removed'));
alter table public.products alter column status set default 'pending';
alter table public.products add column if not exists review_note text;
drop policy if exists "sellers insert own" on public.products;
create policy "sellers insert own" on public.products for insert to authenticated with check (seller_id = auth.uid() and status in ('draft','pending'));
drop policy if exists "sellers update own" on public.products;
create policy "sellers update own" on public.products for update to authenticated using (seller_id = auth.uid()) with check (seller_id = auth.uid() and status in ('draft','pending','sold','removed'));
create policy "admin reads all products" on public.products for select to authenticated using (public.is_admin());
create policy "admin updates products" on public.products for update to authenticated using (public.is_admin()) with check (public.is_admin());

create table if not exists public.admin_actions (
  id uuid primary key default gen_random_uuid(), admin_id uuid not null references auth.users(id),
  action text not null, target_type text not null, target_id text not null, note text, created_at timestamptz not null default now());
alter table public.admin_actions enable row level security;
create policy "admin logs" on public.admin_actions for insert to authenticated with check (public.is_admin() and admin_id = auth.uid());
create policy "admin reads log" on public.admin_actions for select to authenticated using (public.is_admin());

-- Issue reports and returns
create table if not exists public.return_requests (
  id uuid primary key default gen_random_uuid(),
  order_ref text not null, product_id text, product_title text not null, order_total integer,
  buyer_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (reason in ('wrong_product','undisclosed_damage','major_stains','wrong_size_info','material_differs','quality_mismatch')),
  description text not null check (char_length(description) >= 20),
  evidence_paths text[] not null default '{}', late boolean not null default false,
  status text not null default 'submitted' check (status in ('submitted','approved','rejected','received','refunded')),
  admin_note text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (buyer_id, order_ref));
alter table public.return_requests enable row level security;
create policy "buyer reads own reports" on public.return_requests for select to authenticated using (buyer_id = auth.uid());
create policy "buyer files report" on public.return_requests for insert to authenticated with check (buyer_id = auth.uid() and status = 'submitted' and admin_note is null);
create policy "admin reads reports" on public.return_requests for select to authenticated using (public.is_admin());
create policy "admin updates reports" on public.return_requests for update to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('complaint-evidence','complaint-evidence', false, 31457280, array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime'])
on conflict (id) do nothing;
create policy "buyer uploads evidence" on storage.objects for insert to authenticated with check (bucket_id = 'complaint-evidence' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "read own or admin evidence" on storage.objects for select to authenticated using (bucket_id = 'complaint-evidence' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- Make yourself admin (replace the email, run once):
-- insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
