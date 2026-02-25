import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import SuccessModal from "@/components/SuccessModal";
import RoleBadge from "@/components/RoleBadge";
import { useXP } from "@/context/XPContext";
import { useGameData, type PiketTask } from "@/context/GameDataContext";
import { getGenderAvatar } from "@/lib/avatar";
import { playCoinSound } from "@/lib/sounds";
import { RotateCcw, Castle } from "lucide-react";
import { useNavigate } from "react-router-dom";

const DEFAULT_TASKS: PiketTask[] = [
  { id: "t1", label: "🧹 Menyapu", color: "hsl(218 75% 52%)" },
  { id: "t2", label: "🪣 Mengepel", color: "hsl(148 60% 38%)" },
  { id: "t3", label: "🗑️ Buang Sampah", color: "hsl(0 80% 55%)" },
  { id: "t4", label: "🖊️ Hapus Papan", color: "hsl(270 60% 55%)" },
  { id: "t5", label: "🪴 Siram Tanaman", color: "hsl(43 96% 45%)" },
];

interface Point { x: number; y: number }
interface Connection { taskId: string; nameId: string }
interface GoldPopup { id: number; x: number; y: number }

export default function ActivityB() {
  const { students, piketTasks, piketMemberIds } = useGameData();
  const navigate = useNavigate();

  // Use configured tasks or fallback to defaults
  const tasks = piketTasks.length > 0 ? piketTasks : DEFAULT_TASKS;

  // Map JS day (0=Sun..6=Sat) to schedule key
  const DAY_KEYS = ["minggu", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu"];
  const todayKey = DAY_KEYS[new Date().getDay()];
  const todayMemberIds = piketMemberIds[todayKey] || [];

  // Use today's scheduled members or fallback to first N students
  const names = useMemo(() => {
    const memberStudents = todayMemberIds.length > 0
      ? students.filter((s) => todayMemberIds.includes(s.id))
      : students.slice(0, tasks.length);
    return memberStudents.map((s, i) => ({
      id: `n${i + 1}`, label: s.name.split(" ")[0], avatar: getGenderAvatar(s.gender), role: s.role,
    }));
  }, [students, todayMemberIds, tasks.length]);

  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const taskRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const nameRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [connections, setConnections] = useState<Connection[]>([]);
  const [drawing, setDrawing] = useState<{ taskId: string; startPt: Point; currentPt: Point } | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [goldPopups, setGoldPopups] = useState<GoldPopup[]>([]);

  const { addGold } = useXP();

  const getCenter = useCallback((el: HTMLDivElement | null, side: "right" | "left"): Point => {
    if (!el || !containerRef.current) return { x: 0, y: 0 };
    const containerRect = containerRef.current.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    return {
      x: side === "right" ? rect.right - containerRect.left : rect.left - containerRect.left,
      y: rect.top - containerRect.top + rect.height / 2,
    };
  }, []);

  const handleTaskMouseDown = (taskId: string, e: React.MouseEvent) => {
    e.preventDefault();
    const containerRect = containerRef.current?.getBoundingClientRect();
    if (!containerRect) return;
    const pt = getCenter(taskRefs.current[taskId], "right");
    const current = { x: e.clientX - containerRect.left, y: e.clientY - containerRect.top };
    setDrawing({ taskId, startPt: pt, currentPt: current });
    setConnections((prev) => prev.filter((c) => c.taskId !== taskId));
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!drawing || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setDrawing((d) => d ? { ...d, currentPt: { x: e.clientX - rect.left, y: e.clientY - rect.top } } : null);
  }, [drawing]);

  const handleMouseUp = useCallback((e: MouseEvent) => {
    if (!drawing || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    for (const nameId of names.map((n) => n.id)) {
      const el = nameRefs.current[nameId];
      if (!el) continue;
      const nr = el.getBoundingClientRect();
      const nx = nr.left - rect.left;
      const ny = nr.top - rect.top;
      if (x >= nx && x <= nx + nr.width && y >= ny && y <= ny + nr.height) {
        // Check if this is a NEW connection (not re-connecting same pair)
        const wasConnected = connections.some((c) => c.taskId === drawing.taskId && c.nameId === nameId);
        setConnections((prev) => {
          const filtered = prev.filter((c) => c.taskId !== drawing.taskId && c.nameId !== nameId);
          return [...filtered, { taskId: drawing.taskId, nameId }];
        });
        if (!wasConnected) {
          addGold(20);
          playCoinSound();
          // Show gold popup
          const popupId = Date.now();
          setGoldPopups((prev) => [...prev, { id: popupId, x: e.clientX, y: e.clientY }]);
          setTimeout(() => setGoldPopups((prev) => prev.filter((p) => p.id !== popupId)), 1500);
        }
        break;
      }
    }
    setDrawing(null);
  }, [drawing, connections, names, addGold]);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  const allConnected = connections.length === tasks.length;
  const { addXP } = useXP();
  const { savePiket } = useGameData();

  const handleSubmit = () => {
    if (!allConnected) return;
    const piketData = connections.map((c) => {
      const task = tasks.find((t) => t.id === c.taskId);
      const name = names.find((n) => n.id === c.nameId);
      return { task: task?.label || "", studentName: name?.label || "" };
    });
    savePiket(piketData);
    addXP("piket", 20);
    addGold(20);
    setShowSuccess(true);
  };

  return (
    <div className="min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8 animate-slide-up">
          <div className="text-5xl mb-2 animate-float">🧹</div>
          <h1 className="text-3xl font-black mb-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
            Misi Piket
          </h1>
          <p className="text-base" style={{ color: "hsl(28 30% 40%)" }}>
            Tarik garis dari tugas ke nama anggota yang bertugas! 🏹
          </p>
          <p className="text-xs mt-1 font-semibold" style={{ color: "hsl(43 96% 45%)" }}>
            +20 Gold 🪙 setiap koneksi berhasil!
          </p>
          <p className="text-sm mt-2 font-semibold" style={{ color: "hsl(218 75% 45%)" }}>
            {connections.length}/{tasks.length} tugas terhubung
          </p>
        </div>

        {/* Gold popups */}
        {goldPopups.map((p) => (
          <div key={p.id} className="fixed z-50 pointer-events-none"
            style={{ left: p.x, top: p.y, animation: "goldFloat 1.5s ease-out forwards" }}>
            <span className="text-lg font-black" style={{ color: "hsl(43 96% 50%)", textShadow: "0 2px 8px hsl(28 50% 10% / 0.6)" }}>
              +20 Gold 🪙
            </span>
          </div>
        ))}

        <div className="parchment-card relative" ref={containerRef} style={{ userSelect: "none" }}>
          {/* SVG overlay */}
          <svg ref={svgRef} className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 10 }}>
            {connections.map((c) => {
              const start = getCenter(taskRefs.current[c.taskId], "right");
              const end = getCenter(nameRefs.current[c.nameId], "left");
              const task = tasks.find((t) => t.id === c.taskId);
              return (
                <g key={`${c.taskId}-${c.nameId}`}>
                  <line x1={start.x} y1={start.y} x2={end.x} y2={end.y}
                    stroke={task?.color || "hsl(43 96% 50%)"} strokeWidth="3" strokeLinecap="round" opacity="0.85" />
                  <circle cx={start.x} cy={start.y} r="5" fill={task?.color || "hsl(43 96% 50%)"} />
                  <circle cx={end.x} cy={end.y} r="5" fill={task?.color || "hsl(43 96% 50%)"} />
                </g>
              );
            })}
            {drawing && (
              <line x1={drawing.startPt.x} y1={drawing.startPt.y} x2={drawing.currentPt.x} y2={drawing.currentPt.y}
                stroke="hsl(43 96% 50%)" strokeWidth="3" strokeLinecap="round" strokeDasharray="8 4" opacity="0.7" />
            )}
          </svg>

          <div className="grid grid-cols-2 gap-8 relative" style={{ zIndex: 5 }}>
            {/* Tasks */}
            <div className="space-y-4">
              <h2 className="text-center font-bold mb-4" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 20%)" }}>📋 Daftar Tugas</h2>
              {tasks.map((task) => {
                const connected = connections.find((c) => c.taskId === task.id);
                return (
                  <div key={task.id} ref={(el) => { taskRefs.current[task.id] = el; }}
                    className="rounded-xl px-4 py-3 font-bold text-sm cursor-crosshair flex items-center justify-between transition-all duration-150"
                    style={{
                      background: connected ? `${task.color}22` : "hsl(38 55% 95%)",
                      border: `2px solid ${connected ? task.color : "hsl(38 40% 80%)"}`,
                      color: "hsl(28 50% 18%)",
                      boxShadow: connected ? `0 0 12px ${task.color}44` : "none",
                    }}
                    onMouseDown={(e) => handleTaskMouseDown(task.id, e)}>
                    <span>{task.label}</span>
                    <div className="w-4 h-4 rounded-full border-2 flex-shrink-0"
                      style={{ background: connected ? task.color : "transparent", borderColor: task.color }} />
                  </div>
                );
              })}
            </div>

            {/* Names */}
            <div className="space-y-4">
              <h2 className="text-center font-bold mb-4" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 20%)" }}>👥 Nama Anggota</h2>
              {names.map((name) => {
                const connected = connections.find((c) => c.nameId === name.id);
                const task = connected ? tasks.find((t) => t.id === connected.taskId) : null;
                return (
                  <div key={name.id} ref={(el) => { nameRefs.current[name.id] = el; }}
                    className="rounded-xl px-4 py-3 font-bold text-sm flex items-center gap-2 transition-all duration-150"
                    style={{
                      background: task ? `${task.color}22` : "hsl(38 55% 95%)",
                      border: `2px solid ${task ? task.color : "hsl(38 40% 80%)"}`,
                      color: "hsl(28 50% 18%)",
                      boxShadow: task ? `0 0 12px ${task.color}44` : "none",
                    }}>
                    <div className="w-4 h-4 rounded-full border-2 flex-shrink-0"
                      style={{ background: task ? task.color : "transparent", borderColor: task?.color || "hsl(38 40% 70%)" }} />
                    <span className="text-xl">{name.avatar}</span>
                    <span className="flex-1">{name.label}</span>
                    <RoleBadge role={name.role} size="xs" />
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-center text-sm mt-6 font-semibold" style={{ color: "hsl(218 75% 45%)" }}>
            💡 Klik dan seret dari tugas ke nama anggota!
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-4 justify-center mt-8">
          <button onClick={() => setConnections([])} className="btn-royal flex items-center gap-2">
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
          <button onClick={handleSubmit} disabled={!allConnected}
            className="btn-gold disabled:opacity-40 disabled:cursor-not-allowed">
            ✅ Selesaikan Piket
          </button>
        </div>
      </div>

      {/* Tombol ke Markas Utama */}
      <div className="text-center mt-6">
        <button
          onClick={() => navigate("/markas")}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105"
          style={{
            background: "linear-gradient(135deg, hsl(28 50% 18%), hsl(218 75% 30%))",
            color: "hsl(43 96% 70%)",
            boxShadow: "0 4px 15px hsl(28 50% 14% / 0.3)",
          }}
        >
          <Castle className="w-5 h-5" />
          Kembali ke Markas Utama
        </button>
      </div>

      <SuccessModal
        open={showSuccess}
        onClose={() => setShowSuccess(false)}
        title="Piket Selesai! 🧹"
        message="Semua tugas piket telah dibagi dengan adil. Markas kita bersih sekarang! +20 Gold 🪙"
        xp={20}
      />

      <style>{`
        @keyframes goldFloat {
          0% { opacity: 1; transform: translate(-50%, 0) scale(1); }
          100% { opacity: 0; transform: translate(-50%, -80px) scale(1.3); }
        }
      `}</style>
    </div>
  );
}
