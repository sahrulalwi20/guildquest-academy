import { useState, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

// ─── Constants ───────────────────────────────────────────────────────
const DEFAULT_GUILD_HP = 1000;
const DEFAULT_DAILY_BOSS_HP = 150;
const DEFAULT_WEEKLY_BOSS_HP = 1000;
const WEEKLY_BOSS_ULTIMATE_DAMAGE = 500;

// ─── Role Base Stats ─────────────────────────────────────────────────
const BASE_STATS = {
  DPS:     { baseAtk: 10, baseDef: 0  },
  Tank:    { baseAtk: 0,  baseDef: 10 },
  Support: { baseAtk: 5,  baseDef: 5  },
} as const;

// ─── Types ───────────────────────────────────────────────────────────
export type BattleRole = keyof typeof BASE_STATS;

export interface BattleStudent {
  id: number;
  nama: string;
  role: BattleRole;
  score: number; // 0-100
}

interface BattleState {
  guildHP: number;
  weeklyDamageBank: number;
  weeklyShieldBank: number;
  dailyBossHP: number;
  weeklyBossHP: number;
  battleLog: string[];
}

// ─── Pure Calculation Helpers ────────────────────────────────────────
function calcStudentStats(student: BattleStudent) {
  const { baseAtk, baseDef } = BASE_STATS[student.role];
  const multiplier = student.score / 100;
  return {
    actualAtk: baseAtk + baseAtk * multiplier,
    actualDef: baseDef + baseDef * multiplier,
  };
}

function calcClassTotals(students: BattleStudent[]) {
  let totalClassAtk = 0;
  let totalClassDef = 0;
  for (const s of students) {
    const { actualAtk, actualDef } = calcStudentStats(s);
    totalClassAtk += actualAtk;
    totalClassDef += actualDef;
  }
  return { totalClassAtk, totalClassDef };
}

// ─── Hook ────────────────────────────────────────────────────────────
export function useBattleLogic() {
  const [state, setState] = useState<BattleState>({
    guildHP: DEFAULT_GUILD_HP,
    weeklyDamageBank: 0,
    weeklyShieldBank: 0,
    dailyBossHP: DEFAULT_DAILY_BOSS_HP,
    weeklyBossHP: DEFAULT_WEEKLY_BOSS_HP,
    battleLog: [],
  });
  const [loading, setLoading] = useState(true);

  // ─── Load from DB ──────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("game_state")
        .select("guild_hp, weekly_damage_bank, weekly_shield_bank, battle_daily_boss_hp, weekly_boss_hp, battle_log")
        .eq("id", 1)
        .maybeSingle();

      if (data) {
        setState({
          guildHP: (data as any).guild_hp ?? DEFAULT_GUILD_HP,
          weeklyDamageBank: (data as any).weekly_damage_bank ?? 0,
          weeklyShieldBank: (data as any).weekly_shield_bank ?? 0,
          dailyBossHP: (data as any).battle_daily_boss_hp ?? DEFAULT_DAILY_BOSS_HP,
          weeklyBossHP: (data as any).weekly_boss_hp ?? DEFAULT_WEEKLY_BOSS_HP,
          battleLog: ((data as any).battle_log as string[]) ?? [],
        });
      }
      setLoading(false);
    }
    load();
  }, []);

  // ─── Persist helper ────────────────────────────────────────────────
  const persist = useCallback(async (patch: Partial<BattleState>) => {
    const dbPatch: Record<string, any> = { updated_at: new Date().toISOString() };
    if (patch.guildHP !== undefined) dbPatch.guild_hp = patch.guildHP;
    if (patch.weeklyDamageBank !== undefined) dbPatch.weekly_damage_bank = patch.weeklyDamageBank;
    if (patch.weeklyShieldBank !== undefined) dbPatch.weekly_shield_bank = patch.weeklyShieldBank;
    if (patch.dailyBossHP !== undefined) dbPatch.battle_daily_boss_hp = patch.dailyBossHP;
    if (patch.weeklyBossHP !== undefined) dbPatch.weekly_boss_hp = patch.weeklyBossHP;
    if (patch.battleLog !== undefined) dbPatch.battle_log = patch.battleLog;
    await supabase.from("game_state").update(dbPatch).eq("id", 1);
  }, []);

  // ─── 3. Daily Battle (Senin-Jumat) ────────────────────────────────
  const executeDailyBattle = useCallback(
    async (students: BattleStudent[]) => {
      const { totalClassAtk, totalClassDef } = calcClassTotals(students);

      setState((prev) => {
        const log = [...prev.battleLog];
        let { guildHP, weeklyDamageBank, weeklyShieldBank } = prev;

        if (totalClassAtk >= prev.dailyBossHP) {
          // ── Bos Harian Mati ──
          const sisaAtk = totalClassAtk - prev.dailyBossHP;
          weeklyDamageBank += sisaAtk;
          weeklyShieldBank += totalClassDef;
          log.push(
            `⚔️ Bos Harian tumbang! ATK total ${totalClassAtk.toFixed(1)} vs HP ${prev.dailyBossHP}. ` +
            `Sisa serangan (+${sisaAtk.toFixed(1)} DMG) dan semua perisai (+${totalClassDef.toFixed(1)} DEF) disimpan ke markas.`
          );
        } else {
          // ── Bos Harian Bertahan ──
          const damageKeMarkas = prev.dailyBossHP - totalClassAtk;

          if (totalClassDef >= damageKeMarkas) {
            const sisaDef = totalClassDef - damageKeMarkas;
            weeklyShieldBank += sisaDef;
            log.push(
              `🛡️ Bos Harian gagal dikalahkan (ATK ${totalClassAtk.toFixed(1)} < HP ${prev.dailyBossHP}). ` +
              `Perisai berhasil menahan serangan balik! Sisa perisai (+${sisaDef.toFixed(1)}) masuk bank.`
            );
          } else {
            const dmgToGuild = damageKeMarkas - totalClassDef;
            guildHP = Math.max(0, guildHP - dmgToGuild);
            log.push(
              `💥 Bos Harian gagal dikalahkan dan menyerang markas! ` +
              `Perisai jebol! Markas menerima ${dmgToGuild.toFixed(1)} damage. Guild HP: ${guildHP}.`
            );
          }
        }

        const next: BattleState = {
          guildHP,
          weeklyDamageBank,
          weeklyShieldBank,
          dailyBossHP: DEFAULT_DAILY_BOSS_HP, // reset for next day
          weeklyBossHP: prev.weeklyBossHP,
          battleLog: log,
        };

        persist(next);
        return next;
      });
    },
    [persist]
  );

  // ─── 4. Weekly Boss Raid (Sabtu) ───────────────────────────────────
  const executeWeeklyBossRaid = useCallback(async () => {
    setState((prev) => {
      const log = [...prev.battleLog];
      let { guildHP, weeklyShieldBank } = prev;
      let weeklyBossHP = prev.weeklyBossHP - prev.weeklyDamageBank;

      if (weeklyBossHP <= 0) {
        weeklyBossHP = 0;
        log.push(
          `🏆 Bos Mingguan TUMBANG! Bank serangan (${prev.weeklyDamageBank}) menghancurkan bos. Kemenangan besar!`
        );
      } else {
        // Bos masih hidup → Ultimate 500 damage
        log.push(
          `👹 Bos Mingguan masih hidup (sisa HP: ${weeklyBossHP}). Melancarkan Ultimate ${WEEKLY_BOSS_ULTIMATE_DAMAGE} damage!`
        );

        if (weeklyShieldBank >= WEEKLY_BOSS_ULTIMATE_DAMAGE) {
          log.push(`🛡️ Bank perisai (${weeklyShieldBank}) berhasil menahan Ultimate! Markas aman.`);
          weeklyShieldBank = 0;
        } else {
          const dmg = WEEKLY_BOSS_ULTIMATE_DAMAGE - weeklyShieldBank;
          guildHP = Math.max(0, guildHP - dmg);
          weeklyShieldBank = 0;
          log.push(`💥 Perisai tidak cukup! Markas terkena ${dmg} damage. Guild HP: ${guildHP}.`);
        }
      }

      const next: BattleState = {
        guildHP,
        weeklyDamageBank: 0,
        weeklyShieldBank,
        dailyBossHP: DEFAULT_DAILY_BOSS_HP,
        weeklyBossHP,
        battleLog: log,
      };

      persist(next);
      return next;
    });
  }, [persist]);

  // ─── 5. Weekly Reset (Senin Pagi) ─────────────────────────────────
  const resetWeeklyCycle = useCallback(async () => {
    setState((prev) => {
      const log = [...prev.battleLog, "🔄 Minggu baru dimulai! Bos Mingguan telah pulih."];

      const next: BattleState = {
        guildHP: prev.guildHP, // Guild HP persists across weeks
        weeklyDamageBank: 0,
        weeklyShieldBank: 0,
        dailyBossHP: DEFAULT_DAILY_BOSS_HP,
        weeklyBossHP: DEFAULT_WEEKLY_BOSS_HP,
        battleLog: log,
      };

      persist(next);
      return next;
    });
  }, [persist]);

  // ─── Full Reset (Admin) ───────────────────────────────────────────
  const resetAll = useCallback(async () => {
    const next: BattleState = {
      guildHP: DEFAULT_GUILD_HP,
      weeklyDamageBank: 0,
      weeklyShieldBank: 0,
      dailyBossHP: DEFAULT_DAILY_BOSS_HP,
      weeklyBossHP: DEFAULT_WEEKLY_BOSS_HP,
      battleLog: [],
    };
    setState(next);
    await persist(next);
  }, [persist]);

  return {
    ...state,
    loading,
    executeDailyBattle,
    executeWeeklyBossRaid,
    resetWeeklyCycle,
    resetAll,
    // Expose helpers for UI
    calcClassTotals,
    calcStudentStats,
    // Constants for UI display
    DEFAULT_GUILD_HP,
    DEFAULT_DAILY_BOSS_HP,
    DEFAULT_WEEKLY_BOSS_HP,
    WEEKLY_BOSS_ULTIMATE_DAMAGE,
  };
}

// Re-export for external use
export { calcClassTotals, calcStudentStats, BASE_STATS, DEFAULT_GUILD_HP, DEFAULT_DAILY_BOSS_HP, DEFAULT_WEEKLY_BOSS_HP, WEEKLY_BOSS_ULTIMATE_DAMAGE };
