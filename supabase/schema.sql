-- Run in Supabase: SQL Editor > New query > paste > Run
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 120),
  brand text not null, category text not null, size text not null, colour text not null,
  price integer not null check (price > 0), original_price integer check (original_price > 0),
  grade text not null check (grade in ('A','B','C')), times_worn integer not null default 0 check (times_worn >= 0),
  fabric text, location text, defects text, image_urls text[] not null default '{}',
  status text not null default 'active' check (status in ('draft','active','sold','removed')),
  created_at timestamptz not null default now()
);
create index if not exists products_status_created on public.products (status, created_at desc);
create index if not exists products_seller on public.products (seller_id);
alter table public.products enable row level security;
create policy "anyone reads active listings" on public.products for select using (status = 'active' or seller_id = auth.uid());
create policy "sellers insert own" on public.products for insert to authenticated with check (seller_id = auth.uid());
create policy "sellers update own" on public.products for update to authenticated using (seller_id = auth.uid()) with check (seller_id = auth.uid());
create policy "sellers delete own" on public.products for delete to authenticated using (seller_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images','product-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy "public read product images" on storage.objects for select using (bucket_id = 'product-images');
create policy "sellers upload to own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "sellers delete own images" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text);
