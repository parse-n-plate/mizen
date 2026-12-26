-- Daily recipe import counts, used to keep model costs predictable when anyone
-- can use Mizen without an account. Keys are SHA-256 hashes of a browser token or
-- network address, so no raw identifiers are stored.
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
