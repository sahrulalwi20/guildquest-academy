import { createContext, useContext, useState, useCallback, useEffect, useMemo, ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { createGuestStorage, createCloudStorage, type GameStorage } from "@/lib/gameStorage";
import { supabase } from "@/integrations/supabase/client";

export type RPGRole = "Tank" | "Support" | "DPS";

export const RPG_ROLES: { value: RPGRole; label: string; icon: string; color: string }[] = [
  { value: "Tank", label: "Tank", icon: "🛡️", color: "hsl(218 75% 52%)" },
  { value: "Support", label: "Support", icon: "💚", color: "hsl(148 60% 38%)" },
  { value: "DPS", label: "DPS", icon: "⚔️", color: "hsl(0 80% 55%)" },
];

export interface Student {
  id: number;
  name: string;
  avatar: string;
  role: RPGRole;
  gender: "L" | "P";
}

const AVATARS = ["🧙", "⚔️", "🏹", "🛡️", "🔮", "🌟", "🐉", "🌸", "🦁", "🦊", "🌺", "🗡️", "🦋", "🏰", "⚡", "🔥", "🌙", "🌊", "🦄", "🐺", "🦅", "🐲", "🌿", "💎", "🎭"];

export interface AttendanceResult {
  present: number[];
  absent: number[];
  sick: number[];
  alpha: number[];
  timestamp: string;
}

export interface PiketTask {
  id: string;
  label: string;
  color: string;
}

export interface PiketResult {
  connections: { task: string; studentName: string }[];
  timestamp: string;
}

export interface QuestResult {
  answers: Record<string, string>;
  timestamp: string;
}

export type StudentScores = Record<string, number>;
export type PiketSchedule = Record<string, number[]>;

export interface ScoreHistoryEntry {
  id: number;
  subject: string;
  scores: StudentScores;
  created_at: string;
}

interface GameDataContextType {
  students: Student[];
  setStudents: (students: Student[]) => void;
  addStudent: (name: string, role?: RPGRole, gender?: "L" | "P") => void;
  removeStudent: (id: number) => void;
  removeAllStudents: () => void;
  updateStudent: (id: number, updates: Partial<Pick<Student, "name" | "role" | "gender">>) => void;
  loading: boolean;
  attendanceResult: AttendanceResult | null;
  saveAttendance: (present: number[], absent: number[], sick: number[], alpha: number[]) => void;
  piketResult: PiketResult | null;
  savePiket: (connections: { task: string; studentName: string }[]) => void;
  questResult: QuestResult | null;
  saveQuest: (answers: Record<string, string>) => void;
  studentScores: StudentScores;
  saveStudentScores: (scores: StudentScores) => void;
  resetStudentScores: () => void;
  scoreSubject: string;
  saveScoreSubject: (subject: string) => void;
  scoreHistory: ScoreHistoryEntry[];
  addScoreHistory: (subject: string, scores: StudentScores) => Promise<void>;
  deleteScoreHistory: (id: number) => Promise<void>;
  loadScoreHistory: () => Promise<void>;
  piketTasks: PiketTask[];
  savePiketTasks: (tasks: PiketTask[]) => void;
  piketMemberIds: PiketSchedule;
  savePiketMemberIds: (schedule: PiketSchedule) => void;
  storage: GameStorage | null;
}

const GameDataContext = createContext<GameDataContextType | null>(null);

export function GameDataProvider({ children }: { children: ReactNode }) {
  const { authMode, userId, loading: authLoading } = useAuth();

  const [students, setStudentsState] = useState<Student[]>([]);
  const [attendanceResult, setAttendanceResult] = useState<AttendanceResult | null>(null);
  const [piketResult, setPiketResult] = useState<PiketResult | null>(null);
  const [questResult, setQuestResult] = useState<QuestResult | null>(null);
  const [studentScores, setStudentScores] = useState<StudentScores>({});
  const [scoreSubject, setScoreSubject] = useState("");
  const [piketTasks, setPiketTasks] = useState<PiketTask[]>([]);
  const [piketMemberIds, setPiketMemberIds] = useState<PiketSchedule>({});
  const [scoreHistory, setScoreHistory] = useState<ScoreHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const storage = useMemo<GameStorage | null>(() => {
    if (authMode === "guest") return createGuestStorage();
    if (userId) return createCloudStorage(userId);
    return null;
  }, [authMode, userId]);

  // ─── Load Data ─────────────────────────────────────────────────────
  useEffect(() => {
    if (authLoading || !storage) return;

    async function load() {
      try {
        const [studentsData, gs] = await Promise.all([
          storage!.loadStudents(),
          storage!.loadGameState(),
        ]);

        // Cloud: if no game_state row yet, setup and retry
        let gameState = gs;
        if (!gameState && authMode === "authenticated" && userId) {
          try { await supabase.rpc("setup_new_user"); } catch {}
          gameState = await storage!.loadGameState();
        }

        // Seed 10 dummy students for guest mode if empty
        if (authMode === "guest" && (!studentsData || studentsData.length === 0)) {
          const dummyNames = [
            { name: "Ahmad Fauzi", gender: "L", role: "DPS" },
            { name: "Siti Nurhaliza", gender: "P", role: "Support" },
            { name: "Budi Santoso", gender: "L", role: "Tank" },
            { name: "Dewi Lestari", gender: "P", role: "DPS" },
            { name: "Rizky Pratama", gender: "L", role: "DPS" },
            { name: "Ayu Wulandari", gender: "P", role: "Support" },
            { name: "Dimas Kurniawan", gender: "L", role: "Tank" },
            { name: "Putri Rahayu", gender: "P", role: "DPS" },
            { name: "Fajar Hidayat", gender: "L", role: "DPS" },
            { name: "Nadia Safitri", gender: "P", role: "Support" },
          ];
          const seeded: Student[] = [];
          for (let i = 0; i < dummyNames.length; i++) {
            const d = dummyNames[i];
            const avatar = AVATARS[i % AVATARS.length];
            const result = await storage!.insertStudent({ name: d.name, avatar, role: d.role, gender: d.gender, sort_order: i + 1 });
            if (result) {
              seeded.push({ id: result.id, name: result.name, avatar: result.avatar, role: result.role as RPGRole, gender: (result.gender || "L") as "L" | "P" });
            }
          }
          setStudentsState(seeded);
        } else if (studentsData) {
          setStudentsState(
            studentsData.map((s: any) => ({
              id: s.id,
              name: s.name,
              avatar: s.avatar,
              role: s.role as RPGRole,
              gender: (s.gender || "L") as "L" | "P",
            }))
          );
        }

        if (gameState) {
          const g = gameState as any;
          if (g.attendance_timestamp) {
            setAttendanceResult({
              present: g.attendance_present || [],
              absent: g.attendance_absent || [],
              sick: g.attendance_sick || [],
              alpha: g.attendance_alpha || [],
              timestamp: g.attendance_timestamp,
            });
          }
          if (g.piket_timestamp) {
            setPiketResult({ connections: g.piket_connections || [], timestamp: g.piket_timestamp });
          }
          if (g.quest_timestamp) {
            setQuestResult({ answers: g.quest_answers || {}, timestamp: g.quest_timestamp });
          }
          if (g.student_scores) setStudentScores(g.student_scores as StudentScores);
          if (g.score_subject) setScoreSubject(g.score_subject as string);
          if (g.piket_tasks) setPiketTasks(g.piket_tasks as PiketTask[]);
          if (g.piket_member_ids) setPiketMemberIds(g.piket_member_ids as PiketSchedule);
        }
      } catch (err) {
        console.error("GameDataProvider load error:", err);
      }
      setLoading(false);
    }

    setLoading(true);
    load();
  }, [authMode, userId, authLoading, storage]);

  // ─── Students CRUD ─────────────────────────────────────────────────
  const setStudents = useCallback((newStudents: Student[]) => {
    setStudentsState(newStudents);
  }, []);

  const addStudent = useCallback(
    async (name: string, role: RPGRole = "DPS", gender: "L" | "P" = "L") => {
      if (!storage) return;
      const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
      const maxOrder = students.length > 0 ? Math.max(...students.map((s) => s.id)) : 0;
      const data = await storage.insertStudent({ name, avatar, role, gender, sort_order: maxOrder + 1 });
      if (data) {
        setStudentsState((prev) => [
          ...prev,
          { id: data.id, name: data.name, avatar: data.avatar, role: data.role as RPGRole, gender: (data.gender || "L") as "L" | "P" },
        ]);
      }
    },
    [storage, students]
  );

  const removeStudent = useCallback(
    async (id: number) => {
      if (!storage) return;
      await storage.deleteStudent(id);
      setStudentsState((prev) => prev.filter((s) => s.id !== id));
    },
    [storage]
  );

  const removeAllStudents = useCallback(async () => {
    if (!storage) return;
    await storage.deleteAllStudents();
    setStudentsState([]);
  }, [storage]);

  const updateStudent = useCallback(
    async (id: number, updates: Partial<Pick<Student, "name" | "role" | "gender">>) => {
      if (!storage) return;
      await storage.updateStudent(id, updates);
      setStudentsState((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
    },
    [storage]
  );

  // ─── Game State Saves ──────────────────────────────────────────────
  const saveAttendance = useCallback(
    async (present: number[], absent: number[], sick: number[], alpha: number[]) => {
      if (!storage) return;
      const timestamp = new Date().toLocaleString("id-ID");
      await storage.updateGameState({
        attendance_present: present,
        attendance_absent: absent,
        attendance_sick: sick,
        attendance_alpha: alpha,
        attendance_timestamp: timestamp,
        completed_absensi: true,
      });
      setAttendanceResult({ present, absent, sick, alpha, timestamp });
    },
    [storage]
  );

  const savePiket = useCallback(
    async (connections: { task: string; studentName: string }[]) => {
      if (!storage) return;
      const timestamp = new Date().toLocaleString("id-ID");
      await storage.updateGameState({
        piket_connections: connections,
        piket_timestamp: timestamp,
        completed_piket: true,
      });
      setPiketResult({ connections, timestamp });
    },
    [storage]
  );

  const saveQuest = useCallback(
    async (answers: Record<string, string>) => {
      if (!storage) return;
      const timestamp = new Date().toLocaleString("id-ID");
      await storage.updateGameState({
        quest_answers: answers,
        quest_timestamp: timestamp,
        completed_quest: true,
      });
      setQuestResult({ answers, timestamp });
    },
    [storage]
  );

  const saveStudentScores = useCallback(
    async (scores: StudentScores) => {
      setStudentScores(scores);
      if (storage) await storage.updateGameState({ student_scores: scores });
    },
    [storage]
  );

  const resetStudentScores = useCallback(async () => {
    setStudentScores({});
    if (storage) await storage.updateGameState({ student_scores: {} });
  }, [storage]);

  const saveScoreSubject = useCallback(
    async (subject: string) => {
      setScoreSubject(subject);
      if (storage) await storage.updateGameState({ score_subject: subject });
    },
    [storage]
  );

  const savePiketTasks = useCallback(
    async (tasks: PiketTask[]) => {
      setPiketTasks(tasks);
      if (storage) await storage.updateGameState({ piket_tasks: tasks });
    },
    [storage]
  );

  const savePiketMemberIds = useCallback(
    async (schedule: PiketSchedule) => {
      setPiketMemberIds(schedule);
      if (storage) await storage.updateGameState({ piket_member_ids: schedule });
    },
    [storage]
  );

  // ─── Score History ─────────────────────────────────────────────────
  const loadScoreHistory = useCallback(async () => {
    if (!storage) return;
    const data = await storage.loadScoreHistory();
    setScoreHistory(
      data.map((d: any) => ({
        id: d.id,
        subject: d.subject,
        scores: d.scores as StudentScores,
        created_at: d.created_at,
      }))
    );
  }, [storage]);

  const addScoreHistory = useCallback(
    async (subject: string, scores: StudentScores) => {
      if (!storage) return;
      const data = await storage.insertScoreHistory({ subject, scores: scores as any });
      if (data) {
        setScoreHistory((prev) => [
          { id: data.id, subject: data.subject, scores: data.scores as StudentScores, created_at: data.created_at },
          ...prev,
        ]);
      }
    },
    [storage]
  );

  const deleteScoreHistory = useCallback(
    async (id: number) => {
      if (!storage) return;
      await storage.deleteScoreHistory(id);
      setScoreHistory((prev) => prev.filter((h) => h.id !== id));
    },
    [storage]
  );

  useEffect(() => {
    if (!authLoading && storage) loadScoreHistory();
  }, [authLoading, storage, loadScoreHistory]);

  return (
    <GameDataContext.Provider
      value={{
        students, setStudents, addStudent, removeStudent, removeAllStudents, updateStudent, loading,
        attendanceResult, saveAttendance,
        piketResult, savePiket,
        questResult, saveQuest,
        studentScores, saveStudentScores, resetStudentScores,
        scoreSubject, saveScoreSubject,
        scoreHistory, addScoreHistory, deleteScoreHistory, loadScoreHistory,
        piketTasks, savePiketTasks,
        piketMemberIds, savePiketMemberIds,
        storage,
      }}
    >
      {children}
    </GameDataContext.Provider>
  );
}

export function useGameData() {
  const ctx = useContext(GameDataContext);
  if (!ctx) throw new Error("useGameData must be used within GameDataProvider");
  return ctx;
}
