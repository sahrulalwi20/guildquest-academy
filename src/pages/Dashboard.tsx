import XPBar from "@/components/XPBar";
import { useXP } from "@/context/XPContext";
import { Link } from "react-router-dom";
import { ChevronRight, Shield, Clock, Users, Sparkles } from "lucide-react";

const missionDefs = [
  { key: "absensi" as const, icon: "📋", label: "Absensi Hari Ini", xp: 30, to: "/absensi", color: "hsl(218 75% 52%)" },
  { key: "piket" as const, icon: "🧹", label: "Jadwal Piket", xp: 25, to: "/piket", color: "hsl(148 60% 38%)" },
  { key: "quest" as const, icon: "📜", label: "Laporan Quest", xp: 50, to: "/quest", color: "hsl(43 96% 45%)" },
];

const members = [
  { name: "Andi", avatar: "🧙", role: "Penyihir", level: 5 },
  { name: "Budi", avatar: "⚔️", role: "Ksatria", level: 4 },
  { name: "Citra", avatar: "🏹", role: "Pemanah", level: 6 },
  { name: "Dina", avatar: "🛡️", role: "Pelindung", level: 3 },
];

export default function Dashboard() {
  const { totalXP, level, maxXP, completedMissions, completedCount } = useXP();
  const currentXP = totalXP % 500 || (totalXP > 0 ? 500 : 0);
  const activeMissions = 3 - completedCount;

  const missions = missionDefs.map((m) => ({
    ...m,
    status: completedMissions[m.key] ? "Selesai ✅" : "Belum Selesai",
    done: completedMissions[m.key],
  }));

  return (
    <div className="min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4 space-y-8">
        {/* Header */}
        <div className="text-center animate-slide-up">
          <div className="text-5xl mb-2">🏰</div>
          <h1 className="text-3xl font-black" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
            Markas Utama
          </h1>
          <p className="text-base mt-1" style={{ color: "hsl(28 30% 45%)" }}>Pantau perkembangan guildmu di sini!</p>
        </div>

        {/* XP Bar prominent */}
        <div className="animate-slide-up" style={{ animationDelay: "0.1s" }}>
          <XPBar level={level} currentXP={currentXP} maxXP={500} guildName="Kelas Pahlawan" />
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 animate-slide-up" style={{ animationDelay: "0.15s" }}>
          {[
            { icon: <Users className="w-5 h-5" />, value: "19", label: "Anggota", color: "hsl(218 75% 52%)" },
            { icon: <Shield className="w-5 h-5" />, value: `${level}`, label: "Level Guild", color: "hsl(43 96% 45%)" },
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
              <div style={{ color: stat.color }} className="flex justify-center mb-1">{stat.icon}</div>
              <div className="text-2xl font-black" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>{stat.value}</div>
              <div className="text-xs font-semibold" style={{ color: "hsl(28 30% 45%)" }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Active missions */}
        <div className="animate-slide-up" style={{ animationDelay: "0.2s" }}>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
            ⚔️ Misi Aktif Hari Ini
          </h2>
          <div className="grid gap-4">
            {missions.map((m, i) => (
              <Link key={i} to={m.to} className="guild-card flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                    style={{ background: `${m.color}22`, border: `2px solid ${m.color}44` }}
                  >
                    {m.icon}
                  </div>
                  <div>
                    <p className="font-bold" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>{m.label}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-full"
                        style={{
                          background: m.done ? "hsl(148 60% 38% / 0.12)" : "hsl(0 80% 55% / 0.12)",
                          color: m.done ? "hsl(148 60% 35%)" : "hsl(0 80% 45%)",
                        }}
                      >
                        {m.status}
                      </span>
                      <span className="badge-gold text-xs">+{m.xp} XP</span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" style={{ color: m.color }} />
              </Link>
            ))}
          </div>
        </div>

        {/* Top members */}
        <div className="animate-slide-up" style={{ animationDelay: "0.3s" }}>
          <h2 className="text-xl font-bold mb-4" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
            🌟 Anggota Unggulan
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {members.map((m, i) => (
              <div
                key={i}
                className="rounded-2xl p-4 text-center border-2 transition-all duration-200 hover:-translate-y-1"
                style={{
                  background: "linear-gradient(160deg, hsl(38 65% 98%), hsl(38 55% 90%))",
                  borderColor: "hsl(38 40% 82%)",
                  boxShadow: "0 2px 12px hsl(28 50% 14% / 0.08)",
                }}
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-2xl mx-auto mb-2"
                  style={{ background: "hsl(43 96% 50% / 0.15)", border: "2px solid hsl(43 96% 50%)" }}
                >
                  {m.avatar}
                </div>
                <p className="font-bold text-sm" style={{ color: "hsl(28 50% 18%)" }}>{m.name}</p>
                <p className="text-xs" style={{ color: "hsl(28 30% 45%)" }}>{m.role}</p>
                <div className="mt-1 badge-gold mx-auto inline-flex">Lv.{m.level}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
