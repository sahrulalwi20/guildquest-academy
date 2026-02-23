CREATE TABLE public.score_history (
  id serial PRIMARY KEY,
  subject text NOT NULL DEFAULT '',
  scores jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.score_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read score_history" ON public.score_history FOR SELECT USING (true);
CREATE POLICY "Allow public insert score_history" ON public.score_history FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete score_history" ON public.score_history FOR DELETE USING (true);