import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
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

export type StudentScores = Record<string, number>; // studentId -> score
export type PiketSchedule = Record<string, number[]>; // dayKey -> studentIds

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
}

const GameDataContext = createContext<GameDataContextType | null>(null);

export function GameDataProvider({ children }: { children: ReactNode }) {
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

  // Load initial data from DB
  useEffect(() => {
    async function load() {
      try {
        const [studentsRes, stateRes] = await Promise.all([
          supabase.from("students").select("*").order("sort_order"),
          supabase.from("game_state").select("*").eq("id", 1).maybeSingle(),
        ]);

        if (studentsRes.data) {
          setStudentsState(studentsRes.data.map((s: any) => ({
            id: s.id, name: s.name, avatar: s.avatar, role: s.role as RPGRole, gender: (s.gender || "L") as "L" | "P",
          })));
        }

        if (stateRes.data) {
          const gs = stateRes.data as any;
          if (gs.attendance_timestamp) {
            setAttendanceResult({
              present: gs.attendance_present || [],
              absent: gs.attendance_absent || [],
              sick: gs.attendance_sick || [],
              alpha: gs.attendance_alpha || [],
              timestamp: gs.attendance_timestamp,
            });
          }
          if (gs.piket_timestamp) {
            setPiketResult({
              connections: gs.piket_connections || [],
              timestamp: gs.piket_timestamp,
            });
          }
          if (gs.quest_timestamp) {
            setQuestResult({
              answers: gs.quest_answers || {},
              timestamp: gs.quest_timestamp,
            });
          }
          if (gs.student_scores) {
            setStudentScores(gs.student_scores as StudentScores);
          }
          if (gs.score_subject) {
            setScoreSubject(gs.score_subject as string);
          }
          if (gs.piket_tasks) {
            setPiketTasks(gs.piket_tasks as PiketTask[]);
          }
          if (gs.piket_member_ids) {
            setPiketMemberIds(gs.piket_member_ids as PiketSchedule);
          }
        }
      } catch (err) {
        console.error("GameDataProvider load error:", err);
      }
      setLoading(false);
    }
    load();
  }, []);

  const setStudents = useCallback((newStudents: Student[]) => {
    setStudentsState(newStudents);
  }, []);

  const addStudent = useCallback(async (name: string, role: RPGRole = "DPS", gender: "L" | "P" = "L") => {
    const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
    const maxOrder = students.length > 0 ? Math.max(...students.map(s => s.id)) : 0;
    const { data } = await supabase.from("students").insert({
      name, avatar, role, gender, sort_order: maxOrder + 1,
    }).select().single();
    if (data) {
      setStudentsState((prev) => [...prev, { id: data.id, name: data.name, avatar: data.avatar, role: data.role as RPGRole, gender: (data.gender || "L") as "L" | "P" }]);
    }
  }, []);

  const removeStudent = useCallback(async (id: number) => {
    await supabase.from("students").delete().eq("id", id);
    setStudentsState((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const updateStudent = useCallback(async (id: number, updates: Partial<Pick<Student, "name" | "role" | "gender">>) => {
    await supabase.from("students").update(updates).eq("id", id);
    setStudentsState((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  }, []);

  const saveAttendance = useCallback(async (present: number[], absent: number[], sick: number[], alpha: number[]) => {
    const timestamp = new Date().toLocaleString("id-ID");
    await supabase.from("game_state").update({
      attendance_present: present,
      attendance_absent: absent,
      attendance_sick: sick,
      attendance_alpha: alpha,
      attendance_timestamp: timestamp,
      completed_absensi: true,
      updated_at: new Date().toISOString(),
    }).eq("id", 1);
    setAttendanceResult({ present, absent, sick, alpha, timestamp });
  }, []);

  const savePiket = useCallback(async (connections: { task: string; studentName: string }[]) => {
    const timestamp = new Date().toLocaleString("id-ID");
    await supabase.from("game_state").update({
      piket_connections: connections,
      piket_timestamp: timestamp,
      completed_piket: true,
      updated_at: new Date().toISOString(),
    }).eq("id", 1);
    setPiketResult({ connections, timestamp });
  }, []);

  const saveQuest = useCallback(async (answers: Record<string, string>) => {
    const timestamp = new Date().toLocaleString("id-ID");
    await supabase.from("game_state").update({
      quest_answers: answers,
      quest_timestamp: timestamp,
      completed_quest: true,
      updated_at: new Date().toISOString(),
    }).eq("id", 1);
    setQuestResult({ answers, timestamp });
  }, []);

  const saveStudentScores = useCallback(async (scores: StudentScores) => {
    setStudentScores(scores);
    await supabase.from("game_state").update({
      student_scores: scores,
      updated_at: new Date().toISOString(),
    }).eq("id", 1);
  }, []);

  const resetStudentScores = useCallback(async () => {
    setStudentScores({});
    await supabase.from("game_state").update({
      student_scores: {},
      updated_at: new Date().toISOString(),
    }).eq("id", 1);
  }, []);

  const saveScoreSubject = useCallback(async (subject: string) => {
    setScoreSubject(subject);
    await supabase.from("game_state").update({
      score_subject: subject,
      updated_at: new Date().toISOString(),
    }).eq("id", 1);
  }, []);

  const savePiketTasks = useCallback(async (tasks: PiketTask[]) => {
    setPiketTasks(tasks);
    await supabase.from("game_state").update({
      piket_tasks: tasks as any,
      updated_at: new Date().toISOString(),
    }).eq("id", 1);
  }, []);

  const savePiketMemberIds = useCallback(async (schedule: PiketSchedule) => {
    setPiketMemberIds(schedule);
    await supabase.from("game_state").update({
      piket_member_ids: schedule as any,
      updated_at: new Date().toISOString(),
    }).eq("id", 1);
  }, []);

  const loadScoreHistory = useCallback(async () => {
    const { data } = await supabase.from("score_history").select("*").order("created_at", { ascending: false });
    if (data) setScoreHistory(data.map((d: any) => ({ id: d.id, subject: d.subject, scores: d.scores as StudentScores, created_at: d.created_at })));
  }, []);

  const addScoreHistory = useCallback(async (subject: string, scores: StudentScores) => {
    const { data } = await supabase.from("score_history").insert({ subject, scores: scores as any }).select().single();
    if (data) setScoreHistory((prev) => [{ id: data.id, subject: data.subject, scores: data.scores as StudentScores, created_at: data.created_at }, ...prev]);
  }, []);

  const deleteScoreHistory = useCallback(async (id: number) => {
    await supabase.from("score_history").delete().eq("id", id);
    setScoreHistory((prev) => prev.filter((h) => h.id !== id));
  }, []);

  // Load score history on mount
  useEffect(() => { loadScoreHistory(); }, [loadScoreHistory]);

  return (
    <GameDataContext.Provider
      value={{
        students, setStudents, addStudent, removeStudent, updateStudent, loading,
        attendanceResult, saveAttendance,
        piketResult, savePiket,
        questResult, saveQuest,
        studentScores, saveStudentScores, resetStudentScores,
        scoreSubject, saveScoreSubject,
        scoreHistory, addScoreHistory, deleteScoreHistory, loadScoreHistory,
        piketTasks, savePiketTasks,
        piketMemberIds, savePiketMemberIds,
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
