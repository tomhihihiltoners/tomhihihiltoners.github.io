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

-- Example records for a first deployment. Replace them with the exhibition's content.
insert into public.artworks
  (slug, title, artist_name, created_month, created_year, commentary, telegram_url, telegram_chat_id, published)
values
  ('posledniy-svet', 'Последний свет', 'Анна Волкова', 9, 2024,
   'Свет задержался на стене всего на несколько минут. Я хотела сохранить не комнату, а ощущение, что в ней кто-то только что был.',
   'https://t.me/', 'REPLACE_WITH_TELEGRAM_CHAT_ID', true),
  ('bereg-tishiny', 'Берег тишины', 'Михаил Сергеев', 6, 2023,
   'На севере тишина не пустая — она наполнена ветром, водой и расстоянием. Этот кадр стал для меня способом остаться там чуть дольше.',
   'https://t.me/', 'REPLACE_WITH_TELEGRAM_CHAT_ID', true),
  ('mezhdu-dnyami', 'Между днями', 'Елена Миронова', 2, 2025,
   'Серия о коротких промежутках времени, которые обычно не замечаешь. В них больше правды, чем в больших событиях.',
   'https://t.me/', 'REPLACE_WITH_TELEGRAM_CHAT_ID', true)
on conflict (slug) do nothing;

insert into public.artwork_images (artwork_id, image_url, alt_text, sort_order)
select artworks.id, seed.image_url, seed.alt_text, 0
from (values
  ('posledniy-svet', 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1800&q=85', 'Сумеречный пейзаж у воды'),
  ('bereg-tishiny', 'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1800&q=85', 'Тихий берег и туман'),
  ('mezhdu-dnyami', 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1800&q=85', 'Море в рассеянном свете')
) as seed(slug, image_url, alt_text)
join public.artworks on artworks.slug = seed.slug
where not exists (
  select 1 from public.artwork_images where artwork_images.artwork_id = artworks.id
);
