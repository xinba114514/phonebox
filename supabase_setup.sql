-- ============================================================
-- 空盒子 · 激活口令表
-- 用法：Supabase 项目 → 左侧 SQL Editor → 粘贴全文 → 点 Run
-- 作用：
--   1) 每个口令一行，code 是主键 → 同一个口令只能插入一次（天然一次性）
--   2) 允许匿名「查询」和「插入」，但禁止「修改」和「删除」
--   3) 谁用的、设备指纹、自己起的名字、时间，都会记录在表里，你在后台能看
-- ============================================================

create table if not exists public.licenses (
  code        text primary key,
  device      text not null,
  name        text,
  created_at  timestamptz not null default now()
);

alter table public.licenses enable row level security;

-- 允许匿名查询（前端要判断这个口令有没有被用）
drop policy if exists "lic_read" on public.licenses;
create policy "lic_read"
  on public.licenses
  for select
  to anon
  using (true);

-- 允许匿名插入（前端要“占用”这个口令）
drop policy if exists "lic_claim" on public.licenses;
create policy "lic_claim"
  on public.licenses
  for insert
  to anon
  with check (true);

-- 注意：没有给 anon 任何 update / delete 策略。
-- 所以拿到密钥的人也无法修改或删除已有记录，
-- 只能“新占一个没用过的口令”。

-- 查看谁用了什么（你自己在 SQL Editor 里跑）：
--   select * from public.licenses order by created_at desc;

-- 如果要作废某个口令（比如对方转发了），直接删掉那一行，
-- 之后该口令会变成“未使用”，你可以重新发新的口令。
--   delete from public.licenses where code = 'AJLXK9CHCM6P';
