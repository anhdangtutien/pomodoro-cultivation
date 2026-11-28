-- ============================================================================
-- ĐẠO TÂM QUYẾT — SUPABASE POSTGRESQL SCHEMA
-- Chạy toàn bộ script này trong Supabase Dashboard -> SQL Editor
-- ============================================================================

create table if not exists public.player_saves (
  auth_subject text primary key,              -- Authentik OIDC 'sub' hoặc username key
  username text not null,
  faction text not null check (faction in ('NguThu', 'CoSu')),
  realm_name text not null default 'Luyện Khí Tầng 1',
  combat_power integer not null default 1000,
  elo_rating integer not null default 1000,
  win_count integer not null default 0,
  loss_count integer not null default 0,
  streak_days integer not null default 1,
  gacha_pity integer not null default 0,
  onboarding_step text not null default 'role',
  profile_json jsonb not null,                -- Toàn bộ dữ liệu Pet, Cổ, Túi đồ, Cốt truyện, Linh căn
  updated_at timestamptz not null default now()
);

-- Index tối ưu cho Bảng Phong Thần (xếp hạng theo Chiến Lực)
create index if not exists idx_player_saves_combat_power
  on public.player_saves (combat_power desc);

-- Cấp quyền truy cập bảng cho role anon & authenticated (bắt buộc với Supabase Publishable Key mới)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.player_saves to anon, authenticated;

-- Bật Row Level Security (RLS)
alter table public.player_saves enable row level security;

-- Policy cho phép đọc bảng xếp hạng & đồng bộ hồ sơ (Tùy chỉnh chặt hơn nếu tích hợp JWT Authentik vào Supabase)
create policy "Allow public read leaderboard and saves"
  on public.player_saves
  for select
  using (true);

create policy "Allow upsert player saves"
  on public.player_saves
  for insert
  with check (true);

create policy "Allow update player saves"
  on public.player_saves
  for update
  using (true)
  with check (true);

-- Bật Realtime cho bảng player_saves (Tùy chọn cho đồng bộ bảng xếp hạng live)
alter publication supabase_realtime add table public.player_saves;
