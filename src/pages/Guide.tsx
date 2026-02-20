import { BookOpen, Lightbulb, CheckCircle, Info } from "lucide-react";

const steps = [
  {
    icon: "🏰",
    title: "Buka Markas Utama",
    desc: "Masuk ke halaman Markas untuk melihat perkembangan Guild Level dan XP Barmu. Semakin banyak misi selesai, semakin tinggi levelnya!",
  },
  {
    icon: "📋",
    title: "Misi Absensi (Drag & Drop)",
    desc: "Seret nama anggota ke kotak 'Hadir di Markas' atau 'Misi Luar'. Selesaikan absensi untuk mendapat XP!",
  },
  {
    icon: "🧹",
    title: "Misi Piket (Cocok Garis)",
    desc: "Hubungkan garis dari tugas piket ke nama anggota yang bertanggung jawab. Cocokkan semua untuk menyelesaikan misi!",
  },
  {
    icon: "📜",
    title: "Misi Quest (Isi Rumpang)",
    desc: "Isi laporan belajar hari ini dengan melengkapi kalimat quest. Jangan lupa isi semua kolom ya, Petualang!",
  },
  {
    icon: "🎉",
    title: "Kumpulkan XP & Naik Level",
    desc: "Setiap misi yang selesai memberimu XP. Kumpulkan cukup XP untuk naik level dan perkuat guildmu!",
  },
];

const rules = [
  "Selesaikan semua misi setiap hari untuk poin penuh",
  "Absensi harus dilakukan sebelum jam 08.00",
  "Piket wajib dikerjakan sesuai jadwal yang telah ditetapkan",
  "Laporan quest diisi dengan jujur dan lengkap",
  "Anggota guild yang aktif mendapat bonus XP mingguan",
];

export default function Guide() {
  return (
    <div className="min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12 animate-slide-up">
          <div className="text-6xl mb-4 animate-float">📖</div>
          <h1 className="text-3xl sm:text-4xl font-black mb-3" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 20%)" }}>
            Panduan Petualang
          </h1>
          <p className="text-lg max-w-lg mx-auto" style={{ color: "hsl(28 30% 40%)" }}>
            Baca panduan ini sebelum memulai petualanganmu di Guild Kelas!
          </p>
          <div className="guild-divider max-w-xs mx-auto mt-6" />
        </div>

        {/* How to play steps */}
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 20%)" }}>
          <BookOpen className="w-5 h-5" style={{ color: "hsl(43 96% 45%)" }} />
          Cara Bermain
        </h2>

        <div className="space-y-4 mb-12">
          {steps.map((step, i) => (
            <div
              key={i}
              className="flex gap-4 rounded-2xl p-5 border-2 animate-slide-up transition-all duration-200 hover:border-amber-400"
              style={{
                animationDelay: `${i * 0.1}s`,
                background: "linear-gradient(160deg, hsl(38 65% 98%), hsl(38 55% 92%))",
                borderColor: "hsl(38 40% 82%)",
                boxShadow: "0 2px 12px hsl(28 50% 14% / 0.08)",
              }}
            >
              <div
                className="flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center text-3xl"
                style={{ background: "linear-gradient(135deg, hsl(43 96% 50%), hsl(38 90% 38%))", boxShadow: "0 4px 12px hsl(43 96% 50% / 0.35)" }}
              >
                {step.icon}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded-full"
                    style={{ background: "hsl(43 96% 50% / 0.15)", color: "hsl(38 90% 38%)" }}
                  >
                    Langkah {i + 1}
                  </span>
                </div>
                <h3 className="font-bold text-base mb-1" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>{step.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "hsl(28 30% 38%)" }}>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Rules */}
        <div
          className="rounded-2xl p-6 border-2 mb-10"
          style={{ background: "linear-gradient(135deg, hsl(218 75% 52% / 0.08), hsl(218 75% 52% / 0.04))", borderColor: "hsl(218 75% 52% / 0.4)" }}
        >
          <h2 className="text-xl font-bold mb-5 flex items-center gap-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(218 75% 40%)" }}>
            <Info className="w-5 h-5" />
            Peraturan Guild
          </h2>
          <ul className="space-y-3">
            {rules.map((rule, i) => (
              <li key={i} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "hsl(148 60% 38%)" }} />
                <span className="text-sm font-semibold" style={{ color: "hsl(28 40% 28%)" }}>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tip box */}
        <div
          className="rounded-2xl p-5 border-2 flex gap-3"
          style={{ background: "hsl(43 96% 50% / 0.08)", borderColor: "hsl(43 96% 50% / 0.5)" }}
        >
          <Lightbulb className="w-6 h-6 flex-shrink-0 mt-0.5" style={{ color: "hsl(43 96% 45%)" }} />
          <div>
            <p className="font-bold mb-1" style={{ color: "hsl(38 90% 35%)" }}>💡 Tips Petualang</p>
            <p className="text-sm" style={{ color: "hsl(28 40% 35%)" }}>
              Kerjasama tim adalah kunci! Semakin kompak anggota guild, semakin banyak XP yang bisa dikumpulkan bersama. Semangat, Petualang! ⚔️
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
