-- Database setup for a self-hosted copy of Mizen.
-- Run this once in a new Supabase project (SQL Editor -> New query -> Run).
-- It creates the tables that the files in supabase/migrations change, so you
-- don't need to run those migrations on a new project.

-- Saved recipes. Shared links (/r/<slug>) are public, so anyone can read a
-- recipe. Only the owner can add, change, or remove it.
create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slug text not null unique,
  recipe jsonb not null,
  source_url text,
  is_favorite boolean not null default false,
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index recipes_user_id_created_at_idx on public.recipes (user_id, created_at desc);

alter table public.recipes enable row level security;
grant select on public.recipes to anon, authenticated;
grant insert, update, delete on public.recipes to authenticated;

create policy "Anyone can read recipes" on public.recipes
  for select to anon, authenticated using (true);
create policy "Insert own recipes" on public.recipes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own recipes" on public.recipes
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Delete own recipes" on public.recipes
  for delete to authenticated using ((select auth.uid()) = user_id);

-- The revision goes up by one every time a recipe's content changes. The MCP
-- server uses it to reject edits based on an out-of-date copy.
create function public.bump_recipe_revision()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.recipe is distinct from old.recipe then
    new.revision := old.revision + 1;
  else
    new.revision := old.revision;
  end if;
  return new;
end;
$$;

create trigger recipes_bump_revision
  before update on public.recipes
  for each row execute function public.bump_recipe_revision();

-- Checklist state is personal, including when viewing somebody else's shared recipe.
create table public.recipe_prep_completion (
  user_id uuid not null references auth.users(id) on delete cascade,
  recipe_key text not null check (recipe_key ~ '^[a-f0-9]{64}$'),
  note_key text not null check (length(note_key) between 1 and 1000),
  completed boolean not null default false,
  primary key (user_id, recipe_key, note_key)
);

alter table public.recipe_prep_completion enable row level security;
grant select, insert, update on public.recipe_prep_completion to authenticated;
revoke all on public.recipe_prep_completion from anon;

create policy "Read own prep completion" on public.recipe_prep_completion
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Insert own prep completion" on public.recipe_prep_completion
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own prep completion" on public.recipe_prep_completion
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Daily recipe import limits (optional). Only used when SUPABASE_SERVICE_ROLE_KEY
-- is set; otherwise each server keeps counts in memory.
create schema if not exists import_limit_private;
revoke all on schema import_limit_private from public, anon, authenticated;
grant usage on schema import_limit_private to service_role;

create table import_limit_private.recipe_import_usage (
  usage_key text not null check (usage_key ~ '^[a-f0-9]{64}$'),
  usage_day date not null,
  imports integer not null default 0 check (imports >= 0),
  primary key (usage_key, usage_day)
);
create index recipe_import_usage_day_idx on import_limit_private.recipe_import_usage (usage_day);
alter table import_limit_private.recipe_import_usage enable row level security;
revoke all on import_limit_private.recipe_import_usage from public, anon, authenticated;
grant select, insert, update, delete on import_limit_private.recipe_import_usage to service_role;

-- Returns 0 and counts the import when every key is under its limit. Otherwise
-- returns the 1-based position of the first key at its limit and counts nothing.
create function public.consume_recipe_import(p_keys text[], p_limits integer[])
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_day date := (now() at time zone 'utc')::date;
  v_count integer;
  i integer;
begin
  if p_keys is null or p_limits is null
     or coalesce(array_length(p_keys, 1), 0) = 0
     or array_length(p_keys, 1) <> coalesce(array_length(p_limits, 1), 0) then
    raise exception 'Invalid import limit' using errcode = '22023';
  end if;

  for i in 1 .. array_length(p_keys, 1) loop
    if p_keys[i] is null or p_keys[i] !~ '^[a-f0-9]{64}$'
       or p_limits[i] is null or p_limits[i] < 1 then
      raise exception 'Invalid import limit' using errcode = '22023';
    end if;

    insert into import_limit_private.recipe_import_usage (usage_key, usage_day)
    values (p_keys[i], v_day)
    on conflict (usage_key, usage_day) do nothing;

    -- Row locks serialize concurrent imports for the same key.
    select imports into v_count
    from import_limit_private.recipe_import_usage
    where usage_key = p_keys[i] and usage_day = v_day
    for update;

    if v_count >= p_limits[i] then
      return i;
    end if;
  end loop;

  update import_limit_private.recipe_import_usage
  set imports = imports + 1
  where usage_day = v_day and usage_key = any (p_keys);

  -- Old days are never read again; clear them out now and then.
  if random() < 0.01 then
    delete from import_limit_private.recipe_import_usage where usage_day < v_day - 1;
  end if;

  return 0;
end;
$$;

revoke all on function public.consume_recipe_import(text[], integer[]) from public, anon, authenticated;
grant execute on function public.consume_recipe_import(text[], integer[]) to service_role;
