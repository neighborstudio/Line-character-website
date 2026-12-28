-- 在 Supabase → SQL Editor → New query，粘贴这一行点 Run（只需一次）
-- 让留言板记住每个访客选的小人头像
alter table public.messages add column if not exists avatar text not null default '';
