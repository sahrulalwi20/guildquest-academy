import { useState } from "react";
import SuccessModal from "@/components/SuccessModal";
import RoleBadge from "@/components/RoleBadge";
import { useXP } from "@/context/XPContext";
import { useGameData } from "@/context/GameDataContext";
import { getGenderAvatar } from "@/lib/avatar";
import { RotateCcw } from "lucide-react";

type Zone = "unassigned" | "present" | "absent";

interface MemberState {
  id: number;
  zone: Zone;
}

export default function ActivityA() {
  const { students, saveAttendance } = useGameData();

  const [members, setMembers] = useState<MemberState[]>(
    students.map((m) => ({ id: m.id, zone: "unassigned" as Zone }))
  );
  const [dragId, setDragId] = useState<number | null>(null);
  const [overZone, setOverZone] = useState<Zone | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showBonus, setShowBonus] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [xpPopups, setXpPopups] = useState<{ id: number; key: number }[]>([]);

  const getMember = (id: number) => students.find((m) => m.id === id)!;
  const inZone = (zone: Zone) => members.filter((m) => m.zone === zone);

  const { addXP } = useXP();

  const handleDrop = (zone: Zone) => {
    if (dragId === null || submitted) return;
    const prevZone = members.find((m) => m.id === dragId)?.zone;
    setMembers((prev) => prev.map((m) => (m.id === dragId ? { ...m, zone } : m)));

    // +10 XP when dragging TO present (not if already present)
    if (zone === "present" && prevZone !== "present") {
      addXP(null, 10);
      setXpPopups((prev) => [...prev, { id: dragId, key: Date.now() }]);
      setTimeout(() => setXpPopups((prev) => prev.slice(1)), 1200);
    }

    setDragId(null);
    setOverZone(null);
  };

  const allAssigned = members.every((m) => m.zone !== "unassigned");

  const handleSubmit = () => {
    if (!allAssigned || submitted) return;
    const present = inZone("present").map((m) => m.id);
    const absent = inZone("absent").map((m) => m.id);
    saveAttendance(present, absent);
    addXP("absensi", 30);
    setSubmitted(true);

    // Bonus if all present
    if (absent.length === 0 && present.length === students.length) {
      setTimeout(() => {
        addXP(null, 50);
        setShowBonus(true);
        setTimeout(() => setShowBonus(false), 3000);
      }, 600);
    }

    setShowSuccess(true);
  };

  const handleReset = () => {
    setMembers(students.map((m) => ({ id: m.id, zone: "unassigned" as Zone })));
    setSubmitted(false);
  };

  return (
    <div className="min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8 animate-slide-up">
          <div className="text-5xl mb-2 animate-float">📋</div>
          <h1 className="text-3xl font-black mb-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
            Misi Absensi
          </h1>
          <p className="text-base" style={{ color: "hsl(28 30% 40%)" }}>
            Seret nama anggota ke kotak yang sesuai, Petualang! 🐉
          </p>
          <p className="text-xs mt-1 font-semibold" style={{ color: "hsl(148 60% 38%)" }}>
            +10 XP setiap anggota masuk zona Hadir!
          </p>
          <div className="flex items-center justify-center gap-4 mt-3">
            <span className="badge-gold">{inZone("present").length} Hadir</span>
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
              style={{ background: "hsl(0 80% 55% / 0.12)", border: "1.5px solid hsl(0 80% 55%)", color: "hsl(0 80% 45%)" }}>
              {inZone("absent").length} Izin/Sakit
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
              style={{ background: "hsl(218 75% 52% / 0.12)", border: "1.5px solid hsl(218 75% 52%)", color: "hsl(218 75% 40%)" }}>
              {inZone("unassigned").length} Belum
            </span>
          </div>
        </div>

        {/* XP popups */}
        {xpPopups.map((p) => (
          <div key={p.key} className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-fade-in pointer-events-none"
            style={{ animation: "floatUp 1.2s ease-out forwards" }}>
            <span className="text-lg font-black" style={{ color: "hsl(43 96% 50%)", textShadow: "0 2px 8px hsl(28 50% 10% / 0.5)" }}>+10 XP ⚡</span>
          </div>
        ))}

        {/* Bonus popup */}
        {showBonus && (
          <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
            <div className="animate-bounce-in rounded-3xl p-8 text-center"
              style={{ background: "linear-gradient(135deg, hsl(43 96% 50%), hsl(38 90% 38%))", boxShadow: "0 0 60px hsl(43 96% 50% / 0.6)" }}>
              <div className="text-5xl mb-3">🏆</div>
              <h2 className="text-2xl font-black mb-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 10%)" }}>
                Bonus Ketahanan Guild!
              </h2>
              <p className="text-lg font-bold" style={{ color: "hsl(28 50% 14%)" }}>+50 XP Bonus! Semua anggota hadir! 🎉</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Unassigned pool */}
          <div className="lg:col-span-1">
            <div className="parchment-card">
              <h2 className="font-bold text-base mb-4 flex items-center gap-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
                👥 Daftar Anggota
              </h2>
              <div
                className={`drop-zone min-h-64 guild-scroll ${overZone === "unassigned" ? "over" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setOverZone("unassigned"); }}
                onDragLeave={() => setOverZone(null)}
                onDrop={() => handleDrop("unassigned")}
              >
                <div className="flex flex-col gap-2">
                  {inZone("unassigned").map(({ id }) => {
                    const m = getMember(id);
                    return (
                      <div key={id} className="draggable-item" draggable={!submitted}
                        onDragStart={() => setDragId(id)}
                        onDragEnd={() => { setDragId(null); setOverZone(null); }}>
                        <span className="text-xl">{getGenderAvatar(m.gender)}</span>
                        <span className="text-sm flex-1">{m.name}</span>
                        <RoleBadge role={m.role} size="xs" />
                      </div>
                    );
                  })}
                  {inZone("unassigned").length === 0 && (
                    <p className="text-center text-sm py-4" style={{ color: "hsl(148 60% 38%)" }}>
                      ✅ Semua anggota telah dimasukkan!
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Drop zones */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Present zone */}
            <div
              className={`drop-zone present min-h-48 ${overZone === "present" ? "over" : ""}`}
              onDragOver={(e) => { e.preventDefault(); setOverZone("present"); }}
              onDragLeave={() => setOverZone(null)}
              onDrop={() => handleDrop("present")}
            >
              <h2 className="font-bold mb-3 flex items-center gap-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(148 60% 30%)" }}>
                🏰 Hadir di Markas
                <span className="badge-emerald">{inZone("present").length}</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto guild-scroll pr-1">
                {inZone("present").map(({ id }) => {
                  const m = getMember(id);
                  return (
                    <div key={id} className="draggable-item animate-pop whitespace-nowrap"
                      style={{ background: "hsl(148 60% 38% / 0.15)", borderColor: "hsl(148 60% 38%)", color: "hsl(28 50% 14%)" }}
                      draggable={!submitted} onDragStart={() => setDragId(id)}
                      onDragEnd={() => { setDragId(null); setOverZone(null); }}>
                      <span>{getGenderAvatar(m.gender)}</span> <span className="text-sm font-semibold truncate flex-1">{m.name}</span>
                      <RoleBadge role={m.role} size="xs" />
                    </div>
                  );
                })}
                {inZone("present").length === 0 && (
                  <p className="col-span-2 text-center py-6 text-sm" style={{ color: "hsl(148 60% 38%)" }}>
                    ⬅️ Seret anggota hadir ke sini
                  </p>
                )}
              </div>
            </div>

            {/* Absent zone */}
            <div
              className={`drop-zone absent min-h-40 ${overZone === "absent" ? "over" : ""}`}
              onDragOver={(e) => { e.preventDefault(); setOverZone("absent"); }}
              onDragLeave={() => setOverZone(null)}
              onDrop={() => handleDrop("absent")}
            >
              <h2 className="font-bold mb-3 flex items-center gap-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(0 80% 45%)" }}>
                🏕️ Misi Luar (Izin/Sakit)
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
                  style={{ background: "hsl(0 80% 55% / 0.12)", border: "1.5px solid hsl(0 80% 55%)", color: "hsl(0 80% 45%)" }}>
                  {inZone("absent").length}
                </span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto guild-scroll pr-1">
                {inZone("absent").map(({ id }) => {
                  const m = getMember(id);
                  return (
                    <div key={id} className="draggable-item animate-pop whitespace-nowrap"
                      style={{ background: "hsl(0 80% 55% / 0.12)", borderColor: "hsl(0 80% 55%)", color: "hsl(28 50% 14%)" }}
                      draggable={!submitted} onDragStart={() => setDragId(id)}
                      onDragEnd={() => { setDragId(null); setOverZone(null); }}>
                      <span>{getGenderAvatar(m.gender)}</span> <span className="text-sm font-semibold truncate flex-1">{m.name}</span>
                      <RoleBadge role={m.role} size="xs" />
                    </div>
                  );
                })}
                {inZone("absent").length === 0 && (
                  <p className="col-span-2 text-center py-4 text-sm" style={{ color: "hsl(0 80% 50%)" }}>
                    ⬅️ Seret anggota izin/sakit ke sini
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-4 justify-center mt-8">
          <button onClick={handleReset} className="btn-royal flex items-center gap-2">
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
          <button onClick={handleSubmit} disabled={!allAssigned || submitted}
            className="btn-gold disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:transform-none">
            ✅ Selesaikan Absensi
          </button>
        </div>

        {!allAssigned && !submitted && (
          <p className="text-center mt-3 text-sm" style={{ color: "hsl(0 80% 50%)" }}>
            ⚠️ Masih ada {inZone("unassigned").length} anggota yang belum dimasukkan!
          </p>
        )}
      </div>

      <SuccessModal
        open={showSuccess}
        onClose={() => setShowSuccess(false)}
        title="Absensi Selesai! 📋"
        message={`${inZone("present").length} anggota hadir, ${inZone("absent").length} sedang misi luar. Kerja bagus, Petualang!`}
        xp={30}
      />

      <style>{`
        @keyframes floatUp {
          0% { opacity: 1; transform: translate(-50%, 0); }
          100% { opacity: 0; transform: translate(-50%, -60px); }
        }
      `}</style>
    </div>
  );
}
