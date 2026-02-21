import { createContext, useContext, useState, useCallback, ReactNode } from "react";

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
}

const DEFAULT_STUDENTS: Student[] = [
  { id: 1, name: "Andi Pratama", avatar: "🧙", role: "DPS" },
  { id: 2, name: "Budi Santoso", avatar: "⚔️", role: "Tank" },
  { id: 3, name: "Citra Lestari", avatar: "🏹", role: "DPS" },
  { id: 4, name: "Dina Rahayu", avatar: "🛡️", role: "Tank" },
  { id: 5, name: "Eko Wahyudi", avatar: "🔮", role: "Support" },
  { id: 6, name: "Fitri Handayani", avatar: "🌟", role: "Support" },
  { id: 7, name: "Gilang Ramadhan", avatar: "🐉", role: "DPS" },
  { id: 8, name: "Hani Putri", avatar: "🌸", role: "Support" },
  { id: 9, name: "Irwan Setiawan", avatar: "🦁", role: "Tank" },
  { id: 10, name: "Joko Prasetyo", avatar: "🦊", role: "DPS" },
  { id: 11, name: "Kartika Sari", avatar: "🌺", role: "Support" },
  { id: 12, name: "Lukman Hakim", avatar: "🗡️", role: "DPS" },
  { id: 13, name: "Maya Anggraini", avatar: "🦋", role: "Support" },
  { id: 14, name: "Nanda Putra", avatar: "🏰", role: "Tank" },
  { id: 15, name: "Octa Wulandari", avatar: "⚡", role: "DPS" },
  { id: 16, name: "Putra Wijaya", avatar: "🔥", role: "DPS" },
  { id: 17, name: "Qori Amalia", avatar: "🌙", role: "Support" },
  { id: 18, name: "Reza Firmansyah", avatar: "🌊", role: "Tank" },
  { id: 19, name: "Sinta Dewi", avatar: "🦄", role: "Support" },
];

const AVATARS = ["🧙", "⚔️", "🏹", "🛡️", "🔮", "🌟", "🐉", "🌸", "🦁", "🦊", "🌺", "🗡️", "🦋", "🏰", "⚡", "🔥", "🌙", "🌊", "🦄", "🐺", "🦅", "🐲", "🌿", "💎", "🎭"];

export interface AttendanceResult {
  present: number[];
  absent: number[];
  timestamp: string;
}

export interface PiketResult {
  connections: { task: string; studentName: string }[];
  timestamp: string;
}

export interface QuestResult {
  answers: Record<string, string>;
  timestamp: string;
}

interface GameDataContextType {
  students: Student[];
  setStudents: (students: Student[]) => void;
  addStudent: (name: string, role?: RPGRole) => void;
  removeStudent: (id: number) => void;
  updateStudent: (id: number, updates: Partial<Pick<Student, "name" | "role">>) => void;

  attendanceResult: AttendanceResult | null;
  saveAttendance: (present: number[], absent: number[]) => void;

  piketResult: PiketResult | null;
  savePiket: (connections: { task: string; studentName: string }[]) => void;

  questResult: QuestResult | null;
  saveQuest: (answers: Record<string, string>) => void;
}

const GameDataContext = createContext<GameDataContextType | null>(null);

export function GameDataProvider({ children }: { children: ReactNode }) {
  const [students, setStudents] = useState<Student[]>(DEFAULT_STUDENTS);
  const [attendanceResult, setAttendanceResult] = useState<AttendanceResult | null>(null);
  const [piketResult, setPiketResult] = useState<PiketResult | null>(null);
  const [questResult, setQuestResult] = useState<QuestResult | null>(null);

  const addStudent = useCallback((name: string, role: RPGRole = "DPS") => {
    setStudents((prev) => {
      const maxId = prev.reduce((max, s) => Math.max(max, s.id), 0);
      const avatar = AVATARS[prev.length % AVATARS.length];
      return [...prev, { id: maxId + 1, name, avatar, role }];
    });
  }, []);

  const removeStudent = useCallback((id: number) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const updateStudent = useCallback((id: number, updates: Partial<Pick<Student, "name" | "role">>) => {
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  }, []);

  const saveAttendance = useCallback((present: number[], absent: number[]) => {
    setAttendanceResult({ present, absent, timestamp: new Date().toLocaleString("id-ID") });
  }, []);

  const savePiket = useCallback((connections: { task: string; studentName: string }[]) => {
    setPiketResult({ connections, timestamp: new Date().toLocaleString("id-ID") });
  }, []);

  const saveQuest = useCallback((answers: Record<string, string>) => {
    setQuestResult({ answers, timestamp: new Date().toLocaleString("id-ID") });
  }, []);

  return (
    <GameDataContext.Provider
      value={{
        students, setStudents, addStudent, removeStudent, updateStudent,
        attendanceResult, saveAttendance,
        piketResult, savePiket,
        questResult, saveQuest,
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
