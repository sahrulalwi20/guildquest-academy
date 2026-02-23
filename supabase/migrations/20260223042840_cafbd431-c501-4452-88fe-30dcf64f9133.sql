
ALTER TABLE public.game_state
  ADD COLUMN guild_hp integer NOT NULL DEFAULT 1000,
  ADD COLUMN weekly_damage_bank integer NOT NULL DEFAULT 0,
  ADD COLUMN weekly_shield_bank integer NOT NULL DEFAULT 0,
  ADD COLUMN weekly_boss_hp integer NOT NULL DEFAULT 1000,
  ADD COLUMN battle_daily_boss_hp integer NOT NULL DEFAULT 150,
  ADD COLUMN battle_log jsonb NOT NULL DEFAULT '[]'::jsonb;
