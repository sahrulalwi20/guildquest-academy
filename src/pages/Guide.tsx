import { BookOpen, Lightbulb, CheckCircle, Info, Swords, Shield, Cloud } from "lucide-react";

const steps = [
  {
    icon: "⚙️",
    title: "Pengaturan Awal (Admin)",
    desc: "Setelah login atau masuk sebagai Tamu, buka halaman Admin dari Markas Utama. Isi pengaturan berikut sebelum mulai bermain:",
    substeps: [
      "👤 Tambahkan nama siswa beserta peran RPG (Tank/Support/DPS) dan gender di menu Manajemen Siswa.",
      "🧹 Atur daftar tugas piket dan jadwal mingguan (Senin–Sabtu) di menu Pengaturan Piket.",
      "📅 Tambahkan tanggal hari libur nasional di menu Pengaturan Libur agar aktivitas otomatis dinonaktifkan.",
      "👨‍🏫 Isi Profil Guru (Nama, Lembaga, Kecamatan) di menu Pengaturan Profil.",
    ],
  },
  {
    icon: "🏰",
    title: "Buka Markas Utama",
    desc: "Masuk ke halaman Markas untuk melihat perkembangan Guild Level, XP Bar, dan Gold. Semakin banyak misi selesai, semakin tinggi level guild-mu!",
  },
  {
    icon: "📋",
    title: "Misi Absensi (Drag & Drop)",
    desc: "Seret nama anggota ke salah satu dari 4 zona: 🏰 Hadir di Markas, 🏕️ Misi Luar (Izin), 🛏️ Istirahat (Sakit), atau 👻 Hilang Tanpa Jejak (Alpha). Setiap anggota yang masuk zona Hadir memberimu +10 XP. Jika semua hadir, dapatkan bonus +50 XP!",
  },
  {
    icon: "🧹",
    title: "Misi Piket (Cocok Garis)",
    desc: "Hubungkan garis dari tugas piket (Menyapu, Mengepel, dll.) ke nama anggota yang bertugas. Cocokkan semua untuk menyelesaikan misi dan mendapat XP!",
  },
  {
    icon: "⚔️",
    title: "Pertempuran Harian (Quest)",
    desc: "Masukkan Mata Pelajaran dan nilai tugas setiap pahlawan yang hadir (0–100). Nilai menentukan kekuatan serangan (ATK) dan pertahanan (DEF) berdasarkan peran RPG masing-masing siswa. Serang monster harian untuk mengalahkannya!",
  },
  {
    icon: "🐲",
    title: "Boss Mingguan (Sabtu)",
    desc: "Damage dari monster harian terakumulasi sepanjang minggu. Setiap hari Sabtu, akumulasi damage dan perisai dikirim otomatis untuk menyerang Boss Mingguan. Kalahkan boss untuk mendapat XP besar!",
  },
  {
    icon: "📊",
    title: "Riwayat Nilai & Grafik",
    desc: "Setiap kali menyerang di Quest, nilai dan mata pelajaran tersimpan otomatis ke riwayat. Guru bisa melihat grafik perkembangan nilai per siswa dan per mata pelajaran di halaman Admin — tersedia grafik Batang, Garis, dan Radar!",
  },
  {
    icon: "🎉",
    title: "Kumpulkan XP & Naik Level",
    desc: "Setiap misi yang selesai memberimu XP dan Gold. Kumpulkan cukup XP untuk naik level dan perkuat guild-mu! Pantau progres di XP Bar pada halaman Markas.",
  },
];

const roles = [
  { icon: "🛡️", name: "Tank", color: "hsl(218 75% 52%)", desc: "Pertahanan murni (Base ATK 0, Base DEF 10). Pelindung guild di garis depan!" },
  { icon: "💚", name: "Support", color: "hsl(148 60% 38%)", desc: "Serangan & pertahanan seimbang (Base ATK 5, Base DEF 5). Penyokong tim serbabisa!" },
  { icon: "⚔️", name: "DPS", color: "hsl(0 80% 55%)", desc: "Serangan murni (Base ATK 10, Base DEF 0). Penyerang utama penghancur monster!" },
];

const rules = [
  "Selesaikan semua misi setiap hari untuk poin penuh",
  "Absensi dilakukan di awal — pilih Hadir, Izin, Sakit, atau Alpha untuk setiap anggota",
  "Piket wajib dikerjakan sesuai jadwal mingguan yang diatur guru",
  "Masukkan nama mata pelajaran saat input nilai di Quest agar tercatat di riwayat",
  "Anggota yang hadir saja yang bisa memasukkan nilai di Pertempuran Harian",
  "Guru dapat melihat rekap absensi, piket, dan nilai lengkap dengan ekspor CSV/PDF di halaman Admin",
  "Semua aktivitas dinonaktifkan otomatis pada hari Minggu dan hari libur nasional",
];

const cloudFeatures = [
  { icon: "👤", title: "Mode Tamu (Tanpa Akun)", desc: "Langsung main tanpa daftar! Data tersimpan di perangkat (localStorage). Cocok untuk mencoba aplikasi." },
  { icon: "☁️", title: "Mode Cloud (Dengan Akun)", desc: "Daftar akun gratis untuk menyimpan data di Cloud. Data aman dan bisa diakses dari perangkat mana saja." },
  { icon: "🔄", title: "Migrasi Otomatis", desc: "Saat mendaftar akun setelah bermain sebagai Tamu, semua data otomatis dipindahkan ke Cloud. Tidak ada yang hilang!" },
  { icon: "🔑", title: "Lupa Password", desc: "Klik 'Lupa password?' di halaman login untuk menerima link reset via email. Atur password baru dengan mudah." },
  { icon: "📧", title: "Tanpa Verifikasi Email", desc: "Akun langsung aktif setelah mendaftar — tidak perlu konfirmasi email. Praktis untuk lingkungan sekolah!" },
];

const adminFeatures = [
  { icon: "👥", title: "Manajemen Siswa", desc: "Tambah, edit, hapus siswa. Atur nama, peran RPG (Tank/Support/DPS), dan gender." },
  { icon: "📋", title: "Rekap Absensi", desc: "Lihat data kehadiran dengan kode H (Hadir), I (Izin), S (Sakit), A (Alpha). Ekspor ke CSV/PDF." },
  { icon: "🧹", title: "Rekap & Jadwal Piket", desc: "Kelola tugas piket dan jadwal mingguan. Lihat rekap hasil piket harian." },
  { icon: "📊", title: "Rekap & Grafik Nilai", desc: "Lihat riwayat nilai per mata pelajaran, hapus nilai individual, dan visualisasi grafik (Batang/Garis/Radar)." },
  { icon: "📅", title: "Pengaturan Libur", desc: "Tambah tanggal hari libur nasional agar aktivitas otomatis dinonaktifkan." },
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
                {"substeps" in step && step.substeps && (
                  <ul className="mt-2 space-y-1">
                    {step.substeps.map((sub: string, j: number) => (
                      <li key={j} className="text-sm leading-relaxed flex items-start gap-1.5" style={{ color: "hsl(28 30% 35%)" }}>
                        <span className="mt-0.5">•</span> {sub}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* RPG Roles */}
        <div
          className="rounded-2xl p-6 border-2 mb-10"
          style={{ background: "linear-gradient(135deg, hsl(270 40% 50% / 0.06), hsl(270 40% 50% / 0.02))", borderColor: "hsl(270 40% 50% / 0.3)" }}
        >
          <h2 className="text-xl font-bold mb-5 flex items-center gap-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(270 40% 35%)" }}>
            <Swords className="w-5 h-5" />
            Peran RPG & Kekuatan
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {roles.map((role) => (
              <div key={role.name} className="rounded-xl p-4 border-2 text-center"
                style={{ background: `${role.color}08`, borderColor: `${role.color}40` }}>
                <div className="text-3xl mb-2">{role.icon}</div>
                <h3 className="font-bold text-sm mb-1" style={{ color: role.color }}>{role.name}</h3>
                <p className="text-xs leading-relaxed" style={{ color: "hsl(28 30% 38%)" }}>{role.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Admin Features */}
        <div
          className="rounded-2xl p-6 border-2 mb-10"
          style={{ background: "linear-gradient(135deg, hsl(43 96% 50% / 0.06), hsl(43 96% 50% / 0.02))", borderColor: "hsl(43 96% 50% / 0.3)" }}
        >
          <h2 className="text-xl font-bold mb-5 flex items-center gap-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(38 90% 35%)" }}>
            <Shield className="w-5 h-5" />
            Fitur Admin / Guru
          </h2>
          <div className="space-y-3">
            {adminFeatures.map((feat, i) => (
              <div key={i} className="flex items-start gap-3 rounded-xl px-4 py-3"
                style={{ background: i % 2 === 0 ? "hsl(38 55% 97%)" : "hsl(38 50% 94%)" }}>
                <span className="text-xl flex-shrink-0">{feat.icon}</span>
                <div>
                  <h4 className="font-bold text-sm" style={{ color: "hsl(28 50% 18%)" }}>{feat.title}</h4>
                  <p className="text-xs mt-0.5" style={{ color: "hsl(28 30% 40%)" }}>{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cloud & Login */}
        <div
          className="rounded-2xl p-6 border-2 mb-10"
          style={{ background: "linear-gradient(135deg, hsl(200 70% 50% / 0.08), hsl(200 70% 50% / 0.03))", borderColor: "hsl(200 70% 50% / 0.35)" }}
        >
          <h2 className="text-xl font-bold mb-5 flex items-center gap-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(200 70% 40%)" }}>
            <Cloud className="w-5 h-5" />
            Sistem Akun & Penyimpanan
          </h2>
          <div className="space-y-3">
            {cloudFeatures.map((feat, i) => (
              <div key={i} className="flex items-start gap-3 rounded-xl px-4 py-3"
                style={{ background: i % 2 === 0 ? "hsl(200 40% 97%)" : "hsl(200 35% 94%)" }}>
                <span className="text-xl flex-shrink-0">{feat.icon}</span>
                <div>
                  <h4 className="font-bold text-sm" style={{ color: "hsl(28 50% 18%)" }}>{feat.title}</h4>
                  <p className="text-xs mt-0.5" style={{ color: "hsl(28 30% 40%)" }}>{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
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
              Kerjasama tim adalah kunci! Pastikan semua anggota hadir untuk bonus XP. 
              Pilih peran RPG yang tepat untuk setiap anggota — kombinasi Tank, Support, dan DPS yang seimbang 
              menghasilkan kekuatan guild terbaik. Semangat, Petualang! ⚔️
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
