import { useMemo, useState } from "react";
import { useGameData, type ScoreHistoryEntry } from "@/context/GameDataContext";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";

type ChartMode = "bar" | "line" | "radar";

const SUBJECT_COLORS = [
  "hsl(218 75% 52%)", "hsl(148 60% 38%)", "hsl(0 80% 55%)", "hsl(270 60% 55%)",
  "hsl(43 96% 45%)", "hsl(180 60% 40%)", "hsl(330 70% 50%)", "hsl(90 50% 40%)",
];

export default function ScoreChart() {
  const { students, scoreHistory } = useGameData();
  const [chartMode, setChartMode] = useState<ChartMode>("bar");
  const [selectedStudentId, setSelectedStudentId] = useState<string | "all">("all");

  // Get unique subjects from history
  const subjects = useMemo(() => {
    const unique = new Map<string, ScoreHistoryEntry[]>();
    scoreHistory.forEach((entry) => {
      const key = entry.subject || "Tanpa Mapel";
      if (!unique.has(key)) unique.set(key, []);
      unique.get(key)!.push(entry);
    });
    return unique;
  }, [scoreHistory]);

  // Bar/Line chart data: each student as a row, each subject as a bar/line
  const perStudentData = useMemo(() => {
    const subjectNames = Array.from(subjects.keys());
    return students.map((s) => {
      const row: Record<string, any> = { name: s.name.length > 10 ? s.name.slice(0, 10) + "…" : s.name, fullName: s.name };
      subjectNames.forEach((subj) => {
        const entries = subjects.get(subj) || [];
        // Use the latest entry for this subject
        const latest = entries[0];
        if (latest) {
          row[subj] = latest.scores[String(s.id)] ?? null;
        }
      });
      return row;
    });
  }, [students, subjects]);

  // Per-student timeline data (for single student view)
  const studentTimelineData = useMemo(() => {
    if (selectedStudentId === "all") return [];
    return scoreHistory
      .filter((entry) => entry.scores[selectedStudentId] !== undefined)
      .reverse()
      .map((entry) => ({
        subject: entry.subject || "Tanpa Mapel",
        date: new Date(entry.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
        nilai: entry.scores[selectedStudentId] ?? 0,
      }));
  }, [scoreHistory, selectedStudentId]);

  // Radar data: average per subject per student
  const radarData = useMemo(() => {
    return Array.from(subjects.entries()).map(([subj, entries]) => {
      const row: Record<string, any> = { subject: subj };
      const latest = entries[0];
      if (latest) {
        students.forEach((s) => {
          row[s.name] = latest.scores[String(s.id)] ?? 0;
        });
      }
      return row;
    });
  }, [subjects, students]);

  const subjectNames = Array.from(subjects.keys());

  if (scoreHistory.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-4xl mb-3">📊</div>
        <p className="text-sm font-semibold" style={{ color: "hsl(28 30% 50%)" }}>
          Belum ada riwayat nilai untuk divisualisasikan.
        </p>
        <p className="text-xs mt-1" style={{ color: "hsl(28 30% 60%)" }}>
          Masukkan nilai di halaman Quest untuk mulai melihat grafik.
        </p>
      </div>
    );
  }

  const modes: { key: ChartMode; label: string; icon: string }[] = [
    { key: "bar", label: "Batang", icon: "📊" },
    { key: "line", label: "Garis", icon: "📈" },
    { key: "radar", label: "Radar", icon: "🎯" },
  ];

  return (
    <div>
      {/* Chart mode + student selector */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {modes.map((m) => (
          <button key={m.key} onClick={() => setChartMode(m.key)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
            style={{
              background: chartMode === m.key ? "linear-gradient(135deg, hsl(218 75% 52%), hsl(218 75% 42%))" : "hsl(218 30% 95%)",
              color: chartMode === m.key ? "white" : "hsl(218 50% 35%)",
              border: `2px solid ${chartMode === m.key ? "hsl(218 75% 52%)" : "hsl(218 30% 80%)"}`,
            }}>
            {m.icon} {m.label}
          </button>
        ))}

        <div className="ml-auto">
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold outline-none"
            style={{ background: "hsl(38 55% 95%)", border: "2px solid hsl(38 40% 80%)", color: "hsl(28 50% 20%)" }}
          >
            <option value="all">👥 Semua Siswa</option>
            {students.map((s) => (
              <option key={s.id} value={String(s.id)}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chart */}
      <div className="rounded-2xl p-4" style={{ background: "hsl(38 55% 98%)", border: "1px solid hsl(38 40% 85%)" }}>
        {selectedStudentId !== "all" && chartMode !== "radar" ? (
          /* Single student timeline */
          <div>
            <h4 className="text-xs font-bold mb-3" style={{ color: "hsl(28 40% 35%)" }}>
              📈 Perkembangan Nilai: {students.find((s) => String(s.id) === selectedStudentId)?.name}
            </h4>
            {studentTimelineData.length === 0 ? (
              <p className="text-center py-8 text-sm" style={{ color: "hsl(28 30% 55%)" }}>Belum ada data nilai untuk siswa ini.</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                {chartMode === "bar" ? (
                  <BarChart data={studentTimelineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(38 30% 85%)" />
                    <XAxis dataKey="subject" tick={{ fontSize: 11, fill: "hsl(28 40% 40%)" }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "hsl(28 40% 40%)" }} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(38 40% 80%)", fontSize: 12 }} />
                    <Bar dataKey="nilai" fill="hsl(218 75% 52%)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                ) : (
                  <LineChart data={studentTimelineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(38 30% 85%)" />
                    <XAxis dataKey="subject" tick={{ fontSize: 11, fill: "hsl(28 40% 40%)" }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "hsl(28 40% 40%)" }} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(38 40% 80%)", fontSize: 12 }} />
                    <Line type="monotone" dataKey="nilai" stroke="hsl(218 75% 52%)" strokeWidth={3} dot={{ r: 5, fill: "hsl(218 75% 52%)" }} />
                  </LineChart>
                )}
              </ResponsiveContainer>
            )}
          </div>
        ) : chartMode === "radar" ? (
          /* Radar chart */
          <div>
            <h4 className="text-xs font-bold mb-3" style={{ color: "hsl(28 40% 35%)" }}>🎯 Radar Nilai per Mata Pelajaran</h4>
            <ResponsiveContainer width="100%" height={350}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(38 30% 80%)" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "hsl(28 40% 35%)" }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9 }} />
                {selectedStudentId === "all" ? (
                  students.slice(0, 6).map((s, i) => (
                    <Radar key={s.id} name={s.name} dataKey={s.name}
                      stroke={SUBJECT_COLORS[i % SUBJECT_COLORS.length]}
                      fill={SUBJECT_COLORS[i % SUBJECT_COLORS.length]}
                      fillOpacity={0.15} strokeWidth={2} />
                  ))
                ) : (
                  <Radar name={students.find((s) => String(s.id) === selectedStudentId)?.name || ""}
                    dataKey={students.find((s) => String(s.id) === selectedStudentId)?.name || ""}
                    stroke="hsl(218 75% 52%)" fill="hsl(218 75% 52%)" fillOpacity={0.3} strokeWidth={2} />
                )}
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          /* All students bar/line chart */
          <div>
            <h4 className="text-xs font-bold mb-3" style={{ color: "hsl(28 40% 35%)" }}>
              {chartMode === "bar" ? "📊" : "📈"} Perbandingan Nilai Semua Siswa
            </h4>
            <ResponsiveContainer width="100%" height={Math.max(300, students.length * 18)}>
              {chartMode === "bar" ? (
                <BarChart data={perStudentData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(38 30% 85%)" />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: "hsl(28 40% 40%)" }} />
                  <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 10, fill: "hsl(28 40% 35%)" }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(38 40% 80%)", fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  {subjectNames.map((subj, i) => (
                    <Bar key={subj} dataKey={subj} fill={SUBJECT_COLORS[i % SUBJECT_COLORS.length]} radius={[0, 6, 6, 0]} />
                  ))}
                </BarChart>
              ) : (
                <LineChart data={perStudentData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(38 30% 85%)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(28 40% 40%)" }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "hsl(28 40% 40%)" }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(38 40% 80%)", fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  {subjectNames.map((subj, i) => (
                    <Line key={subj} type="monotone" dataKey={subj} stroke={SUBJECT_COLORS[i % SUBJECT_COLORS.length]} strokeWidth={2}
                      dot={{ r: 4, fill: SUBJECT_COLORS[i % SUBJECT_COLORS.length] }} />
                  ))}
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Subject color legend */}
      {subjectNames.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {subjectNames.map((subj, i) => (
            <span key={subj} className="inline-flex items-center gap-1.5 text-xs font-bold px-2 py-1 rounded-full"
              style={{ background: `${SUBJECT_COLORS[i % SUBJECT_COLORS.length]}15`, color: SUBJECT_COLORS[i % SUBJECT_COLORS.length], border: `1px solid ${SUBJECT_COLORS[i % SUBJECT_COLORS.length]}40` }}>
              <span className="w-2 h-2 rounded-full" style={{ background: SUBJECT_COLORS[i % SUBJECT_COLORS.length] }} />
              {subj}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
