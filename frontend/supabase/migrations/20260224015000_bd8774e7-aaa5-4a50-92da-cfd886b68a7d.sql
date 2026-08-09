
-- 1. Enum & user_roles table
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own roles" ON public.user_roles
FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- 2. has_role function
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;

-- 3. Add user_id columns
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.game_state ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.score_history ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- 4. Auto-increment for multi-tenant game_state
CREATE SEQUENCE IF NOT EXISTS game_state_multi_seq START WITH 100;
SELECT setval('game_state_multi_seq', GREATEST(COALESCE((SELECT MAX(id) FROM public.game_state), 0) + 1, 100));
ALTER TABLE public.game_state ALTER COLUMN id SET DEFAULT nextval('game_state_multi_seq');

-- 5. RLS: students
DROP POLICY IF EXISTS "Allow public delete students" ON public.students;
DROP POLICY IF EXISTS "Allow public insert students" ON public.students;
DROP POLICY IF EXISTS "Allow public read students" ON public.students;
DROP POLICY IF EXISTS "Allow public update students" ON public.students;

CREATE POLICY "auth_select_students" ON public.students FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "auth_insert_students" ON public.students FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "auth_update_students" ON public.students FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "auth_delete_students" ON public.students FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- 6. RLS: game_state
DROP POLICY IF EXISTS "Allow public insert game_state" ON public.game_state;
DROP POLICY IF EXISTS "Allow public read game_state" ON public.game_state;
DROP POLICY IF EXISTS "Allow public update game_state" ON public.game_state;

CREATE POLICY "auth_select_game_state" ON public.game_state FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "auth_insert_game_state" ON public.game_state FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "auth_update_game_state" ON public.game_state FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "auth_delete_game_state" ON public.game_state FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- 7. RLS: score_history
DROP POLICY IF EXISTS "Allow public delete score_history" ON public.score_history;
DROP POLICY IF EXISTS "Allow public insert score_history" ON public.score_history;
DROP POLICY IF EXISTS "Allow public read score_history" ON public.score_history;

CREATE POLICY "auth_select_score_history" ON public.score_history FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "auth_insert_score_history" ON public.score_history FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "auth_delete_score_history" ON public.score_history FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- 8. Setup function (idempotent)
CREATE OR REPLACE FUNCTION public.setup_new_user()
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE _uid uuid := auth.uid();
BEGIN
  IF _uid IS NULL THEN RETURN json_build_object('error', 'not authenticated'); END IF;
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _uid) THEN
    RETURN json_build_object('status', 'already_setup');
  END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (_uid, 'user');
  INSERT INTO public.game_state (user_id) VALUES (_uid);
  RETURN json_build_object('status', 'ok');
END;
$$;

GRANT EXECUTE ON FUNCTION public.setup_new_user() TO authenticated;
