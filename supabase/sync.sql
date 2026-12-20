-- FitSepet: cross-device sync (run once in Supabase → SQL Editor).
-- One row per account. data = { "<localStorage key>": { "v": "<json string>", "t": <ms timestamp> }, ... }
-- Row Level Security: each signed-in user can only read and write their own row.

create table if not exists public.fs_sync (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.fs_sync enable row level security;

drop policy if exists "fs_sync own row read"   on public.fs_sync;
drop policy if exists "fs_sync own row insert" on public.fs_sync;
drop policy if exists "fs_sync own row update" on public.fs_sync;
drop policy if exists "fs_sync own row delete" on public.fs_sync;
create policy "fs_sync own row read"   on public.fs_sync for select to authenticated using (user_id = auth.uid());
create policy "fs_sync own row insert" on public.fs_sync for insert to authenticated with check (user_id = auth.uid());
create policy "fs_sync own row update" on public.fs_sync for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "fs_sync own row delete" on public.fs_sync for delete to authenticated using (user_id = auth.uid());

-- Merge a patch into the caller's row: per key, the entry with the newer "t" wins.
-- Runs with the caller's rights (security invoker), so the policies above apply.
create or replace function public.fs_sync_merge(patch jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  cur jsonb;
  k   text;
  v   jsonb;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if jsonb_typeof(patch) <> 'object' then raise exception 'patch must be an object'; end if;
  if octet_length(patch::text) > 5000000 then raise exception 'patch too large'; end if;

  insert into fs_sync (user_id) values (uid) on conflict (user_id) do nothing;
  select data into cur from fs_sync where user_id = uid for update;

  for k, v in select * from jsonb_each(patch) loop
    if k like 'fs2\_%' and jsonb_typeof(v) = 'object' and jsonb_typeof(v->'t') = 'number'
       and (v ? 'v') and (cur->k is null or (cur->k->>'t')::numeric < (v->>'t')::numeric) then
      cur := jsonb_set(cur, array[k], jsonb_build_object('v', v->'v', 't', v->'t'));
    end if;
  end loop;

  if octet_length(cur::text) > 10000000 then raise exception 'account data too large'; end if;
  update fs_sync set data = cur, updated_at = now() where user_id = uid;
  return cur;
end;
$$;

revoke all on function public.fs_sync_merge(jsonb) from public, anon;
grant execute on function public.fs_sync_merge(jsonb) to authenticated;
grant select, insert, update, delete on public.fs_sync to authenticated;
