ALTER TABLE public.game_state ADD COLUMN IF NOT EXISTS daily_boss_hp integer NOT NULL DEFAULT 200;
ALTER TABLE public.game_state ADD COLUMN IF NOT EXISTS daily_boss_max_hp integer NOT NULL DEFAULT 200;
ALTER TABLE public.game_state ADD COLUMN IF NOT EXISTS accumulated_damage integer NOT NULL DEFAULT 0;
ALTER TABLE public.game_state ADD COLUMN IF NOT EXISTS last_daily_reset date NOT NULL DEFAULT CURRENT_DATE;
ALTER TABLE public.game_state ADD COLUMN IF NOT EXISTS last_weekly_reset date NOT NULL DEFAULT CURRENT_DATE;