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
  gold: number;
  bossHP: number;
  bossMaxHP: number;
  dungeonLog: string;
  completedMissions: CompletedMissions;
  completedCount: number;
  addXP: (mission: keyof CompletedMissions | null, xp: number) => void;
  addGold: (amount: number) => void;
  damageBoss: (damage: number) => void;
  resetAll: () => void;
  justLeveledUp: boolean;
  clearLevelUp: () => void;
  loading: boolean;
}

const XP_PER_LEVEL = 100;
const BOSS_MAX_HP = 1000;

const XPContext = createContext<XPContextType | null>(null);

function buildDungeonLog(level: number, lastAction?: string): string {
  if (lastAction === "boss") {
    return `Pagi yang cerah di markas! Pasukan Mage berhasil memecahkan rune kuno Matematika dengan akurasi tinggi. Serangan kritis mendarat ke monster kemalasan, membawa Guild naik ke Level ${level}!`;
  }
  if (lastAction === "xp") {
    return `Angin petualangan berhembus kencang! Guild terus mengumpulkan pengalaman dan kini telah mencapai Level ${level}. Terus berjuang, para pahlawan!`;
  }
  return `Guild sedang bersiap untuk misi berikutnya. Level saat ini: ${level}. Semangat terus, Petualang!`;
}

export function XPProvider({ children }: { children: ReactNode }) {
  const [totalXP, setTotalXP] = useState(0);
  const [gold, setGold] = useState(0);
  const [bossHP, setBossHP] = useState(BOSS_MAX_HP);
  const [dungeonLog, setDungeonLog] = useState("");
  const [completedMissions, setCompletedMissions] = useState<CompletedMissions>({
    absensi: false,
    piket: false,
    quest: false,
  });
  const [justLeveledUp, setJustLeveledUp] = useState(false);
  const [loading, setLoading] = useState(true);
  const prevLevelRef = useRef(1);

  // Load from DB on mount
  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("game_state").select("*").eq("id", 1).maybeSingle();
      if (data) {
        const gs = data as any;
        const xp = gs.total_xp || 0;
        setTotalXP(xp);
        setGold(gs.gold || 0);
        setBossHP(gs.boss_hp ?? BOSS_MAX_HP);
        setCompletedMissions({
          absensi: gs.completed_absensi || false,
          piket: gs.completed_piket || false,
          quest: gs.completed_quest || false,
        });
        const lvl = Math.floor(xp / XP_PER_LEVEL) + 1;
        prevLevelRef.current = lvl;
        setDungeonLog(buildDungeonLog(lvl));
      } else {
        setDungeonLog(buildDungeonLog(1));
      }
      setLoading(false);
    }
    load();
  }, []);

  const level = Math.floor(totalXP / XP_PER_LEVEL) + 1;
  const maxXP = level * XP_PER_LEVEL;
  const completedCount = Object.values(completedMissions).filter(Boolean).length;

  const addXP = useCallback((mission: keyof CompletedMissions | null, xp: number) => {
    if (mission) {
      setCompletedMissions((prev) => {
        if (prev[mission]) return prev;
        return { ...prev, [mission]: true };
      });
    }
    setTotalXP((prev) => {
      const newXP = prev + xp;
      const oldLevel = Math.floor(prev / XP_PER_LEVEL) + 1;
      const newLevel = Math.floor(newXP / XP_PER_LEVEL) + 1;

      playCoinSound();

      if (newLevel > oldLevel) {
        setTimeout(() => {
          playLevelUp();
          setJustLeveledUp(true);
        }, 400);
      }

      setDungeonLog(buildDungeonLog(newLevel, "xp"));

      // Save to DB
      const updateData: any = { total_xp: newXP, updated_at: new Date().toISOString() };
      if (mission) updateData[`completed_${mission}`] = true;
      supabase.from("game_state").update(updateData).eq("id", 1).then();

      return newXP;
    });
  }, []);

  const addGold = useCallback((amount: number) => {
    setGold((prev) => {
      const newGold = prev + amount;
      supabase.from("game_state").update({ gold: newGold, updated_at: new Date().toISOString() }).eq("id", 1).then();
      return newGold;
    });
  }, []);

  const damageBoss = useCallback((damage: number) => {
    setBossHP((prev) => {
      const newHP = Math.max(0, prev - damage);
      supabase.from("game_state").update({ boss_hp: newHP, updated_at: new Date().toISOString() }).eq("id", 1).then();
      return newHP;
    });
    setDungeonLog((prev) => buildDungeonLog(Math.floor((totalXP) / XP_PER_LEVEL) + 1, "boss"));
  }, [totalXP]);

  const clearLevelUp = useCallback(() => setJustLeveledUp(false), []);

  const resetAll = useCallback(async () => {
    setTotalXP(0);
    setGold(0);
    setBossHP(BOSS_MAX_HP);
    prevLevelRef.current = 1;
    setCompletedMissions({ absensi: false, piket: false, quest: false });
    setJustLeveledUp(false);
    setDungeonLog(buildDungeonLog(1));

    await supabase.from("game_state").update({
      total_xp: 0,
      gold: 0,
      boss_hp: BOSS_MAX_HP,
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
    <XPContext.Provider value={{ totalXP, level, maxXP, gold, bossHP, bossMaxHP: BOSS_MAX_HP, dungeonLog, completedMissions, completedCount, addXP, addGold, damageBoss, resetAll, justLeveledUp, clearLevelUp, loading }}>
      {children}
    </XPContext.Provider>
  );
}

export function useXP() {
  const ctx = useContext(XPContext);
  if (!ctx) throw new Error("useXP must be used within XPProvider");
  return ctx;
}
