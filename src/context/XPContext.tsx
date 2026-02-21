import { createContext, useContext, useState, useCallback, useEffect, useRef, ReactNode } from "react";
import { playCoinSound, playFanfare, playLevelUp } from "@/lib/sounds";
import { supabase } from "@/integrations/supabase/client";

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
  loading: boolean;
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
  const [loading, setLoading] = useState(true);
  const prevLevelRef = useRef(Math.floor(320 / XP_PER_LEVEL) + 1);

  // Load from DB on mount
  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("game_state").select("*").eq("id", 1).maybeSingle();
      if (data) {
        const gs = data as any;
        setTotalXP(gs.total_xp || 320);
        setCompletedMissions({
          absensi: gs.completed_absensi || false,
          piket: gs.completed_piket || false,
          quest: gs.completed_quest || false,
        });
        prevLevelRef.current = Math.floor((gs.total_xp || 320) / XP_PER_LEVEL) + 1;
      }
      setLoading(false);
    }
    load();
  }, []);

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

      playCoinSound();
      setTimeout(() => playFanfare(), 200);

      if (newLevel > oldLevel) {
        setTimeout(() => {
          playLevelUp();
          setJustLeveledUp(true);
        }, 800);
      }

      // Save to DB
      supabase.from("game_state").update({
        total_xp: newXP,
        [`completed_${mission}`]: true,
        updated_at: new Date().toISOString(),
      }).eq("id", 1).then();

      return newXP;
    });
  }, []);

  const clearLevelUp = useCallback(() => setJustLeveledUp(false), []);

  const resetAll = useCallback(async () => {
    setTotalXP(320);
    prevLevelRef.current = 1;
    setCompletedMissions({ absensi: false, piket: false, quest: false });
    setJustLeveledUp(false);

    await supabase.from("game_state").update({
      total_xp: 320,
      completed_absensi: false,
      completed_piket: false,
      completed_quest: false,
      attendance_present: [],
      attendance_absent: [],
      attendance_timestamp: null,
      piket_connections: [],
      piket_timestamp: null,
      quest_answers: {},
      quest_timestamp: null,
      updated_at: new Date().toISOString(),
    }).eq("id", 1);
  }, []);

  return (
    <XPContext.Provider value={{ totalXP, level, maxXP, completedMissions, completedCount, addXP, resetAll, justLeveledUp, clearLevelUp, loading }}>
      {children}
    </XPContext.Provider>
  );
}

export function useXP() {
  const ctx = useContext(XPContext);
  if (!ctx) throw new Error("useXP must be used within XPProvider");
  return ctx;
}
