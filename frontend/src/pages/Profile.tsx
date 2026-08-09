import { User, Building2, Star, BookOpen } from "lucide-react";
import creatorPhoto from "@/assets/alwi.jpg";
import logoSdnPule from "@/assets/logo-sdn-pule.png";
import logoAS from "@/assets/logo-artificial-skyline.png";

export default function Profile() {
  return (
    <div className="min-h-screen py-10">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-10 animate-slide-up">
          <div className="text-5xl mb-2 animate-float">🧙</div>
          <h1 className="text-3xl font-black mb-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
            Profil Kreator
          </h1>
          <p style={{ color: "hsl(28 30% 45%)" }}>Sang Pencipta Guild Kelas</p>
          <div className="guild-divider max-w-xs mx-auto mt-4" />
        </div>

        {/* Profile card */}
        <div
          className="rounded-3xl overflow-hidden border-2 animate-slide-up"
          style={{
            background: "linear-gradient(160deg, hsl(38 65% 98%), hsl(38 50% 90%))",
            borderColor: "hsl(43 96% 50%)",
            boxShadow: "0 8px 40px hsl(43 96% 50% / 0.2), 0 20px 60px hsl(28 50% 14% / 0.12)",
          }}
        >
          {/* Banner */}
          <div
            className="h-32 relative flex items-end"
            style={{ background: "linear-gradient(135deg, hsl(28 50% 18%), hsl(218 75% 30%))" }}
          >
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(10)].map((_, i) => (
                <div
                  key={i}
                  className="absolute rounded-full animate-sparkle"
                  style={{
                    width: 4, height: 4,
                    background: "hsl(43 96% 70%)",
                    top: Math.random() * 100 + "%",
                    left: Math.random() * 100 + "%",
                    animationDelay: Math.random() * 2 + "s",
                    opacity: 0.6,
                  }}
                />
              ))}
            </div>
            {/* School logo */}
            <div className="absolute top-3 left-4">
              <img src={logoSdnPule} alt="SDN Pule 1" className="h-24 w-auto object-contain drop-shadow-lg" />
            </div>
            {/* Stars decoration */}
            <div className="absolute top-4 right-6 flex gap-1">
              {[1,2,3,4,5].map((s) => (
                <Star key={s} className="w-4 h-4" fill="hsl(43 96% 70%)" style={{ color: "hsl(43 96% 70%)" }} />
              ))}
            </div>
          </div>

          {/* Avatar */}
          <div className="px-8 pb-8 relative">
            <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-end">
              {/* Photo placeholder */}
              <div
                className="-mt-14 rounded-2xl overflow-hidden flex-shrink-0"
                style={{
                  width: 120, height: 120,
                  border: "4px solid hsl(43 96% 50%)",
                  boxShadow: "0 4px 20px hsl(43 96% 50% / 0.4)",
                }}
              >
                <img
                  src={creatorPhoto}
                  alt="Foto Kreator - Mukhamad Agus Sahrul Alwi, S.Pd"
                  className="w-full h-full object-cover"
                  style={{ objectPosition: "center 20%" }}
                />
              </div>

              <div className="pt-4 sm:pt-0 sm:pb-2">
                <h2 className="text-2xl font-black" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
                  Mukhamad Agus Sahrul Alwi, S.Pd
                </h2>
                <p className="text-sm font-semibold mt-1 flex items-center gap-2" style={{ color: "hsl(218 75% 45%)" }}>
                  <Building2 className="w-4 h-4" />
                  SDN Pule 1 Kec. Kandat
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className="badge-gold">⚔️ Guild Master</span>
                  <span className="badge-emerald">📚 Pendidik</span>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="guild-divider mt-6" />

            {/* Info grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
              {[
                { icon: "🎓", label: "Jabatan", value: "Guru Kelas 3" },
                { icon: "🏫", label: "Instansi", value: "SDN Pule 1 Kec. Kandat" },
                { icon: "📍", label: "Lokasi", value: "Kediri, Jawa Timur" },
                { icon: "📅", label: "Tahun Pembuatan", value: "2026" },
              ].map((info) => (
                <div
                  key={info.label}
                  className="rounded-xl p-4 border-2"
                  style={{ background: "hsl(38 55% 95%)", borderColor: "hsl(38 40% 82%)" }}
                >
                  <p className="text-xl mb-1">{info.icon}</p>
                  <p className="text-xs font-semibold" style={{ color: "hsl(28 30% 50%)" }}>{info.label}</p>
                  <p className="font-bold text-sm" style={{ color: "hsl(28 50% 22%)" }}>{info.value}</p>
                </div>
              ))}
            </div>

            {/* Message */}
            <div
              className="mt-6 rounded-2xl p-5 border-2"
              style={{ background: "hsl(218 75% 52% / 0.06)", borderColor: "hsl(218 75% 52% / 0.3)" }}
            >
              <p className="font-bold mb-2 flex items-center gap-2" style={{ color: "hsl(218 75% 40%)" }}>
                <BookOpen className="w-4 h-4" /> Pesan dari Kreator
              </p>
              <p className="text-sm leading-relaxed" style={{ color: "hsl(28 40% 35%)" }}>
                "Aplikasi ini dibuat dengan sepenuh hati untuk membantu kegiatan belajar-mengajar menjadi lebih menyenangkan dan interaktif. Semoga Guild Kelas bisa membuat anak-anak semakin semangat belajar! ⚔️🌟"
              </p>
            </div>

            {/* Credits */}
            <div className="guild-divider mt-6" />
            <div className="mt-6">
              <p className="font-bold text-center mb-4" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
                ⚙️ Credits
              </p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Developed by", value: "Lovable", href: "https://lovable.dev" },
                  { label: "Deployed via", value: "Vercel", href: "https://vercel.com" },
                  { label: "Audio by", value: "Suno", href: "https://suno.com/s/067Z9sCTegkgMdpo" },
                  { label: "Graphics by", value: "Lovable & Gemini AI", href: "https://lovable.dev" },
                ].map((c) => (
                  <a
                    key={c.label}
                    href={c.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl p-3 border text-center block transition-transform hover:scale-105"
                    style={{ background: "hsl(38 55% 95%)", borderColor: "hsl(38 40% 82%)" }}
                  >
                    <p className="text-xs font-semibold" style={{ color: "hsl(28 30% 50%)" }}>{c.label}</p>
                    <p className="font-bold text-sm mt-1" style={{ color: "hsl(28 50% 22%)" }}>{c.value}</p>
                  </a>
                ))}
              </div>

              {/* Supported by */}
              <div className="mt-4">
                <p className="text-xs font-semibold text-center mb-3" style={{ color: "hsl(28 30% 50%)" }}>
                  Supported by
                </p>
                <div className="flex justify-center items-center gap-6">
                  <a href="https://www.instagram.com/sdnpule2/" target="_blank" rel="noopener noreferrer" className="transition-transform hover:scale-110">
                    <img src={logoSdnPule} alt="SDN Pule 1 Kec. Kandat" className="h-16 w-auto object-contain" />
                  </a>
                  <a href="https://www.youtube.com/@artificial.skyline" target="_blank" rel="noopener noreferrer" className="transition-transform hover:scale-110">
                    <img src={logoAS} alt="Artificial Skyline" className="h-16 w-auto object-contain" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
