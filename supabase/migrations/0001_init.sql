-- ============================================================
-- STANDARD AGENCY SCHEMA — run once per new client project
-- Supabase Dashboard -> SQL Editor -> paste & run
-- (or `supabase db push` if using the Supabase CLI)
-- ============================================================

-- ---------- services ----------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  icon text,                       -- optional icon name (e.g. lucide id)
  image_url text,                  -- public URL from the public-images bucket
  price_label text,                -- freeform, e.g. "From $99"
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- testimonials ----------
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  author_role text,
  quote text not null,
  rating smallint check (rating between 1 and 5),
  avatar_url text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- site_settings (key/value: phone, address, socials…) ----------
create table if not exists public.site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

-- ---------- contact_messages ----------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  message text not null,
  created_at timestamptz not null default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- Public content: anyone can read. Only authenticated users
-- (i.e. the client admin) can write.
-- Contact messages: anyone can insert, only admins can read.
-- ============================================================

alter table public.services enable row level security;
alter table public.testimonials enable row level security;
alter table public.site_settings enable row level security;
alter table public.contact_messages enable row level security;

-- services
create policy "services public read" on public.services
  for select using (true);
create policy "services admin write" on public.services
  for all to authenticated using (true) with check (true);

-- testimonials
create policy "testimonials public read" on public.testimonials
  for select using (true);
create policy "testimonials admin write" on public.testimonials
  for all to authenticated using (true) with check (true);

-- site_settings
create policy "settings public read" on public.site_settings
  for select using (true);
create policy "settings admin write" on public.site_settings
  for all to authenticated using (true) with check (true);

-- contact_messages
create policy "contact public insert" on public.contact_messages
  for insert with check (true);
create policy "contact admin read" on public.contact_messages
  for select to authenticated using (true);
create policy "contact admin delete" on public.contact_messages
  for delete to authenticated using (true);

-- ============================================================
-- STORAGE: public-images bucket
-- Public read; authenticated users can upload/update/delete.
-- ============================================================

insert into storage.buckets (id, name, public)
values ('public-images', 'public-images', true)
on conflict (id) do nothing;

create policy "images public read" on storage.objects
  for select using (bucket_id = 'public-images');
create policy "images admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'public-images');
create policy "images admin update" on storage.objects
  for update to authenticated using (bucket_id = 'public-images');
create policy "images admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'public-images');
