import { useState, useCallback, useEffect, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { createGuestStorage, createCloudStorage, type GameStorage } from "@/lib/gameStorage";

// ─── Constants ───────────────────────────────────────────────────────
const DEFAULT_GUILD_HP = 1000;
const DAILY_HP_PER_STUDENT = 7;
const WEEKLY_HP_PER_STUDENT = 20;
const COUNTER_ATTACK_PER_STUDENT = 40;

// ─── Role Base Stats ─────────────────────────────────────────────────
const BASE_STATS = {
  DPS: { baseAtk: 10, baseDef: 0 },
  Tank: { baseAtk: 0, baseDef: 10 },
  Support: { baseAtk: 5, baseDef: 5 },
} as const;

// ─── Types ───────────────────────────────────────────────────────────
export type BattleRole = keyof typeof BASE_STATS;

export interface BattleStudent {
  id: number;
  nama: string;
  role: BattleRole;
  score: number;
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
  const { authMode, userId } = useAuth();

  const storage = useMemo<GameStorage | null>(() => {
    if (authMode === "guest") return createGuestStorage();
    if (userId) return createCloudStorage(userId);
    return null;
  }, [authMode, userId]);

  const [state, setState] = useState<BattleState>({
    guildHP: DEFAULT_GUILD_HP,
    weeklyDamageBank: 0,
    weeklyShieldBank: 0,
    dailyBossHP: 0,
    weeklyBossHP: 0,
    battleLog: [],
  });
  const [loading, setLoading] = useState(true);

  const dynamicDailyBossHP = useMemo(() => totalStudents * DAILY_HP_PER_STUDENT, [totalStudents]);
  const dynamicWeeklyBossHP = useMemo(() => totalStudents * WEEKLY_HP_PER_STUDENT, [totalStudents]);
  const bossCounterAttack = useMemo(() => totalStudents * COUNTER_ATTACK_PER_STUDENT, [totalStudents]);

  // ─── Load from storage ─────────────────────────────────────────────
  useEffect(() => {
    if (!storage) return;
    // Skip loading if dynamic values haven't resolved yet (students not loaded)
    if (totalStudents > 0 && dynamicDailyBossHP === 0) return;

    async function load() {
      const data = await storage!.loadGameState();
      if (data) {
        const raw = data as any;
        setState({
          guildHP: raw.guild_hp ?? DEFAULT_GUILD_HP,
          weeklyDamageBank: raw.weekly_damage_bank ?? 0,
          weeklyShieldBank: raw.weekly_shield_bank ?? 0,
          dailyBossHP: raw.battle_daily_boss_hp != null
            ? (dynamicDailyBossHP > 0 ? Math.min(raw.battle_daily_boss_hp, dynamicDailyBossHP) : raw.battle_daily_boss_hp)
            : dynamicDailyBossHP,
          weeklyBossHP: raw.weekly_boss_hp != null
            ? (dynamicWeeklyBossHP > 0 ? Math.min(raw.weekly_boss_hp, dynamicWeeklyBossHP) : raw.weekly_boss_hp)
            : dynamicWeeklyBossHP,
          battleLog: (raw.battle_log as string[]) ?? [],
        });
      } else if (dynamicDailyBossHP > 0) {
        // No saved data yet, initialize with dynamic defaults
        setState(prev => ({
          ...prev,
          dailyBossHP: dynamicDailyBossHP,
          weeklyBossHP: dynamicWeeklyBossHP,
        }));
      }
      setLoading(false);
    }
    load();
  }, [storage, dynamicDailyBossHP, dynamicWeeklyBossHP]);

  // ─── Persist helper ────────────────────────────────────────────────
  const persist = useCallback(
    async (patch: Partial<BattleState>) => {
      if (!storage) return;
      const dbPatch: Record<string, any> = {};
      if (patch.guildHP !== undefined) dbPatch.guild_hp = patch.guildHP;
      if (patch.weeklyDamageBank !== undefined) dbPatch.weekly_damage_bank = patch.weeklyDamageBank;
      if (patch.weeklyShieldBank !== undefined) dbPatch.weekly_shield_bank = patch.weeklyShieldBank;
      if (patch.dailyBossHP !== undefined) dbPatch.battle_daily_boss_hp = patch.dailyBossHP;
      if (patch.weeklyBossHP !== undefined) dbPatch.weekly_boss_hp = patch.weeklyBossHP;
      if (patch.battleLog !== undefined) dbPatch.battle_log = patch.battleLog;
      await storage.updateGameState(dbPatch);
    },
    [storage]
  );

  // ─── Daily Battle ──────────────────────────────────────────────────
  const executeDailyBattle = useCallback(
    async (students: BattleStudent[]) => {
      const { totalClassAtk, totalClassDef } = calcClassTotals(students);

      setState((prev) => {
        const log = [...prev.battleLog];
        let { guildHP, weeklyDamageBank, weeklyShieldBank } = prev;

        if (totalClassAtk >= dynamicDailyBossHP) {
          const sisaAtk = totalClassAtk - dynamicDailyBossHP;
          weeklyDamageBank += sisaAtk;
          weeklyShieldBank += totalClassDef;
          log.push(
            `⚔️ Bos Harian tumbang! ATK total ${totalClassAtk.toFixed(1)} vs HP ${dynamicDailyBossHP}. ` +
              `Sisa serangan (+${sisaAtk.toFixed(1)} DMG) dan semua perisai (+${totalClassDef.toFixed(1)} DEF) disimpan ke markas.`
          );
          const dailyBossXP = totalStudents * 5;
          if (onAddGuildXP) onAddGuildXP(dailyBossXP);
          log.push(`🌟 Guild mendapat +${dailyBossXP} XP dari kemenangan harian!`);
        } else {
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
          dailyBossHP: 0,
          weeklyBossHP: prev.weeklyBossHP,
          battleLog: log,
        };
        persist(next);
        return next;
      });
    },
    [persist, dynamicDailyBossHP, totalStudents, onAddGuildXP]
  );

  // ─── Weekly Boss Raid ──────────────────────────────────────────────
  const executeWeeklyBossRaid = useCallback(async () => {
    setState((prev) => {
      const log = [...prev.battleLog];
      let { guildHP, weeklyShieldBank } = prev;
      let weeklyBossHP = dynamicWeeklyBossHP - prev.weeklyDamageBank;

      if (weeklyBossHP <= 0) {
        weeklyBossHP = 0;
        log.push(`🏆 Bos Mingguan TUMBANG! Bank serangan (${prev.weeklyDamageBank}) menghancurkan bos (HP: ${dynamicWeeklyBossHP}). Kemenangan besar!`);
        const weeklyBossXP = totalStudents * 25;
        if (onAddGuildXP) onAddGuildXP(weeklyBossXP);
        log.push(`🌟 Guild mendapat +${weeklyBossXP} XP dari kemenangan mingguan!`);
      } else {
        log.push(`👹 Bos Mingguan masih hidup (sisa HP: ${weeklyBossHP}). Melancarkan serangan balik ${bossCounterAttack} damage!`);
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
  }, [persist, dynamicWeeklyBossHP, dynamicDailyBossHP, bossCounterAttack, totalStudents, onAddGuildXP]);

  // ─── Weekly Reset ──────────────────────────────────────────────────
  const resetWeeklyCycle = useCallback(async () => {
    setState((prev) => {
      const log = [...prev.battleLog, "🔄 Minggu baru dimulai! Bos Mingguan telah pulih."];
      const next: BattleState = {
        guildHP: prev.guildHP,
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

  // ─── Full Reset ────────────────────────────────────────────────────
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
    calcClassTotals,
    calcStudentStats,
    dynamicDailyBossHP,
    dynamicWeeklyBossHP,
    bossCounterAttack,
    DEFAULT_GUILD_HP,
  };
}

export { calcClassTotals, calcStudentStats, BASE_STATS, DEFAULT_GUILD_HP, DAILY_HP_PER_STUDENT, WEEKLY_HP_PER_STUDENT, COUNTER_ATTACK_PER_STUDENT };
