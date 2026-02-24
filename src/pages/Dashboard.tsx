import XPBar from "@/components/XPBar";
import Confetti from "@/components/Confetti";
import { getGenderAvatar } from "@/lib/avatar";
import RoleBadge from "@/components/RoleBadge";
import { useXP } from "@/context/XPContext";
import { useGameData } from "@/context/GameDataContext";
import { useHoliday } from "@/context/HolidayContext";
import { useAuth } from "@/context/AuthContext";
import { useBattleLogic } from "@/hooks/useBattleLogic";
import { Link } from "react-router-dom";
import { ChevronRight, Shield, Clock, Users, Sparkles, Coins, Swords, Heart, ScrollText, Cloud, BookOpen } from "lucide-react";

const missionDefs = [
  { key: "absensi" as const, icon: "📋", label: "Absensi Hari Ini", xp: 30, to: "/absensi", color: "hsl(218 75% 52%)" },
  { key: "piket" as const, icon: "🧹", label: "Jadwal Piket", xp: 20, to: "/piket", color: "hsl(148 60% 38%)" },
  { key: "quest" as const, icon: "📜", label: "Laporan Quest", xp: 50, to: "/quest", color: "hsl(43 96% 45%)" },
];

export default function Dashboard() {
  const { guildXP, guildLevel, targetXP, gold, dungeonLog, completedMissions, completedCount, isSaturday, justLeveledUp, clearLevelUp, addXP } = useXP();
  const { isOffDay, offDayLabel } = useHoliday();
  const { students } = useGameData();
  const { authMode } = useAuth();
  const battle = useBattleLogic(students.length, (xp) => addXP(null, xp));
  const activeMissions = 3 - completedCount;

  const missions = missionDefs.map((m) => ({
    ...m,
    status: completedMissions[m.key] ? "Selesai ✅" : "Belum Selesai",
    done: completedMissions[m.key],
  }));

  const topMembers = students.slice(0, 4);

  return (
    <div className="min-h-screen py-10">
      <Confetti active={justLeveledUp} intensity="epic" />

      {/* Guest Banner */}
      {authMode === "guest" && (
        <div
          className="max-w-5xl mx-auto px-4 mb-6 animate-slide-up"
        >
          <div
            className="rounded-2xl px-5 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-2"
            style={{
              background: "linear-gradient(135deg, hsl(43 96% 50% / 0.08), hsl(218 75% 52% / 0.08))",
              borderColor: "hsl(43 96% 50% / 0.3)",
            }}
          >
            <p className="text-sm font-bold flex items-center gap-2" style={{ color: "hsl(28 50% 25%)" }}>
              <Cloud className="w-4 h-4" style={{ color: "hsl(218 75% 52%)" }} />
              Kamu bermain sebagai <span style={{ color: "hsl(0 80% 50%)" }}>Tamu</span>. Daftar sekarang agar markasmu tersimpan permanen di Cloud!
            </p>
            <Link
              to="/auth"
              className="btn-emerald text-sm px-5 py-2 whitespace-nowrap"
            >
              ☁️ Daftar Sekarang
            </Link>
          </div>
        </div>
      )}

      {justLeveledUp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div
            className="animate-bounce-in rounded-3xl p-8 text-center pointer-events-auto cursor-pointer"
            onClick={clearLevelUp}
            style={{ background: "linear-gradient(135deg, hsl(43 96% 50%), hsl(38 90% 38%))", boxShadow: "0 0 60px hsl(43 96% 50% / 0.6)" }}
          >
            <div className="text-5xl mb-3">🏆</div>
            <h2 className="text-2xl font-black mb-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 10%)" }}>
              Level Up!
            </h2>
            <p className="text-lg font-bold" style={{ color: "hsl(28 50% 14%)" }}>Guild naik ke Level {guildLevel}! 🎉</p>
            <p className="text-xs mt-2" style={{ color: "hsl(28 50% 25%)" }}>Klik untuk menutup</p>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 space-y-8">
        {/* Header */}
        <div className="text-center animate-slide-up">
          <div className="text-5xl mb-2">🏰</div>
          <h1 className="text-3xl font-black" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
            Markas Utama
          </h1>
          <p className="text-base mt-1" style={{ color: "hsl(28 30% 45%)" }}>Pantau perkembangan guildmu di sini!</p>
        </div>

        {/* XP Bar */}
        <div className="animate-slide-up" style={{ animationDelay: "0.1s" }}>
          <XPBar level={guildLevel} currentXP={guildXP} maxXP={targetXP} guildName="Kelas Pahlawan" />
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 animate-slide-up" style={{ animationDelay: "0.15s" }}>
          {[
            { icon: <Users className="w-5 h-5" />, value: `${students.length}`, label: "Anggota", color: "hsl(218 75% 52%)" },
            { icon: <Shield className="w-5 h-5" />, value: `${guildLevel}`, label: "Level Guild", color: "hsl(43 96% 45%)" },
            { icon: <Coins className="w-5 h-5" />, value: `${gold}`, label: "Gold", color: "hsl(43 96% 50%)" },
            { icon: <Sparkles className="w-5 h-5" />, value: `${completedCount}`, label: "Misi Selesai", color: "hsl(148 60% 38%)" },
            { icon: <Clock className="w-5 h-5" />, value: `${activeMissions}`, label: "Misi Aktif", color: "hsl(0 80% 55%)" },
          ].map((stat, i) => (
            <div
              key={i}
              className="rounded-2xl p-4 text-center border-2"
              style={{
                background: "linear-gradient(160deg, hsl(38 65% 98%), hsl(38 55% 91%))",
                borderColor: "hsl(38 40% 82%)",
                boxShadow: "0 2px 12px hsl(28 50% 14% / 0.08)",
              }}
            >
              <div style={{ color: stat.color }} className="flex justify-center mb-1">
                {stat.icon}
              </div>
              <div className="text-2xl font-black" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
                {stat.value}
              </div>
              <div className="text-xs font-semibold" style={{ color: "hsl(28 30% 45%)" }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Battle Panel */}
        <div className={`animate-slide-up ${isOffDay ? "opacity-40 pointer-events-none" : ""}`} style={{ animationDelay: "0.18s" }}>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
            ⚔️ Panel Pertempuran
          </h2>

          {/* Guild HP */}
          <div className="rounded-2xl p-4 border-2 mb-4" style={{ background: "linear-gradient(160deg, hsl(148 25% 12%), hsl(148 30% 18%))", borderColor: "hsl(148 40% 30%)" }}>
            <div className="flex items-center gap-3">
              <Heart className="w-7 h-7" style={{ color: "hsl(0 80% 60%)" }} />
              <div className="flex-1">
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span style={{ color: "hsl(148 60% 70%)" }}>🏰 Guild HP</span>
                  <span style={{ color: battle.guildHP > 500 ? "hsl(148 60% 70%)" : battle.guildHP > 200 ? "hsl(43 96% 60%)" : "hsl(0 80% 65%)" }}>
                    {battle.guildHP} / {battle.DEFAULT_GUILD_HP}
                  </span>
                </div>
                <div className="w-full h-4 rounded-full overflow-hidden" style={{ background: "hsl(148 20% 20%)" }}>
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${(battle.guildHP / battle.DEFAULT_GUILD_HP) * 100}%`,
                      background:
                        battle.guildHP > 500
                          ? "linear-gradient(90deg, hsl(148 60% 45%), hsl(148 60% 55%))"
                          : battle.guildHP > 200
                          ? "linear-gradient(90deg, hsl(43 96% 45%), hsl(43 96% 55%))"
                          : "linear-gradient(90deg, hsl(0 80% 45%), hsl(0 80% 55%))",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Daily + Weekly Boss */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div className="rounded-2xl p-4 border-2" style={{ background: "linear-gradient(160deg, hsl(270 20% 15%), hsl(270 30% 22%))", borderColor: "hsl(270 40% 40%)" }}>
              <div className="flex items-center gap-3">
                <span className="text-3xl">{isOffDay ? "😴" : battle.dailyBossHP <= 0 ? "💀" : "👹"}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span style={{ color: "hsl(270 60% 70%)" }}>Monster Harian</span>
                    <span style={{ color: "hsl(270 60% 70%)" }}>{battle.dailyBossHP}/{battle.dynamicDailyBossHP}</span>
                  </div>
                  <div className="w-full h-3 rounded-full overflow-hidden" style={{ background: "hsl(270 20% 25%)" }}>
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${battle.dynamicDailyBossHP > 0 ? (battle.dailyBossHP / battle.dynamicDailyBossHP) * 100 : 0}%`, background: "linear-gradient(90deg, hsl(270 60% 50%), hsl(270 60% 65%))" }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl p-4 border-2" style={{ background: "linear-gradient(160deg, hsl(0 30% 15%), hsl(270 30% 20%))", borderColor: "hsl(0 40% 35%)" }}>
              <div className="flex items-center gap-3">
                <span className="text-3xl">{isOffDay ? "😴" : battle.weeklyBossHP <= 0 ? "💀" : "🐲"}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span style={{ color: "hsl(0 80% 70%)" }}>Boss Mingguan</span>
                    <span style={{ color: "hsl(0 80% 70%)" }}>{battle.weeklyBossHP}/{battle.dynamicWeeklyBossHP}</span>
                  </div>
                  <div className="w-full h-3 rounded-full overflow-hidden" style={{ background: "hsl(0 20% 25%)" }}>
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${battle.dynamicWeeklyBossHP > 0 ? (battle.weeklyBossHP / battle.dynamicWeeklyBossHP) * 100 : 0}%`, background: "linear-gradient(90deg, hsl(0 80% 50%), hsl(0 80% 60%))" }} />
                  </div>
                  <p className="text-xs mt-1 font-semibold" style={{ color: isSaturday ? "hsl(148 60% 60%)" : "hsl(0 30% 60%)" }}>
                    {isSaturday ? "🔥 Hari Sabtu — Serang!" : "📅 Raid setiap Sabtu"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Banks */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="rounded-2xl p-4 border-2 text-center" style={{ background: "linear-gradient(160deg, hsl(0 30% 14%), hsl(0 25% 18%))", borderColor: "hsl(0 40% 30%)" }}>
              <Swords className="w-6 h-6 mx-auto mb-1" style={{ color: "hsl(0 80% 60%)" }} />
              <div className="text-2xl font-black" style={{ fontFamily: "Cinzel, serif", color: "hsl(43 96% 60%)" }}>{Math.round(battle.weeklyDamageBank)}</div>
              <div className="text-xs font-semibold" style={{ color: "hsl(0 40% 60%)" }}>⚡ Bank Damage</div>
            </div>
            <div className="rounded-2xl p-4 border-2 text-center" style={{ background: "linear-gradient(160deg, hsl(218 30% 14%), hsl(218 25% 18%))", borderColor: "hsl(218 40% 30%)" }}>
              <Shield className="w-6 h-6 mx-auto mb-1" style={{ color: "hsl(218 75% 60%)" }} />
              <div className="text-2xl font-black" style={{ fontFamily: "Cinzel, serif", color: "hsl(148 60% 60%)" }}>{Math.round(battle.weeklyShieldBank)}</div>
              <div className="text-xs font-semibold" style={{ color: "hsl(218 40% 60%)" }}>🛡️ Bank Perisai</div>
            </div>
          </div>

          {/* Battle Log */}
          {battle.battleLog.length > 0 && (
            <div className="rounded-2xl p-4 border-2" style={{ background: "linear-gradient(160deg, hsl(28 20% 12%), hsl(28 25% 16%))", borderColor: "hsl(28 30% 28%)" }}>
              <h3 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(43 96% 60%)" }}>
                <ScrollText className="w-4 h-4" /> Riwayat Pertempuran
              </h3>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-2" style={{ scrollbarWidth: "thin" }}>
                {[...battle.battleLog].reverse().slice(0, 10).map((entry, i) => (
                  <p key={i} className="text-xs leading-relaxed" style={{ color: i === 0 ? "hsl(43 80% 75%)" : "hsl(28 20% 55%)" }}>
                    {entry}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Active missions */}
        <div className="animate-slide-up" style={{ animationDelay: "0.2s" }}>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
            {isOffDay ? offDayLabel : "⚔️ Misi Aktif Hari Ini"}
          </h2>
          <div className="grid gap-4">
            {missions.map((m, i) => {
              if (isOffDay) {
                return (
                  <div key={i} className="guild-card flex items-center justify-between opacity-60">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ background: `${m.color}22`, border: `2px solid ${m.color}44` }}>
                        😴
                      </div>
                      <div>
                        <p className="font-bold" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>{m.label}</p>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: "hsl(28 30% 45% / 0.12)", color: "hsl(28 30% 45%)" }}>
                          {offDayLabel || "🌙 Libur Istirahat"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              }
              return (
                <Link key={i} to={m.to} className="guild-card flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ background: `${m.color}22`, border: `2px solid ${m.color}44` }}>
                      {m.icon}
                    </div>
                    <div>
                      <p className="font-bold" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>{m.label}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: m.done ? "hsl(148 60% 38% / 0.12)" : "hsl(0 80% 55% / 0.12)", color: m.done ? "hsl(148 60% 35%)" : "hsl(0 80% 45%)" }}>
                          {m.status}
                        </span>
                        <span className="badge-gold text-xs">+{m.xp} XP</span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" style={{ color: m.color }} />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Top members */}
        <div className="animate-slide-up" style={{ animationDelay: "0.3s" }}>
          <h2 className="text-xl font-bold mb-4" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
            🌟 Anggota Unggulan
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {topMembers.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl p-4 text-center border-2 transition-all duration-200 hover:-translate-y-1"
                style={{
                  background: "linear-gradient(160deg, hsl(38 65% 98%), hsl(38 55% 90%))",
                  borderColor: "hsl(38 40% 82%)",
                  boxShadow: "0 2px 12px hsl(28 50% 14% / 0.08)",
                }}
              >
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl mx-auto mb-2" style={{ background: "hsl(43 96% 50% / 0.15)", border: "2px solid hsl(43 96% 50%)" }}>
                  {getGenderAvatar(m.gender)}
                </div>
                <p className="font-bold text-sm" style={{ color: "hsl(28 50% 18%)" }}>{m.name.split(" ")[0]}</p>
                <div className="mt-1 flex justify-center">
                  <RoleBadge role={m.role} size="xs" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dungeon Master Log */}
        <div className="animate-slide-up rounded-2xl p-6 border-2" style={{ animationDelay: "0.35s", background: "linear-gradient(160deg, hsl(270 20% 15%), hsl(270 25% 22%))", borderColor: "hsl(270 40% 35%)" }}>
          <h2 className="text-lg font-bold mb-3 flex items-center gap-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(270 60% 75%)" }}>
            🧙‍♂️ AI Dungeon Master — Log Petualangan
          </h2>
          <p className="text-sm leading-relaxed italic" style={{ color: "hsl(270 30% 80%)" }}>
            "{dungeonLog}"
          </p>
        </div>
      </div>

      {/* Floating Panduan Button */}
      <Link
        to="/panduan"
        className="fixed top-20 right-4 z-50 w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110 active:scale-95 group"
        style={{
          background: "linear-gradient(135deg, hsl(43 96% 50%), hsl(43 80% 42%))",
          color: "hsl(28 50% 12%)",
          boxShadow: "0 4px 16px hsl(43 96% 50% / 0.4)",
        }}
        title="Panduan"
      >
        <BookOpen className="w-5 h-5" />
        <span
          className="absolute right-14 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity"
          style={{ background: "hsl(28 40% 14%)", color: "hsl(43 96% 70%)", border: "1px solid hsl(43 96% 50% / 0.3)" }}
        >
          Panduan
        </span>
      </Link>
    </div>
  );
}
