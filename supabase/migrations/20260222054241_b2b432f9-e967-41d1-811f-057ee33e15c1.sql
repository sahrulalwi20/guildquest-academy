
CREATE TABLE public.holidays (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL UNIQUE,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.holidays ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read holidays" ON public.holidays FOR SELECT USING (true);
CREATE POLICY "Allow public insert holidays" ON public.holidays FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete holidays" ON public.holidays FOR DELETE USING (true);

ALTER TABLE public.game_state ADD COLUMN IF NOT EXISTS timezone TEXT NOT NULL DEFAULT 'Asia/Jakarta';
