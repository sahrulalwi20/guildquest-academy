import { Link } from "react-router-dom";
import { Home, Heart, Star } from "lucide-react";

export default function Closing() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center py-16 px-4 relative overflow-hidden"
      style={{ background: "linear-gradient(160deg, hsl(28 50% 16%), hsl(218 75% 22%) 60%, hsl(28 50% 20%))" }}
    >
      {/* Stars bg */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full animate-sparkle"
            style={{
              width: Math.random() * 5 + 2 + "px",
              height: Math.random() * 5 + 2 + "px",
              background: "hsl(43 96% 80%)",
              top: Math.random() * 100 + "%",
              left: Math.random() * 100 + "%",
              animationDelay: Math.random() * 3 + "s",
              opacity: Math.random() * 0.6 + 0.2,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-2xl w-full text-center">
        {/* Trophy */}
        <div className="text-8xl mb-6 animate-float">🏆</div>

        {/* Title */}
        <h1
          className="text-4xl sm:text-5xl font-black mb-4 animate-slide-up"
          style={{ fontFamily: "Cinzel, serif", color: "hsl(43 96% 70%)", textShadow: "0 0 40px hsl(43 96% 50% / 0.5)" }}
        >
          Terima Kasih!
        </h1>

        <h2
          className="text-xl sm:text-2xl font-bold mb-6 animate-slide-up"
          style={{ color: "hsl(43 60% 85%)", animationDelay: "0.1s" }}
        >
          Petualangan Guild Kelas Telah Selesai
        </h2>

        {/* Divider */}
        <div className="guild-divider max-w-xs mx-auto mb-8" />

        {/* Thank you card */}
        <div
          className="rounded-3xl p-8 mb-8 animate-slide-up border-2 text-left"
          style={{
            background: "hsl(38 50% 98% / 0.08)",
            borderColor: "hsl(43 96% 50% / 0.3)",
            backdropFilter: "blur(10px)",
            animationDelay: "0.2s",
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              { icon: "👩‍🏫", title: "Terima Kasih Guru", desc: "Atas bimbingan dan dedikasi dalam menciptakan pengalaman belajar yang menyenangkan!" },
              { icon: "👦", title: "Terima Kasih Siswa", desc: "Atas semangat dan partisipasi dalam setiap misi yang telah diselesaikan bersama!" },
              { icon: "👨‍👩‍👧", title: "Terima Kasih Orang Tua", desc: "Atas dukungan dan kepercayaan yang diberikan kepada kami!" },
              { icon: "🏫", title: "Terima Kasih Instansi", desc: "Atas dukungan dan fasilitas yang memungkinkan terciptanya Guild Kelas ini!" },
            ].map((item) => (
              <div key={item.title} className="flex gap-3">
                <span className="text-3xl flex-shrink-0">{item.icon}</span>
                <div>
                  <p className="font-bold text-sm mb-1" style={{ fontFamily: "Cinzel, serif", color: "hsl(43 96% 80%)" }}>{item.title}</p>
                  <p className="text-xs leading-relaxed" style={{ color: "hsl(43 40% 70%)" }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stars rating */}
        <div className="flex justify-center gap-3 mb-8 animate-slide-up" style={{ animationDelay: "0.3s" }}>
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className="w-8 h-8 animate-sparkle"
              style={{ color: "hsl(43 96% 60%)", animationDelay: `${i * 0.15}s` }}
              fill="hsl(43 96% 60%)"
            />
          ))}
        </div>

        {/* Quote */}
        <blockquote
          className="text-lg font-bold italic mb-8 animate-slide-up"
          style={{ color: "hsl(43 60% 80%)", animationDelay: "0.35s" }}
        >
          "Belajar itu petualangan tanpa akhir. Teruslah berjuang, Petualang! ⚔️"
        </blockquote>

        {/* Buttons */}
        <div className="flex flex-wrap gap-4 justify-center animate-slide-up" style={{ animationDelay: "0.4s" }}>
          <Link to="/" className="btn-gold px-8 py-3 flex items-center gap-2">
            <Home className="w-5 h-5" /> Kembali ke Beranda
          </Link>
          <Link to="/markas" className="btn-emerald px-8 py-3 flex items-center gap-2">
            ⚔️ Lanjut Berpetualang
          </Link>
        </div>

        {/* Footer credit */}
        <div className="mt-12 flex items-center justify-center gap-2" style={{ color: "hsl(43 40% 55%)" }}>
          <Heart className="w-4 h-4" fill="currentColor" />
          <p className="text-sm">Dibuat dengan penuh semangat untuk dunia pendidikan Indonesia</p>
          <Heart className="w-4 h-4" fill="currentColor" />
        </div>
        <p className="text-xs mt-2" style={{ color: "hsl(43 30% 45%)" }}>
          Guild Kelas RPG © 2025 — Gim Edukasi Interaktif
        </p>
      </div>
    </div>
  );
}
