import { createContext, useContext, useState, useCallback, ReactNode } from "react";

interface CompletedMissions {
  absensi: boolean;
  piket: boolean;
  quest: boolean;
}

interface XPContextType {
  totalXP: number;
  level: number;
  maxXP: number;
  completedMissions: CompletedMissions;
  completedCount: number;
  addXP: (mission: keyof CompletedMissions, xp: number) => void;
  resetAll: () => void;
}

const XP_PER_LEVEL = 500;

const XPContext = createContext<XPContextType | null>(null);

export function XPProvider({ children }: { children: ReactNode }) {
  const [totalXP, setTotalXP] = useState(320);
  const [completedMissions, setCompletedMissions] = useState<CompletedMissions>({
    absensi: false,
    piket: false,
    quest: false,
  });

  const level = Math.floor(totalXP / XP_PER_LEVEL) + 1;
  const maxXP = level * XP_PER_LEVEL;
  const completedCount = Object.values(completedMissions).filter(Boolean).length;

  const addXP = useCallback((mission: keyof CompletedMissions, xp: number) => {
    setCompletedMissions((prev) => {
      if (prev[mission]) return prev; // already completed
      return { ...prev, [mission]: true };
    });
    setTotalXP((prev) => prev + xp);
  }, []);

  const resetAll = useCallback(() => {
    setTotalXP(320);
    setCompletedMissions({ absensi: false, piket: false, quest: false });
  }, []);

  return (
    <XPContext.Provider value={{ totalXP, level, maxXP, completedMissions, completedCount, addXP, resetAll }}>
      {children}
    </XPContext.Provider>
  );
}

export function useXP() {
  const ctx = useContext(XPContext);
  if (!ctx) throw new Error("useXP must be used within XPProvider");
  return ctx;
}
