import { useState, useCallback, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";

// ─── Constants ───────────────────────────────────────────────────────
const DEFAULT_GUILD_HP = 1000;

// ─── Dynamic Scaling Multipliers ─────────────────────────────────────
const DAILY_HP_PER_STUDENT = 7;
const WEEKLY_HP_PER_STUDENT = 20;
const COUNTER_ATTACK_PER_STUDENT = 40;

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
export function useBattleLogic(totalStudents: number = 0, onAddGuildXP?: (xp: number) => void) {
  const [state, setState] = useState<BattleState>({
    guildHP: DEFAULT_GUILD_HP,
    weeklyDamageBank: 0,
    weeklyShieldBank: 0,
    dailyBossHP: 0,
    weeklyBossHP: 0,
    battleLog: [],
  });
  const [loading, setLoading] = useState(true);

  // ─── Dynamic Scaling ───────────────────────────────────────────────
  const dynamicDailyBossHP = useMemo(() => totalStudents * DAILY_HP_PER_STUDENT, [totalStudents]);
  const dynamicWeeklyBossHP = useMemo(() => totalStudents * WEEKLY_HP_PER_STUDENT, [totalStudents]);
  const bossCounterAttack = useMemo(() => totalStudents * COUNTER_ATTACK_PER_STUDENT, [totalStudents]);

  // ─── Load from DB ──────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("game_state")
        .select("guild_hp, weekly_damage_bank, weekly_shield_bank, battle_daily_boss_hp, weekly_boss_hp, battle_log")
        .eq("id", 1)
        .maybeSingle();

      if (data) {
        const raw = data as any;
        const clampedDaily = Math.min(raw.battle_daily_boss_hp ?? 0, dynamicDailyBossHP);
        const clampedWeekly = Math.min(raw.weekly_boss_hp ?? 0, dynamicWeeklyBossHP);

        setState({
          guildHP: raw.guild_hp ?? DEFAULT_GUILD_HP,
          weeklyDamageBank: raw.weekly_damage_bank ?? 0,
          weeklyShieldBank: raw.weekly_shield_bank ?? 0,
          dailyBossHP: clampedDaily,
          weeklyBossHP: clampedWeekly,
          battleLog: (raw.battle_log as string[]) ?? [],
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

        if (totalClassAtk >= dynamicDailyBossHP) {
          // ── Bos Harian Mati ──
          const sisaAtk = totalClassAtk - dynamicDailyBossHP;
          weeklyDamageBank += sisaAtk;
          weeklyShieldBank += totalClassDef;
          log.push(
            `⚔️ Bos Harian tumbang! ATK total ${totalClassAtk.toFixed(1)} vs HP ${dynamicDailyBossHP}. ` +
            `Sisa serangan (+${sisaAtk.toFixed(1)} DMG) dan semua perisai (+${totalClassDef.toFixed(1)} DEF) disimpan ke markas.`
          );
          // Award guild XP for daily boss kill
          const dailyBossXP = totalStudents * 5;
          if (onAddGuildXP) onAddGuildXP(dailyBossXP);
          log.push(`🌟 Guild mendapat +${dailyBossXP} XP dari kemenangan harian!`);
        } else {
          // ── Bos Harian Bertahan ──
          const damageKeMarkas = dynamicDailyBossHP - totalClassAtk;

          if (totalClassDef >= damageKeMarkas) {
            const sisaDef = totalClassDef - damageKeMarkas;
            weeklyShieldBank += sisaDef;
            log.push(
              `🛡️ Bos Harian gagal dikalahkan (ATK ${totalClassAtk.toFixed(1)} < HP ${dynamicDailyBossHP}). ` +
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
          dailyBossHP: dynamicDailyBossHP, // reset for next day
          weeklyBossHP: prev.weeklyBossHP,
          battleLog: log,
        };

        persist(next);
        return next;
      });
    },
    [persist, dynamicDailyBossHP]
  );

  // ─── 4. Weekly Boss Raid (Sabtu) ───────────────────────────────────
  const executeWeeklyBossRaid = useCallback(async () => {
    setState((prev) => {
      const log = [...prev.battleLog];
      let { guildHP, weeklyShieldBank } = prev;
      let weeklyBossHP = dynamicWeeklyBossHP - prev.weeklyDamageBank;

      if (weeklyBossHP <= 0) {
        weeklyBossHP = 0;
        log.push(
          `🏆 Bos Mingguan TUMBANG! Bank serangan (${prev.weeklyDamageBank}) menghancurkan bos (HP: ${dynamicWeeklyBossHP}). Kemenangan besar!`
        );
        // Award guild XP for weekly boss kill
        const weeklyBossXP = totalStudents * 25;
        if (onAddGuildXP) onAddGuildXP(weeklyBossXP);
        log.push(`🌟 Guild mendapat +${weeklyBossXP} XP dari kemenangan mingguan!`);
      } else {
        // Bos masih hidup → Counter Attack
        log.push(
          `👹 Bos Mingguan masih hidup (sisa HP: ${weeklyBossHP}). Melancarkan serangan balik ${bossCounterAttack} damage!`
        );

        if (weeklyShieldBank >= bossCounterAttack) {
          log.push(`🛡️ Bank perisai (${weeklyShieldBank}) berhasil menahan serangan balik! Markas aman.`);
          weeklyShieldBank = 0;
        } else {
          const dmg = bossCounterAttack - weeklyShieldBank;
          guildHP = Math.max(0, guildHP - dmg);
          weeklyShieldBank = 0;
          log.push(`💥 Perisai tidak cukup! Markas terkena ${dmg} damage. Guild HP: ${guildHP}.`);
        }
      }

      const next: BattleState = {
        guildHP,
        weeklyDamageBank: 0,
        weeklyShieldBank,
        dailyBossHP: dynamicDailyBossHP,
        weeklyBossHP,
        battleLog: log,
      };

      persist(next);
      return next;
    });
  }, [persist, dynamicWeeklyBossHP, dynamicDailyBossHP, bossCounterAttack]);

  // ─── 5. Weekly Reset (Senin Pagi) ─────────────────────────────────
  const resetWeeklyCycle = useCallback(async () => {
    setState((prev) => {
      const log = [...prev.battleLog, "🔄 Minggu baru dimulai! Bos Mingguan telah pulih."];

      const next: BattleState = {
        guildHP: prev.guildHP, // Guild HP persists across weeks
        weeklyDamageBank: 0,
        weeklyShieldBank: 0,
        dailyBossHP: dynamicDailyBossHP,
        weeklyBossHP: dynamicWeeklyBossHP,
        battleLog: log,
      };

      persist(next);
      return next;
    });
  }, [persist, dynamicDailyBossHP, dynamicWeeklyBossHP]);

  // ─── Full Reset (Admin) ───────────────────────────────────────────
  const resetAll = useCallback(async () => {
    const next: BattleState = {
      guildHP: DEFAULT_GUILD_HP,
      weeklyDamageBank: 0,
      weeklyShieldBank: 0,
      dailyBossHP: dynamicDailyBossHP,
      weeklyBossHP: dynamicWeeklyBossHP,
      battleLog: [],
    };
    setState(next);
    await persist(next);
  }, [persist, dynamicDailyBossHP, dynamicWeeklyBossHP]);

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
    // Dynamic scaling values (for UI display)
    dynamicDailyBossHP,
    dynamicWeeklyBossHP,
    bossCounterAttack,
    // Constants for UI display
    DEFAULT_GUILD_HP,
  };
}

// Re-export for external use
export { calcClassTotals, calcStudentStats, BASE_STATS, DEFAULT_GUILD_HP, DAILY_HP_PER_STUDENT, WEEKLY_HP_PER_STUDENT, COUNTER_ATTACK_PER_STUDENT };
