-- 在 Supabase 控制台 → SQL Editor → New query，把全部内容粘贴进去点 Run
-- 只需运行一次；之前已经建过 messages 表也没关系，再运行一次不会丢数据
-- 管理员口令在文件底部，可以改成你自己的（不要有空格）

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 30),
  content text not null check (char_length(trim(content)) between 1 and 300),
  created_at timestamptz not null default now()
);

alter table public.messages add column if not exists visitor_id text not null default '';
alter table public.messages add column if not exists avatar text not null default '';

create table if not exists public.message_likes (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  visitor_id text not null,
  created_at timestamptz not null default now(),
  unique (message_id, visitor_id)
);

create table if not exists public.message_replies (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 30),
  content text not null check (char_length(trim(content)) between 1 and 200),
  visitor_id text not null default '',
  created_at timestamptz not null default now()
);

alter table public.messages enable row level security;
alter table public.message_likes enable row level security;
alter table public.message_replies enable row level security;

-- 允许网页通过 Data API 访问这三张表（具体能看/改哪些行由下面的 RLS 规则决定）
grant usage on schema public to anon, authenticated;
grant select, insert, delete on public.messages to anon, authenticated;
grant select, insert, delete on public.message_likes to anon, authenticated;
grant select, insert, delete on public.message_replies to anon, authenticated;

-- 读取：所有人可见
drop policy if exists "read messages" on public.messages;
create policy "read messages" on public.messages for select to anon, authenticated using (true);

drop policy if exists "read likes" on public.message_likes;
create policy "read likes" on public.message_likes for select to anon, authenticated using (true);

drop policy if exists "read replies" on public.message_replies;
create policy "read replies" on public.message_replies for select to anon, authenticated using (true);

-- 发布：所有人可留言、点赞、回复
drop policy if exists "insert messages" on public.messages;
create policy "insert messages" on public.messages for insert to anon, authenticated with check (true);

drop policy if exists "insert likes" on public.message_likes;
create policy "insert likes" on public.message_likes for insert to anon, authenticated with check (true);

drop policy if exists "insert replies" on public.message_replies;
create policy "insert replies" on public.message_replies for insert to anon, authenticated with check (true);

-- 删除：只能删自己发的，或输入正确的管理员口令
-- 想改管理员口令，把下面三处 'neighbors2026' 换成你自己的口令，再点一次 Run

drop policy if exists "delete messages" on public.messages;
create policy "delete messages" on public.messages for delete to anon, authenticated
using (
  (visitor_id <> '' and visitor_id = coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-visitor-id', ''))
  or coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-admin-code', '') = 'neighbors2026'
);

drop policy if exists "delete likes" on public.message_likes;
create policy "delete likes" on public.message_likes for delete to anon, authenticated
using (
  (visitor_id <> '' and visitor_id = coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-visitor-id', ''))
  or coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-admin-code', '') = 'neighbors2026'
);

drop policy if exists "delete replies" on public.message_replies;
create policy "delete replies" on public.message_replies for delete to anon, authenticated
using (
  (visitor_id <> '' and visitor_id = coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-visitor-id', ''))
  or coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-admin-code', '') = 'neighbors2026'
);
