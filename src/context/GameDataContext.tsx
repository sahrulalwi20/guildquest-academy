import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export interface Student {
  id: number;
  name: string;
  avatar: string;
}

const DEFAULT_STUDENTS: Student[] = [
  { id: 1, name: "Andi Pratama", avatar: "🧙" },
  { id: 2, name: "Budi Santoso", avatar: "⚔️" },
  { id: 3, name: "Citra Lestari", avatar: "🏹" },
  { id: 4, name: "Dina Rahayu", avatar: "🛡️" },
  { id: 5, name: "Eko Wahyudi", avatar: "🔮" },
  { id: 6, name: "Fitri Handayani", avatar: "🌟" },
  { id: 7, name: "Gilang Ramadhan", avatar: "🐉" },
  { id: 8, name: "Hani Putri", avatar: "🌸" },
  { id: 9, name: "Irwan Setiawan", avatar: "🦁" },
  { id: 10, name: "Joko Prasetyo", avatar: "🦊" },
  { id: 11, name: "Kartika Sari", avatar: "🌺" },
  { id: 12, name: "Lukman Hakim", avatar: "🗡️" },
  { id: 13, name: "Maya Anggraini", avatar: "🦋" },
  { id: 14, name: "Nanda Putra", avatar: "🏰" },
  { id: 15, name: "Octa Wulandari", avatar: "⚡" },
  { id: 16, name: "Putra Wijaya", avatar: "🔥" },
  { id: 17, name: "Qori Amalia", avatar: "🌙" },
  { id: 18, name: "Reza Firmansyah", avatar: "🌊" },
  { id: 19, name: "Sinta Dewi", avatar: "🦄" },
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
  addStudent: (name: string) => void;
  removeStudent: (id: number) => void;
  updateStudent: (id: number, name: string) => void;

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

  const addStudent = useCallback((name: string) => {
    setStudents((prev) => {
      const maxId = prev.reduce((max, s) => Math.max(max, s.id), 0);
      const avatar = AVATARS[prev.length % AVATARS.length];
      return [...prev, { id: maxId + 1, name, avatar }];
    });
  }, []);

  const removeStudent = useCallback((id: number) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const updateStudent = useCallback((id: number, name: string) => {
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)));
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
