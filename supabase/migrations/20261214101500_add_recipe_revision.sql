-- Adds a revision counter to recipes. It goes up by one every time a recipe's
-- content changes, whether the change comes from the Mizen app or the MCP
-- server. The MCP server uses it to reject edits based on an out-of-date copy.

alter table public.recipes add column if not exists revision integer not null default 1;

create or replace function public.bump_recipe_revision()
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

drop trigger if exists recipes_bump_revision on public.recipes;
create trigger recipes_bump_revision
  before update on public.recipes
  for each row execute function public.bump_recipe_revision();
