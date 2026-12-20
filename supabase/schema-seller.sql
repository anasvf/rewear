-- Run AFTER schema.sql: Supabase > SQL Editor > New query > paste > Run
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 80),
  phone text check (phone ~ '^[6-9][0-9]{9}$'),
  address text, city text, state text, pincode text check (pincode ~ '^[0-9]{6}$'),
  avatar_url text, is_seller boolean not null default false,
  seller_terms_accepted_at timestamptz, created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "read own profile" on public.profiles for select to authenticated using (id = auth.uid());
create policy "insert own profile" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

alter table public.products add column if not exists video_url text;
alter table public.products add column if not exists seller_name text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
 ('avatars','avatars', true, 2097152, array['image/jpeg','image/png','image/webp']),
 ('product-videos','product-videos', true, 31457280, array['video/mp4','video/webm','video/quicktime'])
on conflict (id) do nothing;
create policy "public read avatars" on storage.objects for select using (bucket_id = 'avatars');
create policy "upload own avatar" on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "public read videos" on storage.objects for select using (bucket_id = 'product-videos');
create policy "upload own videos" on storage.objects for insert to authenticated with check (bucket_id = 'product-videos' and (storage.foldername(name))[1] = auth.uid()::text);
