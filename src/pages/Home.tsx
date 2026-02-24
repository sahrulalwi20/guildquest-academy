import { useState } from "react";
import guildHQ from "@/assets/guild-hq.png";
import { Link, useNavigate } from "react-router-dom";
import { Shield, ChevronRight, Moon, Flag, CloudOff, Cloud } from "lucide-react";
import { useHoliday } from "@/context/HolidayContext";
import { useGameData } from "@/context/GameDataContext";
import { useAuth } from "@/context/AuthContext";
import LoreModal from "@/components/LoreModal";

export default function Home() {
  const { isOffDay, isSunday, isHoliday, offDayLabel, todayHoliday } = useHoliday();
  const { students } = useGameData();
  const { authMode, startAsGuest, user } = useAuth();
  const [loreOpen, setLoreOpen] = useState(false);
  const navigate = useNavigate();

  const hasSeenLore = localStorage.getItem("lore_seen") === "1";

  const handleStart = () => {
    if (!hasSeenLore) {
      setLoreOpen(true);
    } else {
      navigate("/markas");
    }
  };

  const handleGuestStart = () => {
    startAsGuest();
    handleStart();
  };

  const handleLoreClose = () => {
    localStorage.setItem("lore_seen", "1");
    setLoreOpen(false);
    navigate("/markas");
  };

  const isAuthenticated = authMode === "authenticated";

  return (
    <div className="min-h-screen">
      {/* Holiday Banner */}
      {isOffDay && (
        <div
          className="relative overflow-hidden py-3 px-4 text-center font-bold text-sm sm:text-base animate-slide-up"
          style={{
            background: isHoliday
              ? "linear-gradient(90deg, hsl(0 72% 25%), hsl(0 60% 35%), hsl(0 72% 25%))"
              : "linear-gradient(90deg, hsl(248 50% 20%), hsl(248 45% 30%), hsl(248 50% 20%))",
            color: "hsl(43 96% 80%)",
            borderBottom: "2px solid hsl(43 96% 50% / 0.4)",
          }}
        >
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full animate-sparkle"
                style={{
                  width: Math.random() * 3 + 1.5 + "px",
                  height: Math.random() * 3 + 1.5 + "px",
                  background: "hsl(43 96% 80%)",
                  top: Math.random() * 100 + "%",
                  left: Math.random() * 100 + "%",
                  animationDelay: Math.random() * 2 + "s",
                  opacity: 0.5,
                }}
              />
            ))}
          </div>
          <span className="relative z-10 flex items-center justify-center gap-2">
            {isHoliday ? <Flag className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {offDayLabel}
            <span className="opacity-70 ml-1 text-xs font-normal">— Misi tidak tersedia hari ini</span>
          </span>
        </div>
      )}

      {/* Hero Section */}
      <section
        className="relative overflow-hidden"
        style={{ background: "linear-gradient(180deg, hsl(28 50% 16%), hsl(28 45% 22%) 60%, hsl(38 60% 94%))" }}
      >
        {/* Stars bg */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(18)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full animate-sparkle"
              style={{
                width: Math.random() * 4 + 2 + "px",
                height: Math.random() * 4 + 2 + "px",
                background: "hsl(43 96% 80%)",
                top: Math.random() * 60 + "%",
                left: Math.random() * 100 + "%",
                animationDelay: Math.random() * 2 + "s",
                opacity: 0.6,
              }}
            />
          ))}
        </div>

        <div className="max-w-6xl mx-auto px-4 pt-14 pb-0 text-center relative z-10">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6 text-sm font-bold animate-slide-up"
            style={{ background: "hsl(43 96% 50% / 0.15)", border: "1.5px solid hsl(43 96% 50%)", color: "hsl(43 96% 70%)" }}
          >
            <Shield className="w-4 h-4" />
            Selamat Datang, Petualang Muda!
          </div>

          {/* Title */}
          <h1
            className="text-4xl sm:text-5xl md:text-7xl font-black mb-4 leading-tight animate-slide-up"
            style={{
              fontFamily: "Cinzel, serif",
              color: "hsl(43 96% 70%)",
              animationDelay: "0.1s",
              textShadow: "0 0 40px hsl(43 96% 50% / 0.4)",
            }}
          >
            Class of Guild
          </h1>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-6 animate-slide-up" style={{ color: "hsl(43 96% 90%)", animationDelay: "0.2s" }}>
            Petualangan Belajar Dimulai!
          </h2>
          <p className="text-base sm:text-lg mb-8 max-w-xl mx-auto animate-slide-up" style={{ color: "hsl(43 40% 75%)", animationDelay: "0.3s" }}>
            Selesaikan misi kelas, kumpulkan XP, dan bawa guildmu ke puncak kejayaan! 🌟
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center animate-slide-up" style={{ animationDelay: "0.4s" }}>
            {isAuthenticated ? (
              <button onClick={handleStart} className="btn-gold text-xl px-10 py-4 inline-flex items-center gap-2">
                ⚔️ Lanjut Petualangan
                <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <>
                <button onClick={handleGuestStart} className="btn-gold text-lg px-8 py-3.5 inline-flex items-center gap-2">
                  <CloudOff className="w-5 h-5" />
                  Mulai sebagai Tamu
                  <span className="text-xs opacity-80">(Local Save)</span>
                </button>
                <Link
                  to="/auth"
                  className="btn-emerald text-lg px-8 py-3.5 inline-flex items-center gap-2"
                >
                  <Cloud className="w-5 h-5" />
                  Masuk / Daftar
                  <span className="text-xs opacity-80">(Cloud Save)</span>
                </Link>
              </>
            )}
          </div>

          {isAuthenticated && user && (
            <p className="mt-3 text-xs font-semibold animate-slide-up" style={{ color: "hsl(148 60% 60%)", animationDelay: "0.5s" }}>
              ☁️ Cloud Save aktif — {user.email}
            </p>
          )}

          <LoreModal open={loreOpen} onClose={handleLoreClose} />

          {/* Guild HQ Illustration */}
          <div className="mt-12 relative animate-float">
            <img
              src={guildHQ}
              alt="Markas Guild"
              className="w-full max-w-2xl mx-auto rounded-t-3xl object-cover"
              style={{ maxHeight: "380px", objectPosition: "center top" }}
            />
            <div
              className="absolute bottom-0 left-0 right-0 h-24 rounded-b-3xl"
              style={{ background: "linear-gradient(to top, hsl(38 60% 94%), transparent)" }}
            />
          </div>
        </div>
      </section>

      {/* Features row */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-10" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 25%)" }}>
          ✨ Aktivitas Guild
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { icon: "📋", title: "Absensi Misi", desc: "Drag & drop kehadiran anggota guild ke pos yang benar!", to: "/absensi", color: "hsl(218 75% 52%)" },
            { icon: "🧹", title: "Jadwal Piket", desc: "Cocokkan tugas piket dengan anggota guild yang tepat!", to: "/piket", color: "hsl(148 60% 38%)" },
            { icon: "📜", title: "Laporan Quest", desc: "Isi laporan belajar harianmu dalam format quest!", to: "/quest", color: "hsl(43 96% 45%)" },
          ].map((item) => (
            <Link key={item.to} to={item.to} className="guild-card group cursor-pointer">
              <div className="text-5xl mb-3 animate-float" style={{ animationDelay: "0.2s" }}>
                {item.icon}
              </div>
              <h3 className="text-lg font-bold mb-2" style={{ fontFamily: "Cinzel, serif", color: item.color }}>
                {item.title}
              </h3>
              <p className="text-sm" style={{ color: "hsl(28 30% 40%)" }}>
                {item.desc}
              </p>
              <div className="mt-4 flex items-center gap-1 text-sm font-bold" style={{ color: item.color }}>
                Mulai Misi <ChevronRight className="w-4 h-4" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Stats bar */}
      <section
        className="py-10 border-y-2"
        style={{ background: "linear-gradient(90deg, hsl(28 50% 18%), hsl(28 45% 26%))", borderColor: "hsl(43 96% 50% / 0.3)" }}
      >
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { icon: "👥", value: String(students.length), label: "Anggota Guild" },
              { icon: "⚔️", value: "3", label: "Jenis Misi" },
              { icon: "⭐", value: "∞", label: "XP Tersedia" },
              { icon: "🏆", value: "1", label: "Kelas Terbaik" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-3xl mb-1">{stat.icon}</div>
                <div className="text-2xl font-black" style={{ fontFamily: "Cinzel, serif", color: "hsl(43 96% 70%)" }}>
                  {stat.value}
                </div>
                <div className="text-sm" style={{ color: "hsl(43 40% 65%)" }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
