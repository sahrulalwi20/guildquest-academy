import { createContext, useContext, useState, useCallback, useRef, ReactNode } from "react";
import { playCoinSound, playFanfare, playLevelUp } from "@/lib/sounds";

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
  justLeveledUp: boolean;
  clearLevelUp: () => void;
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
  const [justLeveledUp, setJustLeveledUp] = useState(false);
  const prevLevelRef = useRef(Math.floor(320 / XP_PER_LEVEL) + 1);

  const level = Math.floor(totalXP / XP_PER_LEVEL) + 1;
  const maxXP = level * XP_PER_LEVEL;
  const completedCount = Object.values(completedMissions).filter(Boolean).length;

  const addXP = useCallback((mission: keyof CompletedMissions, xp: number) => {
    setCompletedMissions((prev) => {
      if (prev[mission]) return prev;
      return { ...prev, [mission]: true };
    });
    setTotalXP((prev) => {
      const newXP = prev + xp;
      const oldLevel = Math.floor(prev / XP_PER_LEVEL) + 1;
      const newLevel = Math.floor(newXP / XP_PER_LEVEL) + 1;

      // Play sounds
      playCoinSound();
      setTimeout(() => playFanfare(), 200);

      if (newLevel > oldLevel) {
        setTimeout(() => {
          playLevelUp();
          setJustLeveledUp(true);
        }, 800);
      }

      return newXP;
    });
  }, []);

  const clearLevelUp = useCallback(() => setJustLeveledUp(false), []);

  const resetAll = useCallback(() => {
    setTotalXP(320);
    prevLevelRef.current = 1;
    setCompletedMissions({ absensi: false, piket: false, quest: false });
    setJustLeveledUp(false);
  }, []);

  return (
    <XPContext.Provider value={{ totalXP, level, maxXP, completedMissions, completedCount, addXP, resetAll, justLeveledUp, clearLevelUp }}>
      {children}
    </XPContext.Provider>
  );
}

export function useXP() {
  const ctx = useContext(XPContext);
  if (!ctx) throw new Error("useXP must be used within XPProvider");
  return ctx;
}
