import { useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { toggleBgm, isBgmPlaying } from "@/lib/sounds";

export default function BgmToggle() {
  const [playing, setPlaying] = useState(isBgmPlaying);

  const handleToggle = () => {
    const nowPlaying = toggleBgm();
    setPlaying(nowPlaying);
  };

  return (
    <button
      onClick={handleToggle}
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-3 py-2 rounded-full border-2 shadow-lg transition-all hover:scale-105 active:scale-95 text-xs font-bold"
      style={{
        background: playing
          ? "linear-gradient(135deg, hsl(148 60% 38%), hsl(148 60% 28%))"
          : "hsl(28 50% 20%)",
        borderColor: "hsl(43 96% 50%)",
        color: "hsl(43 96% 70%)",
      }}
      title={playing ? "Matikan musik" : "Nyalakan musik"}
    >
      {playing ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
      <span className="hidden sm:inline">{playing ? "♫ ON" : "♫ OFF"}</span>
    </button>
  );
}
