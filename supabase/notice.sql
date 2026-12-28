-- 在 Supabase 控制台 → SQL Editor → New query，把全部内容粘贴进去点 Run
-- 只需运行一次；重复运行不会丢数据
-- 管理员口令与留言板一致：neighbors2026

create table if not exists public.notice_state (
  id integer primary key default 1,
  notice text not null default '',
  works jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.notice_state add column if not exists portfolio jsonb not null default '[]'::jsonb;

alter table public.notice_state enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.notice_state to anon, authenticated;

drop policy if exists "read notice" on public.notice_state;
create policy "read notice" on public.notice_state for select to anon, authenticated using (true);

drop policy if exists "admin insert notice" on public.notice_state;
create policy "admin insert notice" on public.notice_state for insert to anon, authenticated
with check (
  coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-admin-code', '') = 'neighbors2026'
);

drop policy if exists "admin update notice" on public.notice_state;
create policy "admin update notice" on public.notice_state for update to anon, authenticated
using (
  coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-admin-code', '') = 'neighbors2026'
)
with check (
  coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-admin-code', '') = 'neighbors2026'
);
