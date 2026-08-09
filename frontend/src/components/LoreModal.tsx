import { useState, useEffect, useCallback, useRef } from "react";
import { X, ChevronRight } from "lucide-react";
import { playTypeSound } from "@/lib/sounds";
import { getTeacherProfile } from "@/hooks/useTeacherProfile";

function buildLoreParagraphs() {
  const { school, district } = getTeacherProfile();
  const d = district || "Kandat";
  const s = school || "SDN Pule 1";

  return [
    `Di balik tenangnya Lembah ${d}, dunia manusia diam-diam diawasi oleh ancaman yang tak kasat mata. Shadow of Ignorance (Bayangan Kebodohan) dan Legion of Laziness (Legiun Kemalasan) terus mengirimkan monster-monster mereka setiap hari untuk meredupkan cahaya ilmu pengetahuan.`,
    `Namun, harapan itu belum padam. Di sebuah tempat yang dari luar hanya terlihat seperti ruang kelas biasa di ${s}, bersembunyi sebuah markas rahasia. Tempat itu dikenal sebagai... Class of Guild.`,
    "Kalian bukanlah murid biasa. Kalian adalah pahlawan terpilih yang dipanggil oleh Guild Master untuk mempertahankan markas ini. Untuk memenangkan peperangan panjang ini, Guild Master telah membagi kalian ke dalam tiga takdir mulia:",
    "⚔️ Barisan Penyerang (DPS): Para kesatria berpedang tajam yang menggunakan ketajaman logika dan nilai tugas mereka untuk mengoyak pertahanan monster harian.",
    "🛡️ Benteng Markas (Tanker): Para pelindung tangguh. Saat monster membalas dendam dan menyerang balik, perisai baja kalianlah yang akan berdiri di garis depan agar markas kita tidak hancur.",
    "🪄 Penyihir Pendukung (Support): Para penjaga keseimbangan. Kalian adalah pahlawan serbabisa yang tak hanya menyumbang serangan magis, tetapi juga memperkuat dinding perisai teman-teman kalian saat mereka mulai kelelahan.",
    "Setiap kehadiranmu di markas adalah energi. Setiap tugas yang kamu kerjakan adalah tebasan pedang. Dan setiap jadwal piket yang kamu selesaikan adalah mantra pelindung.",
    "Senin hingga Jumat, kita akan memukul mundur pasukan perintis mereka. Dan saat hari Sabtu tiba... bersiaplah, karena Titan raksasa akan datang membawa badai.",
    "Senjata kalian sudah ditempa. Buku mantra kalian sudah terbuka. Pertanyaannya... apakah kalian siap melindungi markas ini, Pahlawan?",
  ];
}

interface LoreModalProps {
  open: boolean;
  onClose: () => void;
}

export default function LoreModal({ open, onClose }: LoreModalProps) {
  const [paragraphs] = useState(() => buildLoreParagraphs());
  const [visibleLines, setVisibleLines] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const allRevealed = visibleLines >= paragraphs.length && !isTyping;

  useEffect(() => {
    if (!open) {
      setVisibleLines(0);
      setTypedText("");
      setIsTyping(false);
      return;
    }
    // Start first line
    setIsTyping(true);
    setVisibleLines(0);
    setTypedText("");
  }, [open]);

  // Typewriter effect for current line
  useEffect(() => {
    if (!open || !isTyping) return;
    if (visibleLines >= paragraphs.length) {
      setIsTyping(false);
      return;
    }

    const fullText = paragraphs[visibleLines];
    if (typedText.length >= fullText.length) {
      // Line done, move to next after a short pause
      const timeout = setTimeout(() => {
        setVisibleLines((v) => v + 1);
        setTypedText("");
      }, 400);
      return () => clearTimeout(timeout);
    }

    const speed = 18;
    const timeout = setTimeout(() => {
      setTypedText(fullText.slice(0, typedText.length + 1));
      // Play type sound every 3rd character to avoid overwhelming
      if (typedText.length % 3 === 0) {
        try { playTypeSound(); } catch (_) {}
      }
    }, speed);
    return () => clearTimeout(timeout);
  }, [open, isTyping, visibleLines, typedText]);

  const handleSkip = useCallback(() => {
    if (isTyping) {
      // Skip to all revealed
      setVisibleLines(paragraphs.length);
      setTypedText("");
      setIsTyping(false);
    }
  }, [isTyping]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 animate-fade-in"
        style={{ background: "rgba(0,0,0,0.85)" }}
        onClick={handleSkip}
      />

      {/* Modal */}
      <div
        className="relative z-10 w-full max-w-2xl max-h-[90vh] mx-4 rounded-2xl overflow-hidden animate-scale-in flex flex-col"
        style={{
          background: "linear-gradient(170deg, hsl(28 40% 14%), hsl(28 35% 10%) 60%, hsl(28 30% 8%))",
          border: "2px solid hsl(43 96% 50% / 0.4)",
          boxShadow: "0 0 80px hsl(43 96% 50% / 0.15), inset 0 0 60px hsl(28 40% 8% / 0.5)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-2">
          <h2
            className="text-xl font-black tracking-wide"
            style={{ fontFamily: "Cinzel, serif", color: "hsl(43 96% 70%)" }}
          >
            📜 Asal Mula Guild
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg transition-colors"
            style={{ color: "hsl(43 40% 60%)" }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Divider */}
        <div className="mx-6 h-px" style={{ background: "linear-gradient(90deg, transparent, hsl(43 96% 50% / 0.4), transparent)" }} />

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 custom-scrollbar">
          {paragraphs.map((para, i) => {
            if (i > visibleLines) return null;
            const isCurrentLine = i === visibleLines && isTyping;
            const text = isCurrentLine ? typedText : i < visibleLines ? para : "";
            if (!text) return null;

            const isHighlight = para.startsWith("⚔️") || para.startsWith("🛡️") || para.startsWith("🪄");
            const isCallout = i === 1; // "Class of Guild" line

            return (
              <p
                key={i}
                className={`text-sm sm:text-base leading-relaxed ${i < visibleLines ? "animate-fade-in" : ""}`}
                style={{
                  color: isCallout
                    ? "hsl(43 96% 75%)"
                    : isHighlight
                    ? "hsl(43 60% 80%)"
                    : "hsl(30 20% 70%)",
                  fontWeight: isCallout || isHighlight ? 600 : 400,
                  fontStyle: isCallout ? "italic" : "normal",
                  paddingLeft: isHighlight ? "0.75rem" : 0,
                  borderLeft: isHighlight ? "3px solid hsl(43 96% 50% / 0.3)" : "none",
                }}
              >
                {text}
                {isCurrentLine && (
                  <span
                    className="inline-block w-0.5 h-4 ml-0.5 align-text-bottom"
                    style={{
                      background: "hsl(43 96% 70%)",
                      animation: "pulse 1s cubic-bezier(0.4,0,0.6,1) infinite",
                    }}
                  />
                )}
              </p>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 flex items-center justify-between">
          {isTyping && (
            <button
              onClick={handleSkip}
              className="text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
              style={{ color: "hsl(43 40% 60%)", background: "hsl(43 96% 50% / 0.1)" }}
            >
              Lewati ▸▸
            </button>
          )}
          {!isTyping && <div />}
          {allRevealed && (
            <button
              onClick={onClose}
              className="btn-gold text-sm px-6 py-2.5 inline-flex items-center gap-2 animate-fade-in"
            >
              ⚔️ Aku Siap!
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
