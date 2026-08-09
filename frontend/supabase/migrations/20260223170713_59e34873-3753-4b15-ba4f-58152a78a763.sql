ALTER TABLE public.game_state ADD COLUMN attendance_sick integer[] DEFAULT '{}'::integer[];
ALTER TABLE public.game_state ADD COLUMN attendance_alpha integer[] DEFAULT '{}'::integer[];