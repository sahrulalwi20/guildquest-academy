import { useState, useRef } from "react";
import SuccessModal from "@/components/SuccessModal";
import { useXP } from "@/context/XPContext";
import { RotateCcw } from "lucide-react";

const allMembers = [
  { id: 1, name: "Andi Pratama", avatar: "🧙" },
  { id: 2, name: "Budi Santoso", avatar: "⚔️" },
  { id: 3, name: "Citra Lestari", avatar: "🏹" },
  { id: 4, name: "Dina Rahayu", avatar: "🛡️" },
  { id: 5, name: "Eko Wahyudi", avatar: "🔮" },
  { id: 6, name: "Fitri Handayani", avatar: "🌟" },
  { id: 7, name: "Gilang Ramadhan", avatar: "🐉" },
  { id: 8, name: "Hani Putri", avatar: "🌸" },
  { id: 9, name: "Irwan Setiawan", avatar: "🦁" },
  { id: 10, name: "Joko Prasetyo", avatar: "🦊" },
  { id: 11, name: "Kartika Sari", avatar: "🌺" },
  { id: 12, name: "Lukman Hakim", avatar: "🗡️" },
  { id: 13, name: "Maya Anggraini", avatar: "🦋" },
  { id: 14, name: "Nanda Putra", avatar: "🏰" },
  { id: 15, name: "Octa Wulandari", avatar: "⚡" },
  { id: 16, name: "Putra Wijaya", avatar: "🔥" },
  { id: 17, name: "Qori Amalia", avatar: "🌙" },
  { id: 18, name: "Reza Firmansyah", avatar: "🌊" },
  { id: 19, name: "Sinta Dewi", avatar: "🦄" },
];

type Zone = "unassigned" | "present" | "absent";

interface MemberState {
  id: number;
  zone: Zone;
}

export default function ActivityA() {
  const [members, setMembers] = useState<MemberState[]>(
    allMembers.map((m) => ({ id: m.id, zone: "unassigned" }))
  );
  const [dragId, setDragId] = useState<number | null>(null);
  const [overZone, setOverZone] = useState<Zone | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const getMember = (id: number) => allMembers.find((m) => m.id === id)!;
  const inZone = (zone: Zone) => members.filter((m) => m.zone === zone);

  const handleDrop = (zone: Zone) => {
    if (dragId === null) return;
    setMembers((prev) => prev.map((m) => (m.id === dragId ? { ...m, zone } : m)));
    setDragId(null);
    setOverZone(null);
  };

  const allAssigned = members.every((m) => m.zone !== "unassigned");

  const { addXP } = useXP();

  const handleSubmit = () => {
    if (!allAssigned) return;
    addXP("absensi", 30);
    setShowSuccess(true);
  };

  const handleReset = () => {
    setMembers(allMembers.map((m) => ({ id: m.id, zone: "unassigned" })));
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
          <div className="flex items-center justify-center gap-4 mt-3">
            <span className="badge-gold">{inZone("present").length} Hadir</span>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
              style={{ background: "hsl(0 80% 55% / 0.12)", border: "1.5px solid hsl(0 80% 55%)", color: "hsl(0 80% 45%)" }}
            >
              {inZone("absent").length} Izin/Sakit
            </span>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
              style={{ background: "hsl(218 75% 52% / 0.12)", border: "1.5px solid hsl(218 75% 52%)", color: "hsl(218 75% 40%)" }}
            >
              {inZone("unassigned").length} Belum
            </span>
          </div>
        </div>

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
                      <div
                        key={id}
                        className="draggable-item"
                        draggable
                        onDragStart={() => setDragId(id)}
                        onDragEnd={() => { setDragId(null); setOverZone(null); }}
                      >
                        <span className="text-xl">{m.avatar}</span>
                        <span className="text-sm">{m.name}</span>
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
                    <div
                      key={id}
                      className="draggable-item animate-pop whitespace-nowrap"
                      style={{ background: "hsl(148 60% 38% / 0.15)", borderColor: "hsl(148 60% 38%)", color: "hsl(28 50% 14%)" }}
                      draggable
                      onDragStart={() => setDragId(id)}
                      onDragEnd={() => { setDragId(null); setOverZone(null); }}
                    >
                      <span>{m.avatar}</span> <span className="text-sm font-semibold truncate">{m.name}</span>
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
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
                  style={{ background: "hsl(0 80% 55% / 0.12)", border: "1.5px solid hsl(0 80% 55%)", color: "hsl(0 80% 45%)" }}
                >
                  {inZone("absent").length}
                </span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto guild-scroll pr-1">
                {inZone("absent").map(({ id }) => {
                  const m = getMember(id);
                  return (
                    <div
                      key={id}
                      className="draggable-item animate-pop whitespace-nowrap"
                      style={{ background: "hsl(0 80% 55% / 0.12)", borderColor: "hsl(0 80% 55%)", color: "hsl(28 50% 14%)" }}
                      draggable
                      onDragStart={() => setDragId(id)}
                      onDragEnd={() => { setDragId(null); setOverZone(null); }}
                    >
                      <span>{m.avatar}</span> <span className="text-sm font-semibold truncate">{m.name}</span>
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
          <button
            onClick={handleSubmit}
            disabled={!allAssigned}
            className="btn-gold disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:transform-none"
          >
            ✅ Selesaikan Absensi
          </button>
        </div>

        {!allAssigned && (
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
    </div>
  );
}
