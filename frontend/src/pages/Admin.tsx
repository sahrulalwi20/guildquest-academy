import { useState } from "react";
import { useGameData, RPG_ROLES, type RPGRole, type PiketTask } from "@/context/GameDataContext";
import { useHoliday } from "@/context/HolidayContext";
import RoleBadge from "@/components/RoleBadge";
import { useXP } from "@/context/XPContext";
import { getGenderAvatar } from "@/lib/avatar";
import { Users, ClipboardList, Settings, Plus, Trash2, Edit2, Check, X, Calendar, Download, UserCog } from "lucide-react";
import { useTeacherProfile } from "@/hooks/useTeacherProfile";
import { downloadCsv } from "@/lib/exportCsv";
import { downloadPdf } from "@/lib/exportPdf";
import ScoreChart from "@/components/ScoreChart";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const tabs = [
  { id: "absensi", label: "Rekap Absensi", icon: Users },
  { id: "piket", label: "Rekap Piket", icon: ClipboardList },
  { id: "nilai", label: "Rekap Nilai", icon: Download },
  { id: "settings", label: "Pengaturan Siswa", icon: Settings },
  { id: "piketSettings", label: "Pengaturan Piket", icon: ClipboardList },
  { id: "holidays", label: "Pengaturan Libur", icon: Calendar },
  { id: "profile", label: "Profil Guru", icon: UserCog },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function Admin() {
  const [activeTab, setActiveTab] = useState<TabId>("absensi");

  return (
    <div className="min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8 animate-slide-up">
          <div className="text-5xl mb-2">🏫</div>
          <h1 className="text-3xl font-black mb-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
            Panel Guru / Admin
          </h1>
          <p className="text-sm" style={{ color: "hsl(28 30% 40%)" }}>
            Kelola kelas dan lihat rekap aktivitas guild
          </p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all"
              style={{
                background: activeTab === id ? "linear-gradient(135deg, hsl(43 96% 50%), hsl(38 90% 42%))" : "hsl(38 55% 95%)",
                color: activeTab === id ? "hsl(28 50% 10%)" : "hsl(28 40% 40%)",
                border: `2px solid ${activeTab === id ? "hsl(43 96% 50%)" : "hsl(38 40% 80%)"}`,
                boxShadow: activeTab === id ? "0 4px 16px hsl(43 96% 50% / 0.3)" : "none",
              }}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="parchment-card animate-slide-up">
          {activeTab === "absensi" && <RekapAbsensi />}
          {activeTab === "piket" && <RekapPiket />}
          {activeTab === "nilai" && <RekapNilai />}
          {activeTab === "settings" && <PengaturanSiswa />}
          {activeTab === "piketSettings" && <PengaturanPiket />}
          {activeTab === "holidays" && <PengaturanLibur />}
          {activeTab === "profile" && <ProfilGuru />}
        </div>
      </div>
    </div>
  );
}

/* ── Rekap Absensi ── */
const MONTH_NAMES_SHORT = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function useExportLabel() {
  const [mode, setMode] = useState<"date" | "month">("date");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7)); // YYYY-MM

  const label = mode === "date"
    ? new Date(date + "T00:00:00").toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : (() => { const [y, m] = month.split("-"); return `${MONTH_NAMES_SHORT[parseInt(m, 10) - 1]} ${y}`; })();

  const fileTag = mode === "date" ? date : month;

  return { mode, setMode, date, setDate, month, setMonth, label, fileTag };
}

function RekapAbsensi() {
  const { attendanceResult, students } = useGameData();
  const exp = useExportLabel();

  const presentStudents = attendanceResult ? students.filter((s) => attendanceResult.present.includes(s.id)) : [];
  const izinStudents = attendanceResult ? students.filter((s) => attendanceResult.absent.includes(s.id)) : [];
  const sickStudents = attendanceResult ? students.filter((s) => (attendanceResult.sick || []).includes(s.id)) : [];
  const alphaStudents = attendanceResult ? students.filter((s) => (attendanceResult.alpha || []).includes(s.id)) : [];

  const getStatusCode = (s: any) => {
    if (attendanceResult?.present.includes(s.id)) return "H";
    if (attendanceResult?.absent.includes(s.id)) return "I";
    if ((attendanceResult?.sick || []).includes(s.id)) return "S";
    if ((attendanceResult?.alpha || []).includes(s.id)) return "A";
    return "-";
  };

  const getAbsensiData = () => {
    const headers = ["No", "Nama", "Gender", "Role", "Keterangan"];
    const rows = students.map((s, i) => [
      String(i + 1), s.name, s.gender === "L" ? "Laki-laki" : "Perempuan", s.role, getStatusCode(s),
    ]);
    return { headers, rows };
  };

  const onCsv = () => { const { headers, rows } = getAbsensiData(); downloadCsv(`Rekap_Absensi_${exp.fileTag}`, headers, rows); };
  const onPdf = () => { const { headers, rows } = getAbsensiData(); downloadPdf(`Rekap_Absensi_${exp.fileTag}`, "Rekap Absensi", headers, rows, `${exp.mode === "date" ? "Tanggal" : "Bulan"}: ${exp.label} | Hadir: ${presentStudents.length} | Izin: ${izinStudents.length} | Sakit: ${sickStudents.length} | Alpha: ${alphaStudents.length}`); };

  const categories = [
    { label: "Hadir", icon: "🏰", students: presentStudents, color: "hsl(148 60% 30%)", bg: "hsl(148 60% 38% / 0.1)", border: "hsl(148 60% 70%)" },
    { label: "Misi Luar (Izin)", icon: "🏕️", students: izinStudents, color: "hsl(218 75% 40%)", bg: "hsl(218 75% 52% / 0.1)", border: "hsl(218 75% 70%)" },
    { label: "Istirahat (Sakit)", icon: "🛏️", students: sickStudents, color: "hsl(38 80% 40%)", bg: "hsl(38 80% 50% / 0.1)", border: "hsl(38 80% 70%)" },
    { label: "Hilang Tanpa Jejak", icon: "👻", students: alphaStudents, color: "hsl(0 80% 45%)", bg: "hsl(0 80% 55% / 0.1)", border: "hsl(0 80% 80%)" },
  ];

  return (
    <div>
      <SectionHeader icon="📋" title="Rekap Absensi" timestamp={attendanceResult?.timestamp} exp={exp} onExportCsv={onCsv} onExportPdf={onPdf} />

      {!attendanceResult ? (
        <EmptyState icon="📋" message="Belum ada data absensi. Selesaikan Misi Absensi terlebih dahulu!" />
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            <StatCard label="Hadir" value={presentStudents.length} color="hsl(148 60% 38%)" icon="🏰" />
            <StatCard label="Izin" value={izinStudents.length} color="hsl(218 75% 52%)" icon="🏕️" />
            <StatCard label="Sakit" value={sickStudents.length} color="hsl(38 80% 50%)" icon="🛏️" />
            <StatCard label="Alpha" value={alphaStudents.length} color="hsl(0 80% 55%)" icon="👻" />
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 mb-4 px-3 py-2 rounded-lg text-xs font-bold" style={{ background: "hsl(38 55% 95%)", border: "1px solid hsl(38 40% 85%)" }}>
            <span style={{ color: "hsl(148 60% 30%)" }}>H = Hadir</span>
            <span style={{ color: "hsl(218 75% 40%)" }}>I = Izin</span>
            <span style={{ color: "hsl(38 80% 40%)" }}>S = Sakit</span>
            <span style={{ color: "hsl(0 80% 45%)" }}>A = Tanpa Keterangan</span>
          </div>

          <div className="space-y-4">
            {categories.map((cat) => cat.students.length > 0 && (
              <div key={cat.label}>
                <h3 className="font-bold text-sm mb-2" style={{ color: cat.color }}>{cat.icon} {cat.label} ({cat.students.length})</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {cat.students.map((s) => (
                    <div key={s.id} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold"
                      style={{ background: cat.bg, border: `1px solid ${cat.border}` }}>
                      <span>{getGenderAvatar(s.gender)}</span> <span className="flex-1">{s.name}</span> <RoleBadge role={s.role} size="xs" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ── Rekap Piket ── */
function RekapPiket() {
  const { piketResult } = useGameData();
  const exp = useExportLabel();

  const getPiketData = () => {
    const headers = ["No", "Tugas", "Nama Siswa"];
    const rows = (piketResult?.connections || []).map((c, i) => [String(i + 1), c.task, c.studentName]);
    return { headers, rows };
  };

  const onCsv = () => { const { headers, rows } = getPiketData(); downloadCsv(`Rekap_Piket_${exp.fileTag}`, headers, rows); };
  const onPdf = () => { const { headers, rows } = getPiketData(); downloadPdf(`Rekap_Piket_${exp.fileTag}`, "Rekap Piket", headers, rows, `${exp.mode === "date" ? "Tanggal" : "Bulan"}: ${exp.label}`); };

  return (
    <div>
      <SectionHeader icon="🧹" title="Rekap Piket" timestamp={piketResult?.timestamp} exp={exp} onExportCsv={onCsv} onExportPdf={onPdf} />
      {!piketResult ? (
        <EmptyState icon="🧹" message="Belum ada data piket. Selesaikan Misi Piket terlebih dahulu!" />
      ) : (
        <div className="space-y-2">
          {piketResult.connections.map((c, i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold"
              style={{ background: "hsl(218 75% 52% / 0.08)", border: "1.5px solid hsl(218 75% 80%)" }}>
              <span className="text-lg">{c.task.split(" ")[0]}</span>
              <span style={{ color: "hsl(218 75% 40%)" }}>{c.task}</span>
              <span style={{ color: "hsl(28 30% 60%)" }}>→</span>
              <span className="font-bold" style={{ color: "hsl(28 50% 18%)" }}>{c.studentName}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Rekap Nilai ── */
function RekapNilai() {
  const { students, studentScores, saveStudentScores, scoreSubject, scoreHistory, deleteScoreHistory } = useGameData();
  const [selectedHistoryId, setSelectedHistoryId] = useState<number | null>(null);

  const activeEntry = selectedHistoryId !== null
    ? scoreHistory.find((h) => h.id === selectedHistoryId)
    : null;

  const displayScores = activeEntry ? activeEntry.scores : studentScores;
  const displaySubject = activeEntry ? activeEntry.subject : scoreSubject;

  const handleDeleteScore = (studentId: number) => {
    if (activeEntry) return; // don't edit history entries inline
    const updated = { ...studentScores };
    delete updated[String(studentId)];
    saveStudentScores(updated);
  };
  const exp = useExportLabel();

  const hasScores = Object.keys(displayScores).length > 0;

  const getNilaiData = () => {
    const headers = ["No", "Nama", "Gender", "Role", "Nilai"];
    const rows = students.map((s, i) => [
      String(i + 1), s.name, s.gender === "L" ? "Laki-laki" : "Perempuan", s.role,
      String(displayScores[String(s.id)] ?? "-"),
    ]);
    return { headers, rows };
  };

  const onCsv = () => { const { headers, rows } = getNilaiData(); downloadCsv(`Rekap_Nilai_${displaySubject ? displaySubject + "_" : ""}${exp.fileTag}`, headers, rows); };
  const onPdf = () => { const { headers, rows } = getNilaiData(); downloadPdf(`Rekap_Nilai_${displaySubject ? displaySubject + "_" : ""}${exp.fileTag}`, `Rekap Nilai Siswa${displaySubject ? " — " + displaySubject : ""}`, headers, rows, `${exp.mode === "date" ? "Tanggal" : "Bulan"}: ${exp.label}`); };

  return (
    <div>
      <SectionHeader icon="📊" title="Rekap Nilai Siswa" exp={exp} onExportCsv={onCsv} onExportPdf={onPdf} />

      {/* Score History Selector */}
      {scoreHistory.length > 0 && (
        <div className="mb-4">
          <h3 className="text-xs font-bold mb-2" style={{ color: "hsl(28 40% 40%)" }}>📚 Riwayat Nilai per Mata Pelajaran</h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedHistoryId(null)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
              style={{
                background: selectedHistoryId === null ? "linear-gradient(135deg, hsl(43 96% 50%), hsl(38 90% 42%))" : "hsl(38 55% 95%)",
                color: selectedHistoryId === null ? "hsl(28 50% 10%)" : "hsl(28 40% 40%)",
                border: `2px solid ${selectedHistoryId === null ? "hsl(43 96% 50%)" : "hsl(38 40% 80%)"}`,
              }}
            >
              📋 Terkini
            </button>
            {scoreHistory.map((entry) => (
              <div key={entry.id} className="flex items-center gap-1">
                <button
                  onClick={() => setSelectedHistoryId(entry.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                  style={{
                    background: selectedHistoryId === entry.id ? "linear-gradient(135deg, hsl(270 40% 50%), hsl(270 50% 40%))" : "hsl(270 40% 96%)",
                    color: selectedHistoryId === entry.id ? "white" : "hsl(270 40% 35%)",
                    border: `2px solid ${selectedHistoryId === entry.id ? "hsl(270 50% 50%)" : "hsl(270 30% 80%)"}`,
                  }}
                >
                  📚 {entry.subject || "Tanpa Mapel"} — {new Date(entry.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                </button>
                <button
                  onClick={() => { deleteScoreHistory(entry.id); if (selectedHistoryId === entry.id) setSelectedHistoryId(null); }}
                  className="p-1 rounded-full hover:bg-destructive/20 transition-colors"
                  title="Hapus riwayat"
                >
                  <Trash2 className="w-3.5 h-3.5 text-destructive" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {displaySubject && (
        <div className="mb-3 flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: "hsl(270 40% 95%)", border: "1px solid hsl(270 40% 80%)" }}>
          <span className="text-base">📚</span>
          <span className="text-sm font-bold" style={{ color: "hsl(270 40% 30%)" }}>Mata Pelajaran:</span>
          <span className="text-sm font-semibold" style={{ color: "hsl(270 50% 45%)" }}>{displaySubject}</span>
        </div>
      )}

      {!hasScores ? (
        <EmptyState icon="📊" message="Belum ada data nilai. Masukkan nilai siswa di halaman Quest terlebih dahulu!" />
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto guild-scroll pr-1">
          {students.map((s, i) => {
            const score = displayScores[String(s.id)];
            if (score === undefined && activeEntry) return null; // hide students without scores in history view
            return (
              <div key={s.id} className="flex items-center gap-3 rounded-xl px-4 py-3"
                style={{ background: i % 2 === 0 ? "hsl(38 55% 97%)" : "hsl(38 50% 94%)", border: "1px solid hsl(38 40% 85%)" }}>
                <span className="text-lg">{getGenderAvatar(s.gender)}</span>
                <span className="text-xs font-bold w-6 text-center rounded-full"
                  style={{ background: "hsl(43 96% 50% / 0.2)", color: "hsl(43 96% 35%)" }}>{i + 1}</span>
                <span className="flex-1 text-sm font-semibold" style={{ color: "hsl(28 50% 18%)" }}>{s.name}</span>
                <RoleBadge role={s.role} size="xs" />
                <span className="text-lg font-black min-w-[3rem] text-right" style={{ color: (score ?? 0) > 0 ? "hsl(148 60% 35%)" : "hsl(28 30% 60%)" }}>
                  {score ?? 0}
                </span>
                {!activeEntry && (
                  <button
                    onClick={() => handleDeleteScore(s.id)}
                    className="ml-1 p-1 rounded-full hover:bg-destructive/20 transition-colors"
                    title={`Hapus nilai ${s.name}`}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Chart Visualization */}
      <div className="mt-6 pt-4" style={{ borderTop: "2px dashed hsl(38 40% 82%)" }}>
        <h3 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
          📈 Grafik Perkembangan Nilai
        </h3>
        <ScoreChart />
      </div>
    </div>
  );
}



/* ── Pengaturan Siswa ── */
function PengaturanSiswa() {
  const { students, addStudent, removeStudent, removeAllStudents, updateStudent } = useGameData();
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState<RPGRole>("DPS");
  const [newGender, setNewGender] = useState<"L" | "P">("L");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState<RPGRole>("DPS");
  const [editGender, setEditGender] = useState<"L" | "P">("L");

  const handleAdd = () => {
    if (!newName.trim()) return;
    addStudent(newName.trim(), newRole, newGender);
    setNewName("");
    setNewRole("DPS");
    setNewGender("L");
  };

  const startEdit = (id: number, name: string, role: RPGRole, gender: "L" | "P") => {
    setEditingId(id);
    setEditName(name);
    setEditRole(role);
    setEditGender(gender);
  };

  const confirmEdit = () => {
    if (editingId !== null && editName.trim()) {
      updateStudent(editingId, { name: editName.trim(), role: editRole, gender: editGender });
    }
    setEditingId(null);
    setEditName("");
  };

  const getRoleInfo = (role: RPGRole) => RPG_ROLES.find((r) => r.value === role) || RPG_ROLES[2]; // fallback to DPS

  // Role stats
  const roleCounts = RPG_ROLES.map((r) => ({
    ...r,
    count: students.filter((s) => s.role === r.value).length,
  }));

  return (
    <div>
      <SectionHeader icon="⚙️" title="Pengaturan Siswa" />

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        <div className="flex items-center gap-2 rounded-xl px-3 py-2"
          style={{ background: "hsl(218 75% 52% / 0.06)", border: "1.5px solid hsl(218 75% 75%)" }}>
          <span className="text-sm font-bold" style={{ color: "hsl(218 75% 40%)" }}>Total:</span>
          <span className="text-lg font-black" style={{ color: "hsl(218 75% 35%)" }}>{students.length}</span>
        </div>
        {roleCounts.map((r) => (
          <div key={r.value} className="flex items-center gap-2 rounded-xl px-3 py-2"
            style={{ background: `${r.color}11`, border: `1.5px solid ${r.color}66` }}>
            <span className="text-sm">{r.icon}</span>
            <span className="text-xs font-bold" style={{ color: r.color }}>{r.label}: {r.count}</span>
          </div>
        ))}
      </div>

      {/* Danger zone: delete all students */}
      {students.length > 0 && (
        <div className="flex justify-end mb-4">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-all hover:opacity-90"
                style={{ background: "hsl(0 80% 55%)", color: "white", boxShadow: "0 2px 8px hsl(0 80% 55% / 0.35)" }}
              >
                <Trash2 className="w-4 h-4" /> Hapus Semua Siswa
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Hapus semua siswa?</AlertDialogTitle>
                <AlertDialogDescription>
                  Tindakan ini akan menghapus <b>seluruh {students.length} siswa</b> secara permanen dan tidak dapat dibatalkan. Apakah Anda yakin?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Batal</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => removeAllStudents()}
                  style={{ background: "hsl(0 80% 55%)", color: "white" }}
                >
                  Ya, Hapus Semua
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}

      {/* Add new student */}
      <div className="flex flex-wrap gap-2 mb-6">
        <input
          type="text"
          placeholder="Nama siswa baru..."
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          className="flex-1 min-w-40 rounded-xl px-4 py-2 text-sm font-semibold outline-none"
          style={{ background: "hsl(38 60% 96%)", border: "2px solid hsl(38 40% 80%)", color: "hsl(28 50% 18%)" }}
        />
        <div className="flex rounded-xl overflow-hidden" style={{ border: "2px solid hsl(38 40% 80%)" }}>
          {([{ value: "L", label: "🤴 L" }, { value: "P", label: "👸 P" }] as const).map((g) => (
            <button key={g.value} onClick={() => setNewGender(g.value)}
              className="px-3 py-2 text-xs font-bold transition-all"
              style={{
                background: newGender === g.value ? "hsl(43 96% 50%)" : "hsl(38 60% 96%)",
                color: newGender === g.value ? "white" : "hsl(28 40% 40%)",
              }}>
              {g.label}
            </button>
          ))}
        </div>
        <div className="flex rounded-xl overflow-hidden" style={{ border: "2px solid hsl(38 40% 80%)" }}>
          {RPG_ROLES.map((r) => (
            <button key={r.value} onClick={() => setNewRole(r.value)}
              className="px-3 py-2 text-xs font-bold transition-all"
              style={{
                background: newRole === r.value ? r.color : "hsl(38 60% 96%)",
                color: newRole === r.value ? "white" : "hsl(28 40% 40%)",
              }}>
              {r.icon} {r.label}
            </button>
          ))}
        </div>
        <button onClick={handleAdd} className="btn-gold flex items-center gap-1 text-sm px-4 py-2">
          <Plus className="w-4 h-4" /> Tambah
        </button>
      </div>

      {/* Student list */}
      <div className="space-y-2 max-h-96 overflow-y-auto guild-scroll pr-1">
        {students.map((s, i) => {
          const roleInfo = getRoleInfo(s.role);
          return (
            <div key={s.id} className="flex items-center gap-2 rounded-xl px-3 py-2.5 transition-all"
              style={{ background: i % 2 === 0 ? "hsl(38 55% 97%)" : "hsl(38 50% 94%)", border: "1px solid hsl(38 40% 85%)" }}>
              <span className="text-lg">{getGenderAvatar(s.gender)}</span>
              <span className="text-xs font-bold w-6 text-center rounded-full"
                style={{ background: "hsl(43 96% 50% / 0.2)", color: "hsl(43 96% 35%)" }}>{i + 1}</span>

              {editingId === s.id ? (
                <>
                  <input type="text" value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && confirmEdit()}
                    autoFocus
                    className="flex-1 rounded-lg px-2 py-1 text-sm font-semibold outline-none min-w-0"
                    style={{ background: "hsl(43 96% 50% / 0.1)", border: "1.5px solid hsl(43 96% 50%)", color: "hsl(28 50% 18%)" }}
                  />
                  <div className="flex rounded-lg overflow-hidden" style={{ border: "1.5px solid hsl(38 40% 80%)" }}>
                    {([{ value: "L", label: "🤴" }, { value: "P", label: "👸" }] as const).map((g) => (
                      <button key={g.value} onClick={() => setEditGender(g.value)}
                        className="px-2 py-1 text-xs font-bold transition-all"
                        style={{
                          background: editGender === g.value ? "hsl(43 96% 50%)" : "transparent",
                          color: editGender === g.value ? "white" : "hsl(28 40% 50%)",
                        }}>
                        {g.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex rounded-lg overflow-hidden" style={{ border: "1.5px solid hsl(38 40% 80%)" }}>
                    {RPG_ROLES.map((r) => (
                      <button key={r.value} onClick={() => setEditRole(r.value)}
                        className="px-2 py-1 text-xs font-bold transition-all"
                        style={{
                          background: editRole === r.value ? r.color : "transparent",
                          color: editRole === r.value ? "white" : "hsl(28 40% 50%)",
                        }}>
                        {r.icon}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <span className="flex-1 text-sm font-semibold min-w-0 truncate" style={{ color: "hsl(28 50% 18%)" }}>{s.name}</span>
                  <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap"
                    style={{ background: `${roleInfo.color}18`, border: `1.5px solid ${roleInfo.color}55`, color: roleInfo.color }}>
                    {roleInfo.icon} {roleInfo.label}
                  </span>
                </>
              )}

              <div className="flex gap-0.5 flex-shrink-0">
                {editingId === s.id ? (
                  <>
                    <button onClick={confirmEdit} className="p-1.5 rounded-lg transition-colors" style={{ color: "hsl(148 60% 38%)" }}>
                      <Check className="w-4 h-4" />
                    </button>
                    <button onClick={() => setEditingId(null)} className="p-1.5 rounded-lg transition-colors" style={{ color: "hsl(0 80% 55%)" }}>
                      <X className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => startEdit(s.id, s.name, s.role, s.gender)} className="p-1.5 rounded-lg transition-colors hover:opacity-70" style={{ color: "hsl(218 75% 52%)" }}>
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => removeStudent(s.id)} className="p-1.5 rounded-lg transition-colors hover:opacity-70" style={{ color: "hsl(0 80% 55%)" }}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Pengaturan Piket ── */
const TASK_COLORS = [
  "hsl(218 75% 52%)", "hsl(148 60% 38%)", "hsl(0 80% 55%)",
  "hsl(270 60% 55%)", "hsl(43 96% 45%)", "hsl(340 70% 50%)",
  "hsl(180 60% 40%)", "hsl(30 80% 50%)",
];

const TASK_EMOJIS = ["🧹", "🪣", "🗑️", "🖊️", "🪴", "📦", "🪑", "🧼", "🫧", "🪟"];

function PengaturanPiket() {
  const { students, piketTasks, savePiketTasks, piketMemberIds, savePiketMemberIds } = useGameData();
  const [newTaskLabel, setNewTaskLabel] = useState("");
  const [newTaskEmoji, setNewTaskEmoji] = useState("🧹");
  const [activeDay, setActiveDay] = useState("senin");

  const DAYS = [
    { key: "senin", label: "Senin" },
    { key: "selasa", label: "Selasa" },
    { key: "rabu", label: "Rabu" },
    { key: "kamis", label: "Kamis" },
    { key: "jumat", label: "Jumat" },
    { key: "sabtu", label: "Sabtu" },
  ];

  const handleAddTask = () => {
    if (!newTaskLabel.trim()) return;
    const id = `t${Date.now()}`;
    const color = TASK_COLORS[piketTasks.length % TASK_COLORS.length];
    savePiketTasks([...piketTasks, { id, label: `${newTaskEmoji} ${newTaskLabel.trim()}`, color }]);
    setNewTaskLabel("");
  };

  const handleRemoveTask = (id: string) => {
    savePiketTasks(piketTasks.filter((t) => t.id !== id));
  };

  const currentDayMembers = piketMemberIds[activeDay] || [];

  const toggleMember = (studentId: number) => {
    const updated = currentDayMembers.includes(studentId)
      ? currentDayMembers.filter((id) => id !== studentId)
      : [...currentDayMembers, studentId];
    savePiketMemberIds({ ...piketMemberIds, [activeDay]: updated });
  };

  const selectAllForDay = () => savePiketMemberIds({ ...piketMemberIds, [activeDay]: students.map((s) => s.id) });
  const clearForDay = () => savePiketMemberIds({ ...piketMemberIds, [activeDay]: [] });

  return (
    <div>
      <SectionHeader icon="📋" title="Pengaturan Piket" />

      {/* ─── Daftar Tugas ─── */}
      <div className="mb-8">
        <h3 className="font-bold text-sm mb-3 flex items-center gap-2" style={{ color: "hsl(218 75% 40%)" }}>
          📝 Daftar Tugas Piket ({piketTasks.length})
        </h3>

        <div className="flex flex-wrap gap-2 mb-4">
          <div className="flex rounded-xl overflow-hidden" style={{ border: "2px solid hsl(38 40% 80%)" }}>
            {TASK_EMOJIS.map((e) => (
              <button key={e} onClick={() => setNewTaskEmoji(e)}
                className="px-2 py-2 text-sm transition-all"
                style={{ background: newTaskEmoji === e ? "hsl(43 96% 50%)" : "hsl(38 60% 96%)" }}>
                {e}
              </button>
            ))}
          </div>
          <input type="text" placeholder="Nama tugas baru..." value={newTaskLabel}
            onChange={(e) => setNewTaskLabel(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
            className="flex-1 min-w-40 rounded-xl px-4 py-2 text-sm font-semibold outline-none"
            style={{ background: "hsl(38 60% 96%)", border: "2px solid hsl(38 40% 80%)", color: "hsl(28 50% 18%)" }} />
          <button onClick={handleAddTask} className="btn-gold flex items-center gap-1 text-sm px-4 py-2">
            <Plus className="w-4 h-4" /> Tambah
          </button>
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto guild-scroll pr-1">
          {piketTasks.length === 0 && (
            <p className="text-center text-sm py-4 font-semibold" style={{ color: "hsl(28 30% 55%)" }}>
              Belum ada tugas piket. Tambahkan tugas di atas!
            </p>
          )}
          {piketTasks.map((task, i) => (
            <div key={task.id} className="flex items-center gap-3 rounded-xl px-4 py-3"
              style={{ background: `${task.color}11`, border: `1.5px solid ${task.color}55` }}>
              <span className="text-xs font-bold w-6 text-center rounded-full"
                style={{ background: "hsl(43 96% 50% / 0.2)", color: "hsl(43 96% 35%)" }}>{i + 1}</span>
              <span className="flex-1 text-sm font-bold" style={{ color: "hsl(28 50% 18%)" }}>{task.label}</span>
              <div className="w-3 h-3 rounded-full" style={{ background: task.color }} />
              <button onClick={() => handleRemoveTask(task.id)}
                className="p-1.5 rounded-lg transition-colors hover:opacity-70" style={{ color: "hsl(0 80% 55%)" }}>
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ─── Jadwal Anggota Piket Per Hari ─── */}
      <div>
        <h3 className="font-bold text-sm mb-3 flex items-center gap-2" style={{ color: "hsl(148 60% 30%)" }}>
          📅 Jadwal Anggota Piket Per Hari
        </h3>

        {/* Day tabs */}
        <div className="flex flex-wrap gap-1 mb-4">
          {DAYS.map((day) => {
            const count = (piketMemberIds[day.key] || []).length;
            return (
              <button key={day.key} onClick={() => setActiveDay(day.key)}
                className="px-3 py-2 rounded-xl text-xs font-bold transition-all"
                style={{
                  background: activeDay === day.key ? "linear-gradient(135deg, hsl(43 96% 50%), hsl(38 90% 42%))" : "hsl(38 55% 95%)",
                  color: activeDay === day.key ? "hsl(28 50% 10%)" : "hsl(28 40% 40%)",
                  border: `2px solid ${activeDay === day.key ? "hsl(43 96% 50%)" : "hsl(38 40% 80%)"}`,
                }}>
                {day.label} {count > 0 && <span className="ml-1 opacity-70">({count})</span>}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold" style={{ color: "hsl(28 30% 50%)" }}>
            {currentDayMembers.length} siswa dipilih untuk hari {DAYS.find((d) => d.key === activeDay)?.label}
          </span>
          <div className="flex gap-2">
            <button onClick={selectAllForDay} className="text-xs font-bold px-3 py-1 rounded-lg transition-all"
              style={{ background: "hsl(148 60% 38% / 0.1)", border: "1.5px solid hsl(148 60% 60%)", color: "hsl(148 60% 30%)" }}>
              Pilih Semua
            </button>
            <button onClick={clearForDay} className="text-xs font-bold px-3 py-1 rounded-lg transition-all"
              style={{ background: "hsl(0 80% 55% / 0.1)", border: "1.5px solid hsl(0 80% 70%)", color: "hsl(0 80% 45%)" }}>
              Hapus Semua
            </button>
          </div>
        </div>

        <div className="space-y-2 max-h-72 overflow-y-auto guild-scroll pr-1">
          {students.map((s, i) => {
            const selected = currentDayMembers.includes(s.id);
            return (
              <div key={s.id} onClick={() => toggleMember(s.id)}
                className="flex items-center gap-3 rounded-xl px-4 py-3 cursor-pointer transition-all"
                style={{
                  background: selected ? "hsl(148 60% 38% / 0.1)" : i % 2 === 0 ? "hsl(38 55% 97%)" : "hsl(38 50% 94%)",
                  border: `1.5px solid ${selected ? "hsl(148 60% 50%)" : "hsl(38 40% 85%)"}`,
                }}>
                <div className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
                  style={{
                    background: selected ? "hsl(148 60% 38%)" : "hsl(38 60% 96%)",
                    border: `2px solid ${selected ? "hsl(148 60% 38%)" : "hsl(38 40% 75%)"}`,
                  }}>
                  {selected && <Check className="w-3 h-3 text-white" />}
                </div>
                <span className="text-lg">{getGenderAvatar(s.gender)}</span>
                <span className="flex-1 text-sm font-semibold" style={{ color: "hsl(28 50% 18%)" }}>{s.name}</span>
                <RoleBadge role={s.role} size="xs" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ── Pengaturan Libur ── */
const TIMEZONE_OPTIONS = [
  { value: "Asia/Jakarta", label: "WIB (Jakarta)" },
  { value: "Asia/Makassar", label: "WITA (Makassar)" },
  { value: "Asia/Jayapura", label: "WIT (Jayapura)" },
];

const MONTH_NAMES = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function PengaturanLibur() {
  const { holidays, timezone, addHoliday, removeHoliday, setTimezone } = useHoliday();
  const [newDate, setNewDate] = useState("");
  const [newName, setNewName] = useState("");
  const [filterMonth, setFilterMonth] = useState(new Date().getMonth()); // 0-11

  const handleAdd = async () => {
    if (!newDate || !newName.trim()) return;
    await addHoliday(newDate, newName.trim());
    setNewDate("");
    setNewName("");
  };

  const filteredHolidays = holidays.filter((h) => {
    const month = parseInt(h.date.split("-")[1], 10) - 1;
    return month === filterMonth;
  });

  return (
    <div>
      <SectionHeader icon="📅" title="Pengaturan Libur & Timezone" />

      {/* Timezone */}
      <div className="mb-6">
        <label className="text-sm font-bold mb-2 block" style={{ color: "hsl(28 50% 18%)" }}>🌍 Zona Waktu</label>
        <div className="flex gap-2">
          {TIMEZONE_OPTIONS.map((tz) => (
            <button key={tz.value} onClick={() => setTimezone(tz.value)}
              className="px-4 py-2 rounded-xl text-sm font-bold transition-all"
              style={{
                background: timezone === tz.value ? "linear-gradient(135deg, hsl(43 96% 50%), hsl(38 90% 42%))" : "hsl(38 55% 95%)",
                color: timezone === tz.value ? "hsl(28 50% 10%)" : "hsl(28 40% 40%)",
                border: `2px solid ${timezone === tz.value ? "hsl(43 96% 50%)" : "hsl(38 40% 80%)"}`,
              }}>
              {tz.label}
            </button>
          ))}
        </div>
      </div>

      {/* Add Holiday */}
      <div className="mb-6">
        <label className="text-sm font-bold mb-2 block" style={{ color: "hsl(28 50% 18%)" }}>🎌 Tambah Hari Libur</label>
        <p className="text-xs font-semibold mb-2" style={{ color: "hsl(28 30% 50%)" }}>
          🇮🇩 Libur Nasional Indonesia (termasuk Cuti Bersama) dimuat otomatis. Anda juga bisa menambahkan hari libur sendiri di bawah ini.
        </p>
        <div className="flex flex-wrap gap-2">
          <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)}
            className="rounded-xl px-4 py-2 text-sm font-semibold outline-none"
            style={{ background: "hsl(38 60% 96%)", border: "2px solid hsl(38 40% 80%)", color: "hsl(28 50% 18%)" }} />
          <input type="text" placeholder="Nama hari libur..." value={newName} onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            className="flex-1 min-w-40 rounded-xl px-4 py-2 text-sm font-semibold outline-none"
            style={{ background: "hsl(38 60% 96%)", border: "2px solid hsl(38 40% 80%)", color: "hsl(28 50% 18%)" }} />
          <button onClick={handleAdd} className="btn-gold flex items-center gap-1 text-sm px-4 py-2">
            <Plus className="w-4 h-4" /> Tambah
          </button>
        </div>
      </div>

      {/* Month filter */}
      <div className="mb-4">
        <label className="text-sm font-bold mb-2 block" style={{ color: "hsl(28 50% 18%)" }}>📆 Filter Bulan</label>
        <div className="flex flex-wrap gap-1">
          {MONTH_NAMES.map((m, i) => (
            <button key={i} onClick={() => setFilterMonth(i)}
              className="px-3 py-1 rounded-lg text-xs font-bold transition-all"
              style={{
                background: filterMonth === i ? "hsl(218 75% 52%)" : "hsl(38 55% 95%)",
                color: filterMonth === i ? "white" : "hsl(28 40% 40%)",
                border: `1.5px solid ${filterMonth === i ? "hsl(218 75% 52%)" : "hsl(38 40% 82%)"}`,
              }}>
              {m.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>

      {/* Holiday list */}
      <div className="space-y-2 max-h-72 overflow-y-auto guild-scroll pr-1">
        {filteredHolidays.length === 0 && (
          <p className="text-center text-sm py-6 font-semibold" style={{ color: "hsl(28 30% 55%)" }}>
            Tidak ada hari libur di bulan {MONTH_NAMES[filterMonth]}
          </p>
        )}
        {filteredHolidays.map((h) => {
          const d = new Date(h.date + "T00:00:00");
          const dateStr = d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
          const meta =
            h.type === "national"
              ? { emoji: "🇮🇩", label: "Nasional", color: "hsl(0 80% 55%)", bg: "hsl(0 80% 55% / 0.06)", border: "hsl(0 80% 75%)", deletable: false }
              : h.type === "cuti_bersama"
              ? { emoji: "🏖️", label: "Cuti Bersama", color: "hsl(28 85% 45%)", bg: "hsl(38 90% 50% / 0.08)", border: "hsl(38 80% 65%)", deletable: true }
              : { emoji: "🎌", label: "Manual", color: "hsl(218 75% 45%)", bg: "hsl(218 75% 52% / 0.06)", border: "hsl(218 75% 75%)", deletable: true };
          return (
            <div key={h.id} className="flex items-center gap-3 rounded-xl px-4 py-3"
              style={{ background: meta.bg, border: `1.5px solid ${meta.border}` }}>
              <span className="text-lg">{meta.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate" style={{ color: "hsl(28 50% 18%)" }}>{h.name}</p>
                <p className="text-xs font-semibold" style={{ color: "hsl(28 30% 50%)" }}>{dateStr}</p>
              </div>
              <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap flex-shrink-0"
                style={{ background: `${meta.color}18`, border: `1.5px solid ${meta.color}55`, color: meta.color }}>
                {meta.label}
              </span>
              {meta.deletable ? (
                <button onClick={() => removeHoliday(h.id)} className="p-1.5 rounded-lg transition-colors hover:opacity-70 flex-shrink-0" style={{ color: "hsl(0 80% 55%)" }}>
                  <Trash2 className="w-4 h-4" />
                </button>
              ) : (
                <span className="w-7 flex-shrink-0" aria-hidden="true" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Profil Guru ── */
function ProfilGuru() {
  const { profile, saveProfile } = useTeacherProfile();
  const [saved, setSaved] = useState(false);

  const handleChange = (field: string, value: string) => {
    saveProfile({ [field]: value });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const fields = [
    { key: "name", label: "Nama Guru", placeholder: "Contoh: Mukhamad Agus Sahrul Alwi, S.Pd.", icon: "👨‍🏫" },
    { key: "school", label: "Lembaga / Sekolah", placeholder: "Contoh: SDN Pule 1", icon: "🏫" },
    { key: "district", label: "Kecamatan", placeholder: "Contoh: Kandat", icon: "📍" },
  ];

  return (
    <div>
      <SectionHeader icon="👤" title="Profil Guru" />
      <p className="text-xs font-semibold mb-4" style={{ color: "hsl(28 30% 50%)" }}>
        Data profil ini digunakan untuk mengisi narasi Lore (cerita pembuka) secara otomatis sesuai dengan sekolah dan kecamatan Anda.
      </p>
      <div className="space-y-4 max-w-md">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="text-xs font-bold mb-1 flex items-center gap-1" style={{ color: "hsl(28 50% 18%)" }}>
              {f.icon} {f.label}
            </label>
            <input
              type="text"
              value={(profile as any)[f.key] || ""}
              onChange={(e) => handleChange(f.key, e.target.value)}
              placeholder={f.placeholder}
              className="w-full rounded-xl px-4 py-3 text-sm font-semibold outline-none transition-all focus:ring-2"
              style={{
                background: "hsl(38 60% 96%)",
                border: "2px solid hsl(38 40% 80%)",
                color: "hsl(28 50% 18%)",
              }}
            />
          </div>
        ))}
      </div>
      {saved && (
        <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold animate-fade-in"
          style={{ background: "hsl(148 60% 38% / 0.15)", border: "1px solid hsl(148 60% 38% / 0.3)", color: "hsl(148 60% 40%)" }}>
          ✅ Tersimpan otomatis!
        </div>
      )}
    </div>
  );
}

/* ── Reusable sub-components ── */
function SectionHeader({ icon, title, timestamp, exp, onExportCsv, onExportPdf }: {
  icon: string; title: string; timestamp?: string;
  exp?: ReturnType<typeof useExportLabel>;
  onExportCsv?: () => void; onExportPdf?: () => void;
}) {
  return (
    <div className="mb-6 space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="font-bold text-lg flex items-center gap-2" style={{ fontFamily: "Cinzel, serif", color: "hsl(28 50% 18%)" }}>
          {icon} {title}
        </h2>
        {timestamp && (
          <span className="text-xs font-semibold px-3 py-1 rounded-full" style={{ background: "hsl(43 96% 50% / 0.15)", color: "hsl(43 96% 35%)" }}>
            🕐 {timestamp}
          </span>
        )}
      </div>
      {(onExportCsv || onExportPdf) && exp && (
        <div className="flex items-center gap-2 flex-wrap">
          {/* Mode toggle */}
          <div className="flex rounded-lg overflow-hidden" style={{ border: "1.5px solid hsl(38 40% 80%)" }}>
            {([{ v: "date" as const, l: "📅 Tanggal" }, { v: "month" as const, l: "📆 Bulan" }]).map((m) => (
              <button key={m.v} onClick={() => exp.setMode(m.v)}
                className="px-3 py-1.5 text-xs font-bold transition-all"
                style={{
                  background: exp.mode === m.v ? "hsl(43 96% 50%)" : "hsl(38 60% 96%)",
                  color: exp.mode === m.v ? "white" : "hsl(28 40% 40%)",
                }}>
                {m.l}
              </button>
            ))}
          </div>

          {/* Date or Month input */}
          {exp.mode === "date" ? (
            <input type="date" value={exp.date} onChange={(e) => exp.setDate(e.target.value)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold outline-none"
              style={{ background: "hsl(38 60% 96%)", border: "1.5px solid hsl(38 40% 80%)", color: "hsl(28 50% 18%)" }} />
          ) : (
            <input type="month" value={exp.month} onChange={(e) => exp.setMonth(e.target.value)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold outline-none"
              style={{ background: "hsl(38 60% 96%)", border: "1.5px solid hsl(38 40% 80%)", color: "hsl(28 50% 18%)" }} />
          )}

          {onExportCsv && (
            <button onClick={onExportCsv} className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl transition-all hover:opacity-80"
              style={{ background: "hsl(148 60% 38%)", color: "white" }}>
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
          )}
          {onExportPdf && (
            <button onClick={onExportPdf} className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl transition-all hover:opacity-80"
              style={{ background: "hsl(0 70% 50%)", color: "white" }}>
              <Download className="w-3.5 h-3.5" /> PDF
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, color, icon }: { label: string; value: number; color: string; icon: string }) {
  return (
    <div className="rounded-xl px-4 py-3 flex items-center gap-3" style={{ background: `${color}11`, border: `2px solid ${color}55` }}>
      <span className="text-2xl">{icon}</span>
      <div>
        <p className="text-2xl font-black" style={{ color }}>{value}</p>
        <p className="text-xs font-bold" style={{ color: `${color}cc` }}>{label}</p>
      </div>
    </div>
  );
}

function EmptyState({ icon, message }: { icon: string; message: string }) {
  return (
    <div className="text-center py-12">
      <div className="text-5xl mb-4">{icon}</div>
      <p className="text-sm font-semibold" style={{ color: "hsl(28 30% 50%)" }}>{message}</p>
    </div>
  );
}
