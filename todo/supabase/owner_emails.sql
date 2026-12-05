-- Run once in Supabase SQL Editor
-- Grant studio-owner powers to info@bihtergames.com AND admin@ai

create or replace function public.is_studio_owner()
returns boolean
language sql
stable
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) in (
    'info@bihtergames.com',
    'admin@ai'
  )
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    case
      when lower(coalesce(new.email, '')) in (
        'info@bihtergames.com',
        'admin@ai'
      ) then 'admin'
      else 'member'
    end
  );
  return new;
end;
$$;

drop policy if exists "ideas_owner_only" on public.ideas;
create policy "ideas_owner_only"
  on public.ideas for all to authenticated
  using (public.is_studio_owner())
  with check (public.is_studio_owner());

drop policy if exists "finance_owner_only" on public.finance_entries;
create policy "finance_owner_only"
  on public.finance_entries for all to authenticated
  using (public.is_studio_owner())
  with check (public.is_studio_owner());

drop policy if exists "projects_delete_owner_only" on public.projects;
create policy "projects_delete_owner_only"
  on public.projects for delete to authenticated
  using (public.is_studio_owner());

create or replace function public.enforce_project_park_owner()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    if new.status in ('on-hold', 'cancelled')
       and not public.is_studio_owner()
    then
      raise exception 'Only studio owner can park or cancel projects';
    end if;
    return new;
  end if;

  if new.status is distinct from old.status
     and (
       new.status in ('on-hold', 'cancelled')
       or old.status in ('on-hold', 'cancelled')
     )
     and not public.is_studio_owner()
  then
    raise exception 'Only studio owner can park, cancel, or resume projects';
  end if;

  return new;
end;
$$;
