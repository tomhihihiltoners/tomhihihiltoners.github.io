create extension if not exists pgcrypto;

create table if not exists public.artworks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  artist_name text not null,
  created_month smallint not null check (created_month between 1 and 12),
  created_year smallint not null check (created_year between 1900 and 2100),
  commentary text not null default '',
  telegram_url text not null default '',
  telegram_chat_id text not null,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.artwork_images (
  id uuid primary key default gen_random_uuid(),
  artwork_id uuid not null references public.artworks(id) on delete cascade,
  image_url text not null,
  storage_path text,
  alt_text text not null default '',
  sort_order smallint not null default 0
);

create index if not exists artworks_published_created_idx
  on public.artworks (published, created_at desc);
create index if not exists artwork_images_artwork_order_idx
  on public.artwork_images (artwork_id, sort_order);

-- A published row is public, but its Telegram delivery destination is not.
revoke select on public.artworks from anon, authenticated;
revoke select (telegram_chat_id) on public.artworks from anon, authenticated;
grant select (
  id, slug, title, artist_name, created_month, created_year,
  commentary, telegram_url, published, created_at
) on public.artworks to anon, authenticated;
grant select (id, artwork_id, image_url, alt_text, sort_order)
  on public.artwork_images to anon, authenticated;

alter table public.artworks enable row level security;
alter table public.artwork_images enable row level security;

drop policy if exists "Published artworks are public" on public.artworks;
create policy "Published artworks are public"
  on public.artworks for select
  using (published = true);

drop policy if exists "Images of published artworks are public" on public.artwork_images;
create policy "Images of published artworks are public"
  on public.artwork_images for select
  using (
    exists (
      select 1 from public.artworks
      where artworks.id = artwork_images.artwork_id and artworks.published = true
    )
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'artwork-images',
  'artwork-images',
  true,
  15728640,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set public = true, file_size_limit = 15728640,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
