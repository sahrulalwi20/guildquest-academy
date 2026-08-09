import { useState, useMemo, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import SuccessModal from "@/components/SuccessModal";
import RoleBadge from "@/components/RoleBadge";
import { useXP } from "@/context/XPContext";
import { useGameData } from "@/context/GameDataContext";
import { useBattleLogic, type BattleStudent } from "@/hooks/useBattleLogic";
import { getGenderAvatar } from "@/lib/avatar";
import { playSlashSound, playImpactSound, playExplosionSound } from "@/lib/sounds";
import { Swords, Shield, Users, BookOpen, Castle } from "lucide-react";

const dailyMonsters = [
  { name: "Slime Kemalasan", emoji: "🟢", color: "hsl(148 60% 40%)" },   // Mon
  { name: "Goblin Gaduh", emoji: "👺", color: "hsl(28 80% 50%)" },       // Tue
  { name: "Skeleton Lupa PR", emoji: "💀", color: "hsl(0 0% 60%)" },     // Wed
  { name: "Bat Ngantuk", emoji: "🦇", color: "hsl(270 40% 50%)" },       // Thu
  { name: "Ghost Bolos", emoji: "👻", color: "hsl(200 40% 70%)" },       // Fri
  { name: "🐲 Boss Mingguan", emoji: "🐲", color: "hsl(0 80% 50%)" },   // Sat (boss day)
  { name: "Hari Istirahat", emoji: "😴", color: "hsl(43 50% 60%)" },     // Sun
];

function getDailyMonster() {
  const day = new Date().getDay(); // 0=Sun, 6=Sat
  return { ...dailyMonsters[day === 0 ? 6 : day - 1], dayIndex: day };
}

export default function ActivityC() {
  const navigate = useNavigate();
  const [scores, setScores] = useState<Record<string, number>>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showCritical, setShowCritical] = useState(false);
  const [weeklyRaidDone, setWeeklyRaidDone] = useState(false);
  const [isRaidingWeekly, setIsRaidingWeekly] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [weeklyBossHit, setWeeklyBossHit] = useState(false);
  const [weeklyBossDefeated, setWeeklyBossDefeated] = useState(false);
  const [lastDamage, setLastDamage] = useState(0);
  const [attackingIndex, setAttackingIndex] = useState(-1);
  const [isAttacking, setIsAttacking] = useState(false);
  const [attackedIds, setAttackedIds] = useState<Set<number>>(new Set());
  const [monsterHit, setMonsterHit] = useState(false);
  const [displayedHP, setDisplayedHP] = useState<number | null>(null);
  const [monsterDefeated, setMonsterDefeated] = useState(false);
  const [attackingRole, setAttackingRole] = useState<string | null>(null);

  const { addXP, isSaturday } = useXP();
  const { attendanceResult, students, saveStudentScores, scoreSubject, saveScoreSubject, addScoreHistory } = useGameData();
  const [subject, setSubject] = useState(scoreSubject);
  const battle = useBattleLogic(students.length, (xp) => addXP(null, xp));

  const dailyMonster = getDailyMonster();
  const bossHpPercent = battle.dynamicWeeklyBossHP > 0 ? (battle.weeklyBossHP / battle.dynamicWeeklyBossHP) * 100 : 0;

  // Filter students who are present today
  const presentStudents = useMemo(() => {
    if (!attendanceResult) return students; // fallback: show all if no attendance yet
    return students.filter((s) => attendanceResult.present.includes(s.id));
  }, [students, attendanceResult]);

  const setScore = (id: number, val: string) => {
    const num = val === "" ? 0 : Math.max(0, Math.min(100, Number(val)));
    setScores((prev) => ({ ...prev, [String(id)]: num }));
  };

  // Real-time battle preview
  const livePreview = useMemo(() => {
    const battleStudents: BattleStudent[] = presentStudents
      .filter((s) => (scores[String(s.id)] || 0) > 0)
      .map((s) => ({
        id: s.id,
        nama: s.name,
        role: s.role as BattleStudent["role"],
        score: scores[String(s.id)] || 0,
      }));
    return battle.calcClassTotals(battleStudents);
  }, [scores, presentStudents, battle]);

  // HP calculations (after livePreview)
  const currentHP = displayedHP !== null ? displayedHP : battle.dailyBossHP;
  const dailyHpPercent = battle.dynamicDailyBossHP > 0 ? Math.max(0, (currentHP / battle.dynamicDailyBossHP) * 100) : 0;
  const projectedHP = Math.max(0, battle.dailyBossHP - Math.round(livePreview.totalClassAtk));
  const projectedHpPercent = battle.dynamicDailyBossHP > 0 ? (projectedHP / battle.dynamicDailyBossHP) * 100 : 0;

  const hasAnyScore = presentStudents.some((s) => (scores[String(s.id)] || 0) > 0);

  const handleAttack = useCallback(() => {
    if (!hasAnyScore || submitted || isAttacking) return;

    setIsAttacking(true);
    saveStudentScores(scores);
    saveScoreSubject(subject);
    addScoreHistory(subject, scores);

    const attackers = presentStudents.filter((s) => (scores[String(s.id)] || 0) > 0);
    const battleStudents: BattleStudent[] = attackers.map((s) => ({
      id: s.id, nama: s.name, role: s.role as BattleStudent["role"], score: scores[String(s.id)] || 0,
    }));

    const { totalClassAtk } = battle.calcClassTotals(battleStudents);
    setLastDamage(Math.round(totalClassAtk));

    // Calculate per-student damage for progressive HP decrease
    const perStudentDamage = attackers.map((s) => {
      const stats = battle.calcStudentStats({ id: s.id, nama: s.name, role: s.role as BattleStudent["role"], score: scores[String(s.id)] || 0 });
      return stats.actualAtk;
    });
    let runningHP = battle.dailyBossHP;
    setDisplayedHP(runningHP);

    const DELAY_PER = 400;
    attackers.forEach((student, idx) => {
      setTimeout(() => {
        const globalIdx = presentStudents.findIndex((s) => s.id === student.id);
        setAttackingIndex(globalIdx);
        setAttackingRole(student.role);
        setAttackedIds((prev) => new Set(prev).add(student.id));
        setShaking(true);
        setMonsterHit(true);
        try { playSlashSound(); } catch (_) {}
        // Decrease displayed HP progressively
        runningHP = Math.max(0, runningHP - perStudentDamage[idx]);
        setDisplayedHP(Math.round(runningHP));
        setTimeout(() => { setShaking(false); setMonsterHit(false); setAttackingRole(null); }, 300);
      }, idx * DELAY_PER);
    });

    setTimeout(() => {
      setAttackingIndex(-1);
      battle.executeDailyBattle(battleStudents);
      setDisplayedHP(null);
      setShowCritical(true);
      setShaking(true);
      setMonsterHit(true);
      try { playImpactSound(); } catch (_) {}
      // Check if daily monster is defeated
      if (runningHP <= 0) {
        setMonsterDefeated(true);
        try { playExplosionSound(); } catch (_) {}
        setTimeout(() => setMonsterDefeated(false), 2000);
      }
      setTimeout(() => { setShaking(false); setMonsterHit(false); }, 600);
      setTimeout(() => setShowCritical(false), 2500);
      addXP("quest", 50);
      setSubmitted(true);
      setIsAttacking(false);
      setShowSuccess(true);
    }, attackers.length * DELAY_PER + 200);
  }, [hasAnyScore, submitted, isAttacking, scores, presentStudents, battle, saveStudentScores, addXP]);

  return (
    <div className="min-h-screen py-10">
      <div className="max-w-3xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8 animate-slide-up">
          <div className="text-5xl mb-2 animate-float">⚔️</div>
          <h1 className="text-3xl font-black mb-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
            Pertempuran Harian
          </h1>
          <p className="text-base" style={{ color: "hsl(28 30% 40%)" }}>
            Masukkan nilai tugas setiap pahlawan, lalu serang monster! ⚔️
          </p>
        </div>

        {/* Daily Monster Section */}
        <div className={`rounded-3xl border-2 p-6 mb-6 text-center ${shaking ? "animate-shake" : ""}`}
          style={{
            background: "linear-gradient(160deg, hsl(270 20% 15%), hsl(270 30% 22%))",
            borderColor: monsterHit
              ? attackingRole === "DPS" ? "hsl(0 80% 50%)" : attackingRole === "Tank" ? "hsl(218 75% 55%)" : attackingRole === "Support" ? "hsl(148 60% 50%)" : "hsl(0 80% 50%)"
              : `${dailyMonster.color}88`,
            boxShadow: monsterHit
              ? attackingRole === "DPS" ? "0 0 40px hsl(0 80% 50% / 0.5), 0 8px 40px hsl(0 80% 50% / 0.3)"
                : attackingRole === "Tank" ? "0 0 40px hsl(218 75% 55% / 0.5), 0 8px 40px hsl(218 75% 55% / 0.3)"
                : attackingRole === "Support" ? "0 0 40px hsl(148 60% 50% / 0.5), 0 8px 40px hsl(148 60% 50% / 0.3)"
                : "0 0 40px hsl(0 80% 50% / 0.5)"
              : `0 8px 40px ${dailyMonster.color}22`,
            transition: "border-color 0.2s, box-shadow 0.2s",
          }}>
          <h2 className="text-lg font-bold mb-2" style={{ fontFamily: "Cinzel, serif", color: dailyMonster.color }}>
            {dailyMonster.emoji} Monster Harian: {dailyMonster.name}
          </h2>
          <div className="relative inline-block">
            <div className={`text-7xl mb-4 inline-block transition-transform duration-200 ${monsterHit ? (attackingRole === "DPS" ? "monster-hit-dps" : attackingRole === "Tank" ? "monster-hit-tank" : attackingRole === "Support" ? "monster-hit-support" : "monster-hit") : ""} ${monsterDefeated ? "monster-explode" : ""}`}
              style={{
                filter: currentHP <= 0 ? "grayscale(1) opacity(0.4)"
                  : monsterHit
                    ? attackingRole === "DPS" ? "brightness(2) hue-rotate(340deg)"
                    : attackingRole === "Tank" ? "brightness(1.5) hue-rotate(200deg) saturate(2)"
                    : attackingRole === "Support" ? "brightness(1.8) hue-rotate(100deg)"
                    : "brightness(2) hue-rotate(340deg)"
                  : "none",
                transition: "filter 0.15s ease",
              }}>
              {currentHP <= 0 ? "💀" : dailyMonster.emoji}
            </div>

            {/* Role-specific hit effects */}
            {monsterHit && attackingRole === "DPS" && (
              <div className="role-effect-dps">
                {[0, 45, 90, 135].map((angle) => (
                  <div key={angle} className="dps-slash-line" style={{ '--slash-angle': `${angle}deg` } as React.CSSProperties} />
                ))}
              </div>
            )}
            {monsterHit && attackingRole === "Tank" && (
              <div className="role-effect-tank" />
            )}
            {monsterHit && attackingRole === "Support" && (
              <div className="role-effect-support">
                {[0, 60, 120, 180, 240, 300].map((angle) => (
                  <div key={angle} className="support-sparkle" style={{ '--sparkle-angle': `${angle}deg` } as React.CSSProperties} />
                ))}
              </div>
            )}
            {/* Explosion particles */}
            {monsterDefeated && (
              <div className="explosion-container">
                {Array.from({ length: 16 }).map((_, i) => (
                  <div key={i} className="explosion-particle" style={{
                    '--angle': `${(i / 16) * 360}deg`,
                    '--distance': `${60 + Math.random() * 50}px`,
                    '--delay': `${Math.random() * 0.15}s`,
                    '--size': `${6 + Math.random() * 10}px`,
                    '--color': ['hsl(0 80% 55%)', 'hsl(28 90% 55%)', 'hsl(43 96% 55%)', 'hsl(148 60% 50%)', 'hsl(270 60% 60%)'][i % 5],
                  } as React.CSSProperties} />
                ))}
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={`ring-${i}`} className="explosion-ring" style={{
                    '--ring-delay': `${i * 0.06}s`,
                  } as React.CSSProperties} />
                ))}
                <div className="explosion-flash" />
              </div>
            )}
          </div>

          {/* Damage number floating above monster */}
          {monsterHit && displayedHP !== null && (
            <div className="damage-number">
              <span className="text-2xl font-black" style={{ color: "hsl(0 80% 60%)", textShadow: "0 0 12px hsl(0 80% 50% / 0.8)" }}>
                -{Math.round(livePreview.totalClassAtk / (presentStudents.filter((s) => (scores[String(s.id)] || 0) > 0).length || 1))}
              </span>
            </div>
          )}

          {/* Daily HP Bar */}
          <div className="max-w-sm mx-auto">
            <div className="flex justify-between text-xs font-bold mb-1">
              <span style={{ color: dailyMonster.color }}>HP</span>
              <span style={{ color: monsterHit ? "hsl(0 80% 60%)" : dailyMonster.color, transition: "color 0.2s" }}>
                {currentHP} / {battle.dynamicDailyBossHP}
              </span>
            </div>
            <div className="w-full h-5 rounded-full overflow-hidden relative" style={{ background: "hsl(270 20% 25%)", border: `2px solid ${dailyMonster.color}44` }}>
              {/* Projected damage preview (ghost bar) */}
              {hasAnyScore && !submitted && !isAttacking && (
                <div className="absolute h-full rounded-full opacity-40"
                  style={{
                    width: `${dailyHpPercent}%`,
                    background: `repeating-linear-gradient(90deg, hsl(0 80% 50% / 0.5) 0px, hsl(0 80% 50% / 0.5) 4px, transparent 4px, transparent 8px)`,
                    transition: "width 0.3s ease",
                  }} />
              )}
              <div className={`h-full rounded-full relative z-10 ${monsterHit ? "hp-flash" : ""}`}
                style={{
                  width: `${isAttacking ? dailyHpPercent : (hasAnyScore && !submitted ? projectedHpPercent : dailyHpPercent)}%`,
                  background: dailyHpPercent < 25
                    ? "linear-gradient(90deg, hsl(0 80% 50%), hsl(0 80% 60%))"
                    : dailyHpPercent < 50
                    ? "linear-gradient(90deg, hsl(38 80% 50%), hsl(43 96% 50%))"
                    : `linear-gradient(90deg, ${dailyMonster.color}, ${dailyMonster.color}cc)`,
                  boxShadow: monsterHit ? "0 0 20px hsl(0 80% 50%)" : `0 0 10px ${dailyMonster.color}`,
                  transition: isAttacking ? "width 0.3s ease" : "width 0.5s ease",
                }} />
            </div>
            {/* Projected HP label */}
            {hasAnyScore && !submitted && !isAttacking && (
              <p className="text-xs font-bold mt-1 animate-pulse" style={{ color: "hsl(0 80% 60%)" }}>
                ⚔️ Proyeksi: {projectedHP} HP setelah serangan (-{Math.round(livePreview.totalClassAtk)})
              </p>
            )}
          </div>

          {showCritical && (
            <div className="mt-4 animate-bounce-in">
              <span className="text-2xl font-black" style={{ color: "hsl(43 96% 50%)", textShadow: "0 0 20px hsl(43 96% 50% / 0.5)" }}>
                ⚔️ Critical Hit! -{lastDamage} HP!
              </span>
            </div>
          )}

          {battle.dailyBossHP <= 0 && (
            <p className="mt-3 text-sm font-bold" style={{ color: "hsl(148 60% 60%)" }}>
              🏆 Monster harian dikalahkan! Damage terakumulasi!
            </p>
          )}
        </div>

        {/* Accumulated Damage + Weekly Boss Preview */}
        <div className={`rounded-2xl border-2 p-4 mb-8 transition-all duration-300 relative overflow-hidden ${weeklyBossHit ? "animate-shake" : ""}`}
          style={{
            background: "linear-gradient(160deg, hsl(0 30% 15%), hsl(0 20% 18%))",
            borderColor: weeklyBossHit ? "hsl(43 96% 50%)" : weeklyBossDefeated ? "hsl(148 60% 50%)" : "hsl(0 40% 35%)",
            boxShadow: weeklyBossHit
              ? "0 0 30px hsl(43 96% 50% / 0.4), 0 4px 20px hsl(0 80% 50% / 0.3)"
              : weeklyBossDefeated
              ? "0 0 40px hsl(148 60% 50% / 0.4)"
              : "none",
          }}>
          <div className="flex items-center gap-4">
            <div className="relative">
              <span className={`text-4xl inline-block transition-all duration-200 ${weeklyBossHit ? "monster-hit-tank" : ""} ${weeklyBossDefeated ? "monster-explode" : ""}`}
                style={{
                  filter: weeklyBossDefeated || battle.weeklyBossHP <= 0
                    ? "grayscale(1) opacity(0.4)"
                    : weeklyBossHit ? "brightness(2) hue-rotate(30deg)" : "none",
                  transition: "filter 0.2s",
                }}>
                {battle.weeklyBossHP <= 0 ? "💀" : "🐲"}
              </span>
              {/* Weekly boss explosion particles */}
              {weeklyBossDefeated && (
                <div className="explosion-container" style={{ inset: "-20px" }}>
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="explosion-particle" style={{
                      '--angle': `${(i / 12) * 360}deg`,
                      '--distance': `${40 + Math.random() * 30}px`,
                      '--delay': `${Math.random() * 0.1}s`,
                      '--size': `${5 + Math.random() * 8}px`,
                      '--color': ['hsl(0 80% 55%)', 'hsl(43 96% 55%)', 'hsl(28 90% 55%)'][i % 3],
                    } as React.CSSProperties} />
                  ))}
                  <div className="explosion-flash" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold" style={{ color: weeklyBossHit ? "hsl(43 96% 60%)" : "hsl(0 80% 70%)", transition: "color 0.2s" }}>Boss Mingguan</span>
                <span className={`text-xs font-bold transition-all duration-200 ${weeklyBossHit ? "scale-110" : ""}`}
                  style={{ color: weeklyBossHit ? "hsl(43 96% 60%)" : "hsl(0 80% 70%)" }}>
                  HP: {battle.weeklyBossHP} / {battle.dynamicWeeklyBossHP}
                </span>
              </div>
              <div className="w-full h-3 rounded-full overflow-hidden" style={{ background: "hsl(0 20% 25%)" }}>
                <div className={`h-full rounded-full transition-all duration-700 ${weeklyBossHit ? "hp-flash" : ""}`}
                  style={{
                    width: `${bossHpPercent}%`,
                    background: bossHpPercent < 25
                      ? "linear-gradient(90deg, hsl(0 80% 50%), hsl(0 80% 60%))"
                      : bossHpPercent < 50
                      ? "linear-gradient(90deg, hsl(38 80% 50%), hsl(43 96% 50%))"
                      : "linear-gradient(90deg, hsl(0 80% 50%), hsl(0 80% 60%))",
                    boxShadow: weeklyBossHit ? "0 0 15px hsl(43 96% 50%)" : "none",
                  }} />
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-xs font-semibold" style={{ color: "hsl(43 96% 60%)" }}>
                  ⚡ Akumulasi Damage: {battle.weeklyDamageBank} | 🛡️ Bank Perisai: {battle.weeklyShieldBank}
                </span>
                <span className="text-xs font-semibold" style={{ color: isSaturday ? "hsl(148 60% 60%)" : "hsl(270 30% 60%)" }}>
                  {isSaturday ? "🔥 Hari Sabtu — Serang Boss!" : "📅 Damage dikirim hari Sabtu"}
                </span>
              </div>
              {/* Weekly boss defeat message */}
              {battle.weeklyBossHP <= 0 && (
                <p className="mt-2 text-sm font-black animate-pulse" style={{ color: "hsl(148 60% 60%)" }}>
                  🏆 Boss Mingguan dikalahkan! Kemenangan besar!
                </p>
              )}
              {/* Damage hit indicator */}
              {weeklyBossHit && (
                <div className="mt-2 attack-damage-label">
                  <span className="text-sm font-black" style={{ color: "hsl(43 96% 55%)", textShadow: "0 0 10px hsl(43 96% 50% / 0.5)" }}>
                    ⚡ Damage terakumulasi! Bank +{Math.round(livePreview.totalClassAtk)}
                  </span>
                </div>
              )}
              {/* Saturday Raid Button */}
              {isSaturday && battle.weeklyBossHP > 0 && !weeklyRaidDone && (
                <div className="mt-3">
                  <button
                    onClick={() => {
                      if (isRaidingWeekly) return;
                      setIsRaidingWeekly(true);
                      // Animate hit
                      setWeeklyBossHit(true);
                      try { playImpactSound(); } catch (_) {}
                      setTimeout(() => {
                        setWeeklyBossHit(false);
                        // Execute raid
                        battle.executeWeeklyBossRaid();
                        // Check result after state update
                        setTimeout(() => {
                          setWeeklyBossHit(true);
                          try { playImpactSound(); } catch (_) {}
                          setTimeout(() => {
                            setWeeklyBossHit(false);
                            // Check if defeated
                            const projHP = battle.dynamicWeeklyBossHP - battle.weeklyDamageBank;
                            if (projHP <= 0) {
                              setWeeklyBossDefeated(true);
                              try { playExplosionSound(); } catch (_) {}
                              setTimeout(() => setWeeklyBossDefeated(false), 2000);
                            }
                            setIsRaidingWeekly(false);
                            setWeeklyRaidDone(true);
                          }, 400);
                        }, 300);
                      }, 500);
                    }}
                    disabled={isRaidingWeekly || battle.weeklyDamageBank <= 0}
                    className="w-full py-3 rounded-xl font-black text-sm transition-all hover:scale-[1.02] disabled:opacity-40 disabled:hover:scale-100"
                    style={{
                      background: battle.weeklyDamageBank > 0
                        ? "linear-gradient(135deg, hsl(0 80% 45%), hsl(0 80% 55%), hsl(43 96% 45%))"
                        : "hsl(0 20% 30%)",
                      color: "hsl(43 96% 90%)",
                      border: "2px solid hsl(0 80% 40%)",
                      boxShadow: battle.weeklyDamageBank > 0 ? "0 0 20px hsl(0 80% 50% / 0.3)" : "none",
                    }}
                  >
                    {isRaidingWeekly ? "⚡ Menyerang Boss..." : `🐲 SERANG BOSS MINGGUAN! (${Math.round(battle.weeklyDamageBank)} DMG)`}
                  </button>
                  {battle.weeklyDamageBank <= 0 && (
                    <p className="text-xs text-center mt-1 font-semibold" style={{ color: "hsl(0 40% 55%)" }}>
                      ⚠️ Belum ada akumulasi damage. Kalahkan monster harian dulu!
                    </p>
                  )}
                </div>
              )}
              {/* Raid completed message */}
              {weeklyRaidDone && (
                <p className="mt-3 text-sm font-black text-center animate-pulse" style={{ color: "hsl(43 96% 55%)" }}>
                  ✅ Raid Boss Mingguan selesai! Cek hasil di Battle Log.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ── Daftar Pasukan (Student Score Input) ── */}
        <div className="rounded-3xl border-2 overflow-hidden"
          style={{
            background: "linear-gradient(160deg, hsl(38 65% 98%), hsl(38 50% 90%))",
            borderColor: "hsl(38 50% 72%)",
            boxShadow: "0 8px 40px hsl(28 50% 14% / 0.12), inset 0 0 60px hsl(38 40% 88% / 0.5)",
          }}>
          {/* Subject Input */}
          <div className="px-6 py-4 border-b-2 flex items-center gap-3"
            style={{ background: "linear-gradient(90deg, hsl(270 40% 45%), hsl(270 50% 35%))", borderColor: "hsl(270 40% 30%)" }}>
            <BookOpen className="w-5 h-5" style={{ color: "hsl(270 80% 90%)" }} />
            <div className="flex-1">
              <label className="text-xs font-bold mb-1 block" style={{ color: "hsl(270 60% 85%)" }}>📚 Mata Pelajaran</label>
              <input
                type="text"
                placeholder="Contoh: Matematika, IPA, Bahasa Indonesia..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                disabled={submitted || isAttacking}
                className="w-full h-9 rounded-xl px-3 text-sm font-semibold outline-none transition-all disabled:opacity-50"
                style={{
                  background: "hsl(270 20% 95%)",
                  border: "2px solid hsl(270 40% 60% / 0.4)",
                  color: "hsl(270 40% 20%)",
                }}
                onFocus={(e) => { e.target.style.borderColor = "hsl(270 60% 60%)"; e.target.style.boxShadow = "0 0 12px hsl(270 60% 60% / 0.3)"; }}
                onBlur={(e) => { e.target.style.borderColor = "hsl(270 40% 60% / 0.4)"; e.target.style.boxShadow = "none"; }}
              />
            </div>
          </div>

          {/* Header */}
          <div className="px-6 py-4 border-b-2 flex items-center gap-3"
            style={{ background: "linear-gradient(90deg, hsl(43 96% 50%), hsl(38 90% 42%))", borderColor: "hsl(38 90% 35%)" }}>
            <Users className="w-6 h-6" style={{ color: "hsl(28 50% 14%)" }} />
            <div>
              <p className="font-black text-base" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 10%)" }}>
                ⚔️ Daftar Pasukan
              </p>
              <p className="text-xs font-semibold" style={{ color: "hsl(28 50% 20%)" }}>
                {presentStudents.length} pahlawan hadir — masukkan nilai tugas masing-masing
              </p>
            </div>
          </div>

          {/* Student List */}
          <div className="divide-y" style={{ borderColor: "hsl(38 40% 82%)" }}>
            {presentStudents.length === 0 ? (
              <div className="px-8 py-12 text-center">
                <p className="text-4xl mb-3">🏚️</p>
                <p className="font-bold" style={{ color: "hsl(28 40% 40%)" }}>
                  Belum ada data kehadiran hari ini.
                </p>
                <p className="text-sm mt-1" style={{ color: "hsl(28 30% 55%)" }}>
                  Selesaikan Absensi Misi terlebih dahulu!
                </p>
              </div>
            ) : (
              presentStudents.map((student, i) => {
                const isThisAttacking = attackingIndex === i;
                const hasAttacked = attackedIds.has(student.id);
                const studentScore = scores[String(student.id)] || 0;
                const studentStats = studentScore > 0
                  ? battle.calcStudentStats({ id: student.id, nama: student.name, role: student.role as BattleStudent["role"], score: studentScore })
                  : null;

                const roleClass = student.role === "DPS" ? "role-dps" : student.role === "Tank" ? "role-tank" : "role-support";
                return (
                  <div
                    key={student.id}
                    className={`flex items-center gap-3 px-6 py-3 animate-slide-up relative overflow-hidden ${isThisAttacking ? `row-attacking ${roleClass}-attacking` : ""} ${hasAttacked ? "row-attacked" : ""}`}
                    style={{
                      animationDelay: `${i * 0.04}s`,
                      background: isThisAttacking
                        ? student.role === "DPS" ? "linear-gradient(90deg, hsl(0 80% 50% / 0.2), hsl(43 96% 50% / 0.1))"
                          : student.role === "Tank" ? "linear-gradient(90deg, hsl(218 75% 52% / 0.2), hsl(218 50% 40% / 0.1))"
                          : "linear-gradient(90deg, hsl(148 60% 40% / 0.2), hsl(148 50% 30% / 0.1))"
                        : hasAttacked
                        ? "hsl(148 60% 40% / 0.08)"
                        : i % 2 === 0 ? "transparent" : "hsl(38 40% 94%)",
                      transition: "background 0.3s ease",
                    }}
                  >
                    {/* Slash effect overlay — role colored */}
                    {isThisAttacking && (
                      <div className={`slash-effect ${student.role === "DPS" ? "slash-dps" : student.role === "Tank" ? "slash-tank" : "slash-support"}`} />
                    )}

                    {/* Avatar */}
                    <span className={`text-2xl w-9 text-center transition-transform duration-300 ${isThisAttacking ? "scale-125" : ""}`}>
                      {getGenderAvatar(student.gender)}
                    </span>

                    {/* Name + Role */}
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm truncate" style={{ color: "hsl(28 50% 18%)" }}>
                        {student.name}
                      </p>
                      <RoleBadge role={student.role} size="xs" />
                    </div>

                    {/* Score / Damage display */}
                    {hasAttacked && studentStats ? (
                      <div className="flex items-center gap-2 attack-damage-label">
                        <span className="text-xs font-black px-2 py-1 rounded-lg"
                          style={{ background: "hsl(0 80% 50% / 0.15)", color: "hsl(0 80% 55%)" }}>
                          ⚔️ {studentStats.actualAtk.toFixed(1)}
                        </span>
                        <span className="text-xs font-black px-2 py-1 rounded-lg"
                          style={{ background: "hsl(218 75% 52% / 0.15)", color: "hsl(218 75% 55%)" }}>
                          🛡️ {studentStats.actualDef.toFixed(1)}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          placeholder="0-100"
                          value={scores[String(student.id)] || ""}
                          onChange={(e) => setScore(student.id, e.target.value)}
                          disabled={submitted || isAttacking}
                          className="w-20 h-9 rounded-xl text-center text-sm font-bold outline-none transition-all
                            disabled:opacity-50 disabled:cursor-not-allowed"
                          style={{
                            background: "hsl(38 60% 96%)",
                            border: "2px solid hsl(43 96% 50% / 0.4)",
                            color: "hsl(28 50% 18%)",
                          }}
                          onFocus={(e) => { e.target.style.borderColor = "hsl(43 96% 50%)"; e.target.style.boxShadow = "0 0 12px hsl(43 96% 50% / 0.3)"; }}
                          onBlur={(e) => { e.target.style.borderColor = "hsl(43 96% 50% / 0.4)"; e.target.style.boxShadow = "none"; }}
                        />
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* ── Real-time Power Preview ── */}
          {hasAnyScore && !submitted && (
            <div className="px-6 py-4 border-t-2 flex items-center justify-center gap-6 flex-wrap"
              style={{ borderColor: "hsl(38 40% 82%)", background: "linear-gradient(160deg, hsl(270 15% 14%), hsl(270 20% 18%))" }}>
              <div className="flex items-center gap-2">
                <Swords className="w-5 h-5" style={{ color: "hsl(0 80% 60%)" }} />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "hsl(0 60% 70%)" }}>Total ATK</p>
                  <p className="text-xl font-black tabular-nums" style={{ color: "hsl(0 80% 60%)", textShadow: "0 0 12px hsl(0 80% 50% / 0.4)" }}>
                    {livePreview.totalClassAtk.toFixed(1)}
                  </p>
                </div>
              </div>
              <div className="w-px h-10" style={{ background: "hsl(270 20% 30%)" }} />
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5" style={{ color: "hsl(218 75% 60%)" }} />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "hsl(218 60% 70%)" }}>Total DEF</p>
                  <p className="text-xl font-black tabular-nums" style={{ color: "hsl(218 75% 60%)", textShadow: "0 0 12px hsl(218 75% 50% / 0.4)" }}>
                    {livePreview.totalClassDef.toFixed(1)}
                  </p>
                </div>
              </div>
              <div className="w-px h-10" style={{ background: "hsl(270 20% 30%)" }} />
              <div className="text-center">
                <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "hsl(43 80% 65%)" }}>vs Boss HP</p>
                <p className="text-sm font-black" style={{
                  color: livePreview.totalClassAtk >= battle.dynamicDailyBossHP ? "hsl(148 60% 55%)" : "hsl(43 96% 55%)",
                }}>
                  {livePreview.totalClassAtk >= battle.dynamicDailyBossHP ? "✅ Cukup untuk kalahkan!" : `⚠️ Kurang ${(battle.dynamicDailyBossHP - livePreview.totalClassAtk).toFixed(1)}`}
                </p>
              </div>
            </div>
          )}

          {/* Attack Button Footer */}
          <div className="px-6 py-5 border-t-2" style={{ background: "hsl(38 45% 88%)", borderColor: "hsl(38 50% 72%)" }}>
            <button
              onClick={handleAttack}
              disabled={!hasAnyScore || submitted || isAttacking}
              className="w-full py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all
                disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100
                hover:scale-[1.02] active:scale-[0.98]"
              style={{
                fontFamily: "Cinzel, serif",
                background: hasAnyScore && !submitted && !isAttacking
                  ? "linear-gradient(135deg, hsl(0 80% 50%), hsl(0 70% 40%))"
                  : isAttacking ? "linear-gradient(135deg, hsl(43 96% 50%), hsl(38 90% 42%))" : "hsl(0 10% 60%)",
                color: "hsl(0 0% 100%)",
                boxShadow: hasAnyScore && !submitted && !isAttacking
                  ? "0 6px 30px hsl(0 80% 50% / 0.4), inset 0 1px 0 hsl(0 80% 70% / 0.3)"
                  : "none",
                border: "2px solid hsl(0 80% 40%)",
                letterSpacing: "0.05em",
              }}
            >
              {isAttacking ? (
                <>⚡ Menyerang...</>
              ) : (
                <>
                  <Swords className="w-6 h-6" />
                  ⚔️ SERANG BOS HARIAN!
                  <Swords className="w-6 h-6" />
                </>
              )}
            </button>
            {!hasAnyScore && presentStudents.length > 0 && (
              <p className="text-center text-xs mt-2 font-semibold" style={{ color: "hsl(0 60% 50%)" }}>
                ⚠️ Masukkan minimal 1 nilai siswa untuk menyerang!
              </p>
            )}
          </div>
        </div>

        {/* Battle Result Summary */}
        {submitted && (
          <div className="mt-8 rounded-2xl p-6 border-2 animate-bounce-in"
            style={{ background: "hsl(148 60% 38% / 0.08)", borderColor: "hsl(148 60% 38%)" }}>
            <h2 className="font-bold mb-4" style={{ fontFamily: "Cinzel, serif", color: "hsl(148 60% 30%)" }}>
              📋 Hasil Pertempuran
            </h2>
            <p className="text-sm font-bold" style={{ color: "hsl(0 80% 50%)" }}>
              ⚔️ Total Damage ke {dailyMonster.name}: -{lastDamage} HP
            </p>
            <p className="mt-1 text-sm font-bold" style={{ color: "hsl(43 96% 50%)" }}>
              ⚡ Bank Damage: {battle.weeklyDamageBank} | 🛡️ Bank Perisai: {battle.weeklyShieldBank}
            </p>
          </div>
        )}
      </div>

      {/* Tombol ke Markas Utama */}
      <div className="text-center mt-6">
        <button
          onClick={() => navigate("/markas")}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105"
          style={{
            background: "linear-gradient(135deg, hsl(28 50% 18%), hsl(218 75% 30%))",
            color: "hsl(43 96% 70%)",
            boxShadow: "0 4px 15px hsl(28 50% 14% / 0.3)",
          }}
        >
          <Castle className="w-5 h-5" />
          Kembali ke Markas Utama
        </button>
      </div>

      <SuccessModal
        open={showSuccess}
        onClose={() => {
          setShowSuccess(false);
          navigate("/penutup");
        }}
        title="Serangan Berhasil! ⚔️🔥"
        message={`${dailyMonster.name} terkena ${lastDamage} ATK! Bank Damage: ${battle.weeklyDamageBank}`}
        xp={50}
      />

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px) rotate(-1deg); }
          40% { transform: translateX(8px) rotate(1deg); }
          60% { transform: translateX(-6px) rotate(-0.5deg); }
          80% { transform: translateX(6px) rotate(0.5deg); }
        }
        .animate-shake { animation: shake 0.6s ease-in-out; }

        /* DPS: fast multi-slash knockback */
        @keyframes monster-hit-dps {
          0% { transform: scale(1) translateX(0) rotate(0); }
          10% { transform: scale(1.2) translateX(-12px) rotate(-3deg); }
          25% { transform: scale(0.85) translateX(14px) rotate(2deg); }
          40% { transform: scale(1.15) translateX(-10px) rotate(-2deg); }
          60% { transform: scale(0.9) translateX(8px) rotate(1deg); }
          80% { transform: scale(1.05) translateX(-3px); }
          100% { transform: scale(1) translateX(0) rotate(0); }
        }
        .monster-hit-dps { animation: monster-hit-dps 0.4s ease-out; }

        /* Tank: heavy ground-pound slam */
        @keyframes monster-hit-tank {
          0% { transform: scale(1) translateY(0); }
          20% { transform: scale(1.1) translateY(-15px); }
          40% { transform: scale(0.8) translateY(8px); }
          50% { transform: scale(0.75) translateY(10px); }
          70% { transform: scale(1.1) translateY(-4px); }
          100% { transform: scale(1) translateY(0); }
        }
        .monster-hit-tank { animation: monster-hit-tank 0.45s ease-out; }

        /* Support: magical pulse wave */
        @keyframes monster-hit-support {
          0% { transform: scale(1); filter: brightness(1); }
          25% { transform: scale(1.25); filter: brightness(1.8); }
          50% { transform: scale(0.85); filter: brightness(0.6); }
          75% { transform: scale(1.1); filter: brightness(1.3); }
          100% { transform: scale(1); filter: brightness(1); }
        }
        .monster-hit-support { animation: monster-hit-support 0.4s ease-out; }

        /* Fallback */
        @keyframes monster-hit-anim {
          0% { transform: scale(1) translateX(0); }
          15% { transform: scale(1.15) translateX(-8px); }
          30% { transform: scale(0.9) translateX(10px); }
          50% { transform: scale(1.05) translateX(-5px); }
          70% { transform: scale(0.95) translateX(3px); }
          100% { transform: scale(1) translateX(0); }
        }
        .monster-hit { animation: monster-hit-anim 0.35s ease-out; }

        /* Role-specific slash colors */
        .slash-dps {
          background: linear-gradient(90deg, transparent, hsl(0 80% 55% / 0.7), hsl(43 96% 50% / 0.5), transparent) !important;
        }
        .slash-tank {
          background: linear-gradient(90deg, transparent, hsl(218 75% 55% / 0.7), hsl(218 50% 80% / 0.4), transparent) !important;
        }
        .slash-support {
          background: linear-gradient(90deg, transparent, hsl(148 60% 50% / 0.7), hsl(148 80% 80% / 0.4), transparent) !important;
        }

        /* Role row attack variants */
        @keyframes row-slash-dps {
          0% { transform: translateX(0); }
          15% { transform: translateX(16px); }
          30% { transform: translateX(-6px); }
          50% { transform: translateX(10px); }
          100% { transform: translateX(0); }
        }
        .role-dps-attacking { animation: row-slash-dps 0.35s ease-out; }

        @keyframes row-slam-tank {
          0% { transform: translateY(0) scale(1); }
          30% { transform: translateY(-4px) scale(1.02); }
          60% { transform: translateY(3px) scale(0.98); }
          100% { transform: translateY(0) scale(1); }
        }
        .role-tank-attacking { animation: row-slam-tank 0.4s ease-out; }

        @keyframes row-glow-support {
          0% { transform: scale(1); box-shadow: none; }
          40% { transform: scale(1.02); box-shadow: 0 0 20px hsl(148 60% 50% / 0.4); }
          100% { transform: scale(1); box-shadow: none; }
        }
        .role-support-attacking { animation: row-glow-support 0.4s ease-out; }

        /* DPS cross-slash effect on monster */
        .role-effect-dps {
          position: absolute; inset: 0;
          display: flex; align-items: center; justify-content: center;
          pointer-events: none;
        }
        @keyframes dps-slash-line-anim {
          0% { transform: rotate(var(--slash-angle)) scaleX(0); opacity: 0; }
          30% { opacity: 1; }
          100% { transform: rotate(var(--slash-angle)) scaleX(1); opacity: 0; }
        }
        .dps-slash-line {
          position: absolute;
          width: 100px; height: 3px;
          background: linear-gradient(90deg, transparent, hsl(0 80% 60%), hsl(43 96% 60%), transparent);
          border-radius: 2px;
          animation: dps-slash-line-anim 0.3s ease-out forwards;
          box-shadow: 0 0 8px hsl(0 80% 50%);
        }

        /* Tank shockwave ring */
        @keyframes tank-shockwave {
          0% { transform: scale(0.3); opacity: 0.9; border-width: 5px; }
          100% { transform: scale(2.5); opacity: 0; border-width: 1px; }
        }
        .role-effect-tank {
          position: absolute; inset: 0;
          display: flex; align-items: center; justify-content: center;
          pointer-events: none;
        }
        .role-effect-tank::after {
          content: '';
          width: 50px; height: 50px;
          border-radius: 50%;
          border: 4px solid hsl(218 75% 60%);
          box-shadow: 0 0 15px hsl(218 75% 55% / 0.6);
          animation: tank-shockwave 0.45s ease-out forwards;
        }

        /* Support sparkle burst */
        .role-effect-support {
          position: absolute; inset: 0;
          display: flex; align-items: center; justify-content: center;
          pointer-events: none;
        }
        @keyframes support-sparkle-burst {
          0% { transform: rotate(var(--sparkle-angle)) translateX(0) scale(0); opacity: 1; }
          100% { transform: rotate(var(--sparkle-angle)) translateX(45px) scale(1); opacity: 0; }
        }
        .support-sparkle {
          position: absolute;
          width: 8px; height: 8px;
          background: hsl(148 70% 60%);
          border-radius: 50%;
          box-shadow: 0 0 10px hsl(148 60% 50%), 0 0 20px hsl(148 60% 50% / 0.5);
          animation: support-sparkle-burst 0.4s ease-out forwards;
        }

        @keyframes hp-flash-anim {
          0%, 100% { opacity: 1; }
          25% { opacity: 0.4; }
          50% { opacity: 1; }
          75% { opacity: 0.5; }
        }
        .hp-flash { animation: hp-flash-anim 0.3s ease-out; }

        @keyframes damage-float {
          0% { opacity: 1; transform: translateY(0) scale(1); }
          100% { opacity: 0; transform: translateY(-30px) scale(1.3); }
        }
        .damage-number {
          animation: damage-float 0.5s ease-out forwards;
          pointer-events: none;
        }

        @keyframes row-slash {
          0% { transform: translateX(0); }
          20% { transform: translateX(12px); }
          50% { transform: translateX(-4px); }
          100% { transform: translateX(0); }
        }
        .row-attacking {
          animation: row-slash 0.35s ease-out;
          z-index: 10;
        }

        @keyframes slash-sweep {
          0% { left: -20%; opacity: 0; }
          30% { opacity: 1; }
          100% { left: 120%; opacity: 0; }
        }
        .slash-effect {
          position: absolute;
          top: 0;
          left: -20%;
          width: 30px;
          height: 100%;
          background: linear-gradient(90deg, transparent, hsl(43 96% 50% / 0.6), hsl(0 80% 50% / 0.4), transparent);
          animation: slash-sweep 0.35s ease-out forwards;
          pointer-events: none;
          z-index: 20;
        }

        @keyframes damage-pop {
          0% { opacity: 0; transform: scale(0.5); }
          60% { opacity: 1; transform: scale(1.15); }
          100% { transform: scale(1); }
        }
        .attack-damage-label {
          animation: damage-pop 0.3s ease-out;
        }

        .row-attacked {
          transition: background 0.4s ease;
        }

        /* Monster defeat explosion */
        @keyframes monster-explode-anim {
          0% { transform: scale(1); opacity: 1; }
          30% { transform: scale(1.5); opacity: 1; }
          60% { transform: scale(0.3); opacity: 0.6; }
          100% { transform: scale(0); opacity: 0; }
        }
        .monster-explode {
          animation: monster-explode-anim 0.8s ease-out forwards;
        }

        .explosion-container {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          z-index: 30;
        }

        @keyframes particle-burst {
          0% { transform: translate(0, 0) scale(1); opacity: 1; }
          70% { opacity: 1; }
          100% {
            transform: translate(
              calc(cos(var(--angle)) * var(--distance)),
              calc(sin(var(--angle)) * var(--distance))
            ) scale(0);
            opacity: 0;
          }
        }
        .explosion-particle {
          position: absolute;
          width: var(--size);
          height: var(--size);
          border-radius: 50%;
          background: var(--color);
          box-shadow: 0 0 8px var(--color), 0 0 16px var(--color);
          animation: particle-burst 0.9s ease-out var(--delay) forwards;
        }

        @keyframes ring-expand {
          0% { transform: scale(0); opacity: 0.8; border-width: 4px; }
          100% { transform: scale(3); opacity: 0; border-width: 1px; }
        }
        .explosion-ring {
          position: absolute;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 3px solid hsl(43 96% 60%);
          animation: ring-expand 0.7s ease-out var(--ring-delay) forwards;
        }

        @keyframes flash-burst {
          0% { transform: scale(0); opacity: 1; }
          40% { transform: scale(2.5); opacity: 0.8; }
          100% { transform: scale(4); opacity: 0; }
        }
        .explosion-flash {
          position: absolute;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: radial-gradient(circle, hsl(43 96% 80%), hsl(43 96% 50% / 0.5), transparent);
          animation: flash-burst 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
