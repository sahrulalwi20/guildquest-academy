import { useEffect } from "react";
import { Star } from "lucide-react";
import Confetti from "@/components/Confetti";
import { useXP } from "@/context/XPContext";

interface SuccessModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  xp?: number;
}

export default function SuccessModal({
  open,
  onClose,
  title = "Misi Berhasil! 🎉",
  message = "Kamu telah menyelesaikan aktivitas dengan gemilang!",
  xp = 50,
}: SuccessModalProps) {
  const { justLeveledUp, clearLevelUp } = useXP();

  useEffect(() => {
    if (open) {
      const timer = setTimeout(onClose, 5000);
      return () => clearTimeout(timer);
    }
  }, [open, onClose]);

  useEffect(() => {
    if (!open && justLeveledUp) {
      clearLevelUp();
    }
  }, [open, justLeveledUp, clearLevelUp]);

  if (!open) return null;

  return (
    <>
      <Confetti active={open} intensity={justLeveledUp ? "epic" : "normal"} />

      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: "hsl(28 50% 10% / 0.75)", backdropFilter: "blur(4px)" }}
        onClick={onClose}
      >
        <div
          className={`relative rounded-3xl p-8 text-center max-w-sm w-full animate-bounce-in ${justLeveledUp ? "animate-level-glow" : ""}`}
          style={{
            background: "linear-gradient(160deg, hsl(38 65% 98%), hsl(38 55% 90%))",
            border: `3px solid ${justLeveledUp ? "hsl(43 96% 60%)" : "hsl(43 96% 50%)"}`,
            boxShadow: "0 0 60px hsl(43 96% 50% / 0.5), 0 20px 60px hsl(28 50% 10% / 0.4)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Sparkles */}
          <div className="absolute -top-4 -left-4 text-3xl animate-sparkle">✨</div>
          <div className="absolute -top-4 -right-4 text-3xl animate-sparkle" style={{ animationDelay: "0.3s" }}>⭐</div>
          <div className="absolute -bottom-3 -left-3 text-2xl animate-sparkle" style={{ animationDelay: "0.6s" }}>🌟</div>
          <div className="absolute -bottom-3 -right-3 text-2xl animate-sparkle" style={{ animationDelay: "0.9s" }}>✨</div>

          {/* Trophy */}
          <div className="flex justify-center mb-4">
            <div
              className="w-24 h-24 rounded-full flex items-center justify-center text-5xl animate-float"
              style={{ background: "linear-gradient(135deg, hsl(43 96% 50%), hsl(38 90% 38%))", boxShadow: "0 8px 30px hsl(43 96% 50% / 0.5)" }}
            >
              {justLeveledUp ? "⬆️" : "🏆"}
            </div>
          </div>

          {/* Level up banner */}
          {justLeveledUp && (
            <div
              className="mb-3 inline-flex items-center gap-2 rounded-full px-5 py-1.5 font-bold text-sm animate-bounce-in"
              style={{
                background: "linear-gradient(90deg, hsl(270 60% 55%), hsl(43 96% 50%))",
                color: "white",
                boxShadow: "0 4px 20px hsl(270 60% 55% / 0.4)",
                animationDelay: "0.3s",
              }}
            >
              🎊 LEVEL UP! 🎊
            </div>
          )}

          <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 14%)" }}>
            {title}
          </h2>
          <p className="text-base mb-5" style={{ color: "hsl(28 30% 35%)" }}>{message}</p>

          {/* XP reward */}
          <div
            className="inline-flex items-center gap-2 rounded-full px-6 py-2 font-bold text-lg mb-5"
            style={{
              background: "linear-gradient(90deg, hsl(148 60% 38%), hsl(43 96% 50%))",
              color: "white",
              boxShadow: "0 4px 14px hsl(148 60% 38% / 0.4)",
            }}
          >
            <Star className="w-5 h-5" fill="currentColor" />
            +{xp} XP diperoleh!
          </div>

          <div className="flex gap-2 justify-center">
            <button
              onClick={onClose}
              className="btn-gold text-base px-8 py-2.5"
            >
              Lanjut! ⚔️
            </button>
          </div>

          <p className="text-xs mt-3" style={{ color: "hsl(28 30% 50%)" }}>Menutup otomatis dalam 5 detik...</p>
        </div>
      </div>
    </>
  );
}
