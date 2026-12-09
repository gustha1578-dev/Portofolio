create extension if not exists pgcrypto;

create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null,
  media_type text not null check (media_type in ('photography', 'videography')),
  image_path text,
  video_url text,
  video_path text,
  captured_on date,
  year integer not null default extract(year from now())::integer,
  featured boolean not null default false,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint portfolio_media_source check (
    (media_type = 'photography' and image_path is not null and video_url is null and video_path is null)
    or (media_type = 'videography' and (video_url is not null or video_path is not null))
  )
);

alter table public.portfolio_items enable row level security;
revoke insert, update, delete on public.portfolio_items from anon;
grant select on public.portfolio_items to anon;
grant select, insert, update, delete on public.portfolio_items to authenticated;

drop policy if exists "Anyone can view published portfolio" on public.portfolio_items;
create policy "Anyone can view published portfolio"
  on public.portfolio_items for select
  using (published = true or (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can insert portfolio" on public.portfolio_items;
create policy "Admins can insert portfolio"
  on public.portfolio_items for insert to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update portfolio" on public.portfolio_items;
create policy "Admins can update portfolio"
  on public.portfolio_items for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can delete portfolio" on public.portfolio_items;
create policy "Admins can delete portfolio"
  on public.portfolio_items for delete to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create index if not exists portfolio_items_public_order
  on public.portfolio_items (published, sort_order, created_at desc);
create index if not exists portfolio_items_type_category
  on public.portfolio_items (media_type, category);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  false,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm', 'video/quicktime']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view portfolio media" on storage.objects;
create policy "Anyone can view portfolio media"
  on storage.objects for select
  using (
    bucket_id = 'portfolio-media'
    and (
      (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
      or exists (
        select 1
        from public.portfolio_items
        where (portfolio_items.image_path = storage.objects.name or portfolio_items.video_path = storage.objects.name)
          and portfolio_items.published = true
      )
    )
  );

drop policy if exists "Admins can upload portfolio media" on storage.objects;
create policy "Admins can upload portfolio media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'portfolio-media'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admins can update portfolio media" on storage.objects;
create policy "Admins can update portfolio media"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'portfolio-media'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    bucket_id = 'portfolio-media'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admins can delete portfolio media" on storage.objects;
create policy "Admins can delete portfolio media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'portfolio-media'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
