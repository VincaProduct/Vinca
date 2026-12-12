-- Expert Panel: clean article addresses from the SEO title, and edits to
-- published articles that wait for review. Safe to run more than once.

-- ── 1. Addresses ─────────────────────────────────────────────────────────────
-- Drafts saved without an address get a temporary "draft-xxxxxxxx" one. When
-- such an article is published, it gets a clean address from its SEO title
-- (or its title if there's no SEO title), made unique with -2, -3… if taken.
-- Replaces last round's rule, which looked for any 4-character ending and
-- could have changed a real address like "...-2026".
create or replace function public.clean_panel_slug_on_publish()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base text;
  candidate text;
  n integer := 1;
begin
  if new.status = 'published'
     and (tg_op = 'INSERT' or old.status is distinct from 'published')
     and (new.slug is null or new.slug = '' or new.slug like 'draft-%') then
    base := public.clean_article_slug(coalesce(nullif(trim(new.meta_title), ''), new.title));
    if char_length(base) < 3 then
      base := 'article';
    end if;
    candidate := base;
    while exists (select 1 from public.blog_posts p where p.slug = candidate and p.id <> new.id)
       or exists (select 1 from public.blog_slug_redirects r where r.old_slug = candidate and r.post_id <> new.id) loop
      n := n + 1;
      candidate := base || '-' || n;
    end loop;
    new.slug := candidate;
  end if;
  return new;
end;
$$;

drop trigger if exists blog_posts_clean_panel_slug on public.blog_posts;
create trigger blog_posts_clean_panel_slug
  before insert or update of status on public.blog_posts
  for each row
  execute function public.clean_panel_slug_on_publish();

-- ── 2. Changes to published articles, waiting for review ─────────────────────
create table if not exists public.blog_post_revisions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.blog_posts (id) on delete cascade,
  submitted_by uuid not null references auth.users (id) on delete cascade,
  fields jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'applied', 'discarded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- At most one set of waiting changes per article (sending again replaces it)
create unique index if not exists blog_post_revisions_one_pending
  on public.blog_post_revisions (post_id) where status = 'pending';

alter table public.blog_post_revisions enable row level security;

drop policy if exists "Writers read own revisions" on public.blog_post_revisions;
create policy "Writers read own revisions" on public.blog_post_revisions for select to authenticated
  using (submitted_by = auth.uid());

drop policy if exists "Super admins read revisions" on public.blog_post_revisions;
create policy "Super admins read revisions" on public.blog_post_revisions for select to authenticated
  using (public.has_role(auth.uid(), 'super_admin'::app_role));

drop policy if exists "Super admins update revisions" on public.blog_post_revisions;
create policy "Super admins update revisions" on public.blog_post_revisions for update to authenticated
  using (public.has_role(auth.uid(), 'super_admin'::app_role))
  with check (public.has_role(auth.uid(), 'super_admin'::app_role));

-- A writer sends changes to their own published article. The live article is
-- not touched: an admin loads the changes in the Blog CMS and publishes them.
create or replace function public.submit_blog_post_revision(_post_id uuid, _fields jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  rev_id uuid;
begin
  if not public.is_panel_member(auth.uid()) then
    raise exception 'Only Expert Panel members can send changes';
  end if;
  if not exists (
    select 1 from public.blog_posts p
    where p.id = _post_id and p.submitted_by = auth.uid() and p.status = 'published'
  ) then
    raise exception 'You can only send changes to your own published articles';
  end if;
  if _fields is null or jsonb_typeof(_fields) <> 'object' or octet_length(_fields::text) > 600000 then
    raise exception 'The changes are missing or too large';
  end if;

  insert into public.blog_post_revisions (post_id, submitted_by, fields)
  values (_post_id, auth.uid(), _fields)
  on conflict (post_id) where status = 'pending'
  do update set fields = excluded.fields, submitted_by = excluded.submitted_by, updated_at = now()
  returning id into rev_id;
  return rev_id;
end;
$$;

revoke all on function public.submit_blog_post_revision(uuid, jsonb) from public, anon;
grant execute on function public.submit_blog_post_revision(uuid, jsonb) to authenticated;
