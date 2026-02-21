
-- Students table
CREATE TABLE public.students (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  avatar TEXT NOT NULL DEFAULT '🧙',
  role TEXT NOT NULL DEFAULT 'DPS' CHECK (role IN ('Tank', 'Support', 'DPS')),
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Game state (singleton row for XP and activity results)
CREATE TABLE public.game_state (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  total_xp INT NOT NULL DEFAULT 320,
  completed_absensi BOOLEAN NOT NULL DEFAULT false,
  completed_piket BOOLEAN NOT NULL DEFAULT false,
  completed_quest BOOLEAN NOT NULL DEFAULT false,
  attendance_present INT[] DEFAULT '{}',
  attendance_absent INT[] DEFAULT '{}',
  attendance_timestamp TEXT,
  piket_connections JSONB DEFAULT '[]',
  piket_timestamp TEXT,
  quest_answers JSONB DEFAULT '{}',
  quest_timestamp TEXT,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Allow public access (no auth needed for classroom game)
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read students" ON public.students FOR SELECT USING (true);
CREATE POLICY "Allow public insert students" ON public.students FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update students" ON public.students FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow public delete students" ON public.students FOR DELETE USING (true);

CREATE POLICY "Allow public read game_state" ON public.game_state FOR SELECT USING (true);
CREATE POLICY "Allow public insert game_state" ON public.game_state FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update game_state" ON public.game_state FOR UPDATE USING (true) WITH CHECK (true);

-- Insert default game state
INSERT INTO public.game_state (id, total_xp) VALUES (1, 320);

-- Insert default students
INSERT INTO public.students (id, name, avatar, role, sort_order) VALUES
  (1, 'Andi Pratama', '🧙', 'DPS', 1),
  (2, 'Budi Santoso', '⚔️', 'Tank', 2),
  (3, 'Citra Lestari', '🏹', 'DPS', 3),
  (4, 'Dina Rahayu', '🛡️', 'Tank', 4),
  (5, 'Eko Wahyudi', '🔮', 'Support', 5),
  (6, 'Fitri Handayani', '🌟', 'Support', 6),
  (7, 'Gilang Ramadhan', '🐉', 'DPS', 7),
  (8, 'Hani Putri', '🌸', 'Support', 8),
  (9, 'Irwan Setiawan', '🦁', 'Tank', 9),
  (10, 'Joko Prasetyo', '🦊', 'DPS', 10),
  (11, 'Kartika Sari', '🌺', 'Support', 11),
  (12, 'Lukman Hakim', '🗡️', 'DPS', 12),
  (13, 'Maya Anggraini', '🦋', 'Support', 13),
  (14, 'Nanda Putra', '🏰', 'Tank', 14),
  (15, 'Octa Wulandari', '⚡', 'DPS', 15),
  (16, 'Putra Wijaya', '🔥', 'DPS', 16),
  (17, 'Qori Amalia', '🌙', 'Support', 17),
  (18, 'Reza Firmansyah', '🌊', 'Tank', 18),
  (19, 'Sinta Dewi', '🦄', 'Support', 19);

-- Reset sequence
SELECT setval('students_id_seq', 19);
