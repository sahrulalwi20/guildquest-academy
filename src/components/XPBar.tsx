import { Star, TrendingUp } from "lucide-react";

interface XPBarProps {
  level: number;
  currentXP: number;
  maxXP: number;
  guildName?: string;
}

export default function XPBar({ level, currentXP, maxXP, guildName = "Kelas Pahlawan" }: XPBarProps) {
  const percent = Math.min((currentXP / maxXP) * 100, 100);

  return (
    <div
      className="rounded-2xl p-5 border-2"
      style={{
        background: "linear-gradient(135deg, hsl(28 50% 18%), hsl(28 45% 26%))",
        borderColor: "hsl(43 96% 50%)",
        boxShadow: "0 8px 32px hsl(28 50% 10% / 0.3), inset 0 1px 0 hsl(43 96% 50% / 0.2)",
      }}
    >
      <div className="flex items-center justify-between mb-3">
        {/* Level badge */}
        <div className="flex items-center gap-3">
          <div
            className="w-14 h-14 rounded-full flex flex-col items-center justify-center border-3 font-bold"
            style={{
              background: "linear-gradient(135deg, hsl(43 96% 50%), hsl(38 90% 38%))",
              border: "3px solid hsl(43 96% 70%)",
              boxShadow: "0 0 20px hsl(43 96% 50% / 0.5)",
            }}
          >
            <span className="text-xs font-bold" style={{ color: "hsl(28 50% 14%)", fontFamily: "Cinzel, serif" }}>LVL</span>
            <span className="text-xl font-black" style={{ color: "hsl(28 50% 14%)", fontFamily: "Cinzel, serif", lineHeight: 1 }}>{level}</span>
          </div>
          <div>
            <p className="text-xs font-semibold" style={{ color: "hsl(43 96% 70%)" }}>Guild</p>
            <p className="font-bold text-base" style={{ color: "hsl(43 96% 90%)", fontFamily: "Cinzel, serif" }}>{guildName}</p>
          </div>
        </div>

        {/* XP count */}
        <div className="text-right">
          <p className="text-xs font-semibold" style={{ color: "hsl(43 96% 70%)" }}>Guild XP</p>
          <p className="font-black text-xl" style={{ color: "hsl(43 96% 90%)", fontFamily: "Cinzel, serif" }}>
            {currentXP.toLocaleString()}<span className="text-sm font-normal opacity-60">/{maxXP.toLocaleString()}</span>
          </p>
        </div>
      </div>

      {/* XP bar */}
      <div className="xp-bar-track relative">
        <div
          className="xp-bar-fill"
          style={{ width: `${percent}%` }}
        >
          {percent > 15 && (
            <span className="text-xs font-bold" style={{ color: "hsl(28 50% 14%)" }}>{Math.round(percent)}%</span>
          )}
        </div>
        {/* Shine overlay */}
        <div
          className="absolute top-0.5 left-1 right-1 h-2 rounded-full opacity-30"
          style={{ background: "linear-gradient(90deg, transparent, white, transparent)" }}
        />
      </div>

      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-1">
          <Star className="w-3.5 h-3.5" style={{ color: "hsl(43 96% 70%)" }} fill="hsl(43 96% 70%)" />
          <span className="text-xs font-semibold" style={{ color: "hsl(43 96% 70%)" }}>
            {maxXP - currentXP} XP lagi untuk naik level!
          </span>
        </div>
        <div className="flex items-center gap-1">
          <TrendingUp className="w-3.5 h-3.5" style={{ color: "hsl(148 60% 60%)" }} />
          <span className="text-xs font-semibold" style={{ color: "hsl(148 60% 60%)" }}>Terus berjuang!</span>
        </div>
      </div>
    </div>
  );
}
