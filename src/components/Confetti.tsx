import { useEffect, useState } from "react";

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  rotation: number;
  velocityX: number;
  velocityY: number;
  emoji?: string;
}

const COLORS = [
  "hsl(43 96% 50%)",
  "hsl(148 60% 38%)",
  "hsl(218 75% 52%)",
  "hsl(0 80% 55%)",
  "hsl(270 60% 55%)",
  "hsl(48 100% 72%)",
];

const EMOJIS = ["⭐", "✨", "🌟", "💫", "🎉", "🏆", "⚔️", "🛡️"];

interface ConfettiProps {
  active: boolean;
  intensity?: "normal" | "epic";
}

export default function Confetti({ active, intensity = "normal" }: ConfettiProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!active) {
      setParticles([]);
      return;
    }

    const count = intensity === "epic" ? 60 : 30;
    const newParticles: Particle[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: -10 - Math.random() * 20,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: 6 + Math.random() * 8,
      rotation: Math.random() * 360,
      velocityX: (Math.random() - 0.5) * 4,
      velocityY: 2 + Math.random() * 4,
      emoji: intensity === "epic" && Math.random() > 0.6
        ? EMOJIS[Math.floor(Math.random() * EMOJIS.length)]
        : undefined,
    }));

    setParticles(newParticles);

    const timer = setTimeout(() => setParticles([]), 3000);
    return () => clearTimeout(timer);
  }, [active, intensity]);

  if (particles.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[60] overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute animate-confetti-fall"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            fontSize: p.emoji ? `${p.size * 2}px` : undefined,
            animationDuration: `${1.5 + Math.random() * 2}s`,
            animationDelay: `${Math.random() * 0.5}s`,
            ["--drift" as string]: `${p.velocityX * 40}px`,
            ["--spin" as string]: `${p.rotation + 720}deg`,
          }}
        >
          {p.emoji ? (
            <span>{p.emoji}</span>
          ) : (
            <div
              style={{
                width: p.size,
                height: p.size * 0.6,
                background: p.color,
                borderRadius: 2,
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}
