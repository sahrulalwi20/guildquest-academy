import { useState } from "react";
import SuccessModal from "@/components/SuccessModal";
import { useXP } from "@/context/XPContext";
import { useGameData } from "@/context/GameDataContext";
import { ScrollText, RotateCcw, Swords } from "lucide-react";

interface QuestField {
  id: string;
  before: string;
  placeholder: string;
  after?: string;
  type?: "text" | "number" | "select";
  options?: string[];
}

const questFields: QuestField[] = [
  { id: "subject", before: "Hari ini Guild berhasil menyelesaikan misi pelajaran", placeholder: "Nama Pelajaran", after: "." },
  { id: "avg", before: "Nilai rata-rata guild pada misi ini adalah", placeholder: "Nilai (0-100)", after: ".", type: "number" },
  { id: "teacher", before: "Misi dipimpin oleh Guru Agung bernama", placeholder: "Nama Guru", after: "." },
  { id: "mood", before: "Semangat guild hari ini terasa", placeholder: "Pilih semangat", after: "!", type: "select", options: ["🔥 Membara", "😊 Baik", "😐 Biasa", "😴 Mengantuk"] },
  { id: "challenge", before: "Bagian misi yang paling menantang adalah", placeholder: "Isi tantangan hari ini", after: "." },
  { id: "next", before: "Misi berikutnya yang akan dilaksanakan adalah", placeholder: "Misi selanjutnya", after: "." },
  { id: "note", before: "Catatan khusus dari Ketua Guild:", placeholder: "Catatan tambahan (opsional)", after: "" },
];

export default function ActivityC() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showCritical, setShowCritical] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [lastDamage, setLastDamage] = useState(0);

  const setValue = (id: string, val: string) => setValues((prev) => ({ ...prev, [id]: val }));

  const requiredFields = questFields.filter((f) => f.id !== "note");
  const allFilled = requiredFields.every((f) => values[f.id]?.trim());

  const { addXP, bossHP, bossMaxHP, damageBoss } = useXP();
  const { saveQuest } = useGameData();

  const hpPercent = (bossHP / bossMaxHP) * 100;
  const hpColor = hpPercent > 50 ? "hsl(0 80% 50%)" : hpPercent > 25 ? "hsl(43 96% 50%)" : "hsl(0 90% 40%)";

  const handleSubmit = () => {
    if (!allFilled) return;
    saveQuest(values);

    // Damage from avg score
    const avgVal = parseInt(values.avg) || 0;
    const damage = Math.min(Math.max(avgVal, 0), 100);
    setLastDamage(damage);

    // Boss damage
    damageBoss(damage);

    // Critical hit effect
    setShaking(true);
    setShowCritical(true);
    setTimeout(() => setShaking(false), 600);
    setTimeout(() => setShowCritical(false), 2000);

    addXP("quest", 50);
    setSubmitted(true);
    setShowSuccess(true);
  };

  const handleReset = () => {
    setValues({});
    setSubmitted(false);
  };

  return (
    <div className="min-h-screen py-10">
      <div className="max-w-3xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8 animate-slide-up">
          <div className="text-5xl mb-2 animate-float">📜</div>
          <h1 className="text-3xl font-black mb-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
            Laporan Quest Harian
          </h1>
          <p className="text-base" style={{ color: "hsl(28 30% 40%)" }}>
            Lengkapi laporan misi dan serang Monster Boss! ⚔️
          </p>
        </div>

        {/* Boss Monster Section */}
        <div className={`rounded-3xl border-2 p-6 mb-8 text-center ${shaking ? "animate-shake" : ""}`}
          style={{
            background: "linear-gradient(160deg, hsl(0 30% 15%), hsl(270 30% 20%))",
            borderColor: "hsl(0 60% 40%)",
            boxShadow: "0 8px 40px hsl(0 60% 20% / 0.3)",
          }}>
          <h2 className="text-lg font-bold mb-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(0 80% 65%)" }}>
            🐲 Monster Boss Mingguan
          </h2>
          <div className="text-7xl mb-4" style={{ filter: bossHP <= 0 ? "grayscale(1) opacity(0.4)" : "none" }}>
            {bossHP <= 0 ? "💀" : "🐲"}
          </div>

          {/* HP Bar */}
          <div className="max-w-sm mx-auto">
            <div className="flex justify-between text-xs font-bold mb-1">
              <span style={{ color: "hsl(0 80% 70%)" }}>HP</span>
              <span style={{ color: "hsl(0 80% 70%)" }}>{bossHP} / {bossMaxHP}</span>
            </div>
            <div className="w-full h-5 rounded-full overflow-hidden" style={{ background: "hsl(0 20% 25%)", border: "2px solid hsl(0 40% 35%)" }}>
              <div className="h-full rounded-full transition-all duration-700"
                style={{ width: `${hpPercent}%`, background: `linear-gradient(90deg, ${hpColor}, hsl(0 80% 60%))`, boxShadow: `0 0 10px ${hpColor}` }} />
            </div>
          </div>

          {/* Critical hit text */}
          {showCritical && (
            <div className="mt-4 animate-bounce-in">
              <span className="text-2xl font-black" style={{ color: "hsl(43 96% 50%)", textShadow: "0 0 20px hsl(43 96% 50% / 0.5)" }}>
                ⚔️ Critical Hit! -{lastDamage} HP!
              </span>
            </div>
          )}

          {bossHP <= 0 && (
            <p className="mt-3 text-sm font-bold" style={{ color: "hsl(148 60% 60%)" }}>
              🏆 Monster telah dikalahkan! Guild menang!
            </p>
          )}
        </div>

        {/* Scroll/Parchment form */}
        <div className="rounded-3xl border-2 overflow-hidden"
          style={{
            background: "linear-gradient(160deg, hsl(38 65% 98%), hsl(38 50% 90%))",
            borderColor: "hsl(38 50% 72%)",
            boxShadow: "0 8px 40px hsl(28 50% 14% / 0.12), inset 0 0 60px hsl(38 40% 88% / 0.5)",
          }}>
          {/* Scroll header */}
          <div className="px-8 py-4 border-b-2 flex items-center gap-3"
            style={{ background: "linear-gradient(90deg, hsl(43 96% 50%), hsl(38 90% 42%))", borderColor: "hsl(38 90% 35%)" }}>
            <ScrollText className="w-6 h-6" style={{ color: "hsl(28 50% 14%)" }} />
            <div>
              <p className="font-black text-base" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 10%)" }}>
                📜 Gulungan Quest Harian
              </p>
              <p className="text-xs font-semibold" style={{ color: "hsl(28 50% 20%)" }}>
                Isi semua kolom lalu serang boss!
              </p>
            </div>
          </div>

          {/* Form body */}
          <div className="px-8 py-8 space-y-6">
            {questFields.map((field, i) => (
              <div key={field.id} className="animate-slide-up" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="flex flex-wrap items-center gap-2 text-base font-semibold" style={{ color: "hsl(28 50% 18%)" }}>
                  <span>{field.before}</span>
                  <span className="inline-flex items-center rounded-xl px-1 py-0.5"
                    style={{ background: "hsl(43 96% 50% / 0.1)", border: "1.5px dashed hsl(43 96% 50%)" }}>
                    {field.type === "select" ? (
                      <select className="quest-input text-sm py-1 px-2 min-w-32"
                        value={values[field.id] || ""} onChange={(e) => setValue(field.id, e.target.value)}
                        disabled={submitted} style={{ background: "transparent", outline: "none", border: "none" }}>
                        <option value="">— pilih —</option>
                        {field.options?.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                    ) : (
                      <input type={field.type || "text"} className="quest-input text-sm py-1 px-3 min-w-40"
                        placeholder={field.placeholder} value={values[field.id] || ""}
                        onChange={(e) => setValue(field.id, e.target.value)} disabled={submitted}
                        style={{ background: "transparent", outline: "none", border: "none" }} />
                    )}
                  </span>
                  {field.after && <span>{field.after}</span>}
                </div>
                {values[field.id] && (
                  <p className="text-xs mt-1 ml-2 font-semibold animate-fade-in" style={{ color: "hsl(148 60% 38%)" }}>
                    ✅ Terisi: {values[field.id]}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Scroll footer */}
          <div className="px-8 py-4 border-t-2" style={{ background: "hsl(38 45% 88%)", borderColor: "hsl(38 50% 72%)" }}>
            <div className="flex items-center justify-between flex-wrap gap-3">
              <p className="text-sm font-semibold" style={{ color: "hsl(28 40% 40%)" }}>
                {allFilled ? "✅ Semua kolom wajib terisi!" : `⚠️ ${requiredFields.filter((f) => !values[f.id]?.trim()).length} kolom wajib belum diisi`}
              </p>
              <div className="flex gap-3">
                <button onClick={handleReset} className="btn-royal flex items-center gap-2 text-sm px-4 py-2">
                  <RotateCcw className="w-4 h-4" /> Reset
                </button>
                <button onClick={handleSubmit} disabled={!allFilled || submitted}
                  className="btn-gold text-sm px-6 py-2 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2">
                  <Swords className="w-4 h-4" /> Serang Boss!
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Preview summary */}
        {submitted && (
          <div className="mt-8 rounded-2xl p-6 border-2 animate-bounce-in"
            style={{ background: "hsl(148 60% 38% / 0.08)", borderColor: "hsl(148 60% 38%)" }}>
            <h2 className="font-bold mb-4" style={{ fontFamily: "Cinzel, serif", color: "hsl(148 60% 30%)" }}>
              📋 Ringkasan Laporan Quest
            </h2>
            {questFields.map((f) => values[f.id] && (
              <div key={f.id} className="flex gap-2 py-1.5 border-b" style={{ borderColor: "hsl(148 60% 80%)" }}>
                <span className="text-xs font-bold min-w-32" style={{ color: "hsl(148 60% 35%)" }}>{f.placeholder}:</span>
                <span className="text-sm font-semibold" style={{ color: "hsl(28 50% 18%)" }}>{values[f.id]}</span>
              </div>
            ))}
            <p className="mt-3 text-sm font-bold" style={{ color: "hsl(0 80% 50%)" }}>
              ⚔️ Damage ke Boss: -{lastDamage} HP
            </p>
          </div>
        )}
      </div>

      <SuccessModal
        open={showSuccess}
        onClose={() => setShowSuccess(false)}
        title="Quest Terkumpul! 📜⚔️"
        message={`Laporan diserahkan dan Boss terkena ${lastDamage} damage! Kerja luar biasa!`}
        xp={50}
      />

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px) rotate(-1deg); }
          40% { transform: translateX(8px) rotate(1deg); }
          60% { transform: translateX(-6px) rotate(-0.5deg); }
          80% { transform: translateX(6px) rotate(0.5deg); }
        }
        .animate-shake { animation: shake 0.6s ease-in-out; }
      `}</style>
    </div>
  );
}
