import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Holiday {
  id: number;
  date: string; // YYYY-MM-DD
  name: string;
}

interface HolidayContextType {
  holidays: Holiday[];
  timezone: string;
  loading: boolean;
  todayHoliday: Holiday | null;
  isHoliday: boolean;
  isSunday: boolean;
  isOffDay: boolean; // Sunday OR holiday
  offDayLabel: string;
  addHoliday: (date: string, name: string) => Promise<void>;
  removeHoliday: (id: number) => Promise<void>;
  setTimezone: (tz: string) => Promise<void>;
}

const HolidayContext = createContext<HolidayContextType | null>(null);

function getLocalDate(tz: string): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: tz }); // YYYY-MM-DD
}

function getLocalDay(tz: string): number {
  return new Date(new Date().toLocaleString("en-US", { timeZone: tz })).getDay();
}

export function HolidayProvider({ children }: { children: ReactNode }) {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [timezone, setTimezoneState] = useState("Asia/Jakarta");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [holidayRes, gsRes] = await Promise.all([
        supabase.from("holidays").select("*").order("date"),
        supabase.from("game_state").select("timezone").eq("id", 1).maybeSingle(),
      ]);
      if (holidayRes.data) setHolidays(holidayRes.data);
      if (gsRes.data) setTimezoneState((gsRes.data as any).timezone || "Asia/Jakarta");
      setLoading(false);
    }
    load();
  }, []);

  const today = getLocalDate(timezone);
  const dayOfWeek = getLocalDay(timezone);
  const isSunday = dayOfWeek === 0;
  const todayHoliday = holidays.find((h) => h.date === today) || null;
  const isHoliday = !!todayHoliday;
  const isOffDay = isSunday || isHoliday;
  const offDayLabel = isHoliday
    ? `🎌 ${todayHoliday!.name}`
    : isSunday
    ? "🌙 Hari Minggu — Libur Istirahat"
    : "";

  const addHoliday = useCallback(async (date: string, name: string) => {
    const { data } = await supabase.from("holidays").insert({ date, name }).select().single();
    if (data) setHolidays((prev) => [...prev, data].sort((a, b) => a.date.localeCompare(b.date)));
  }, []);

  const removeHoliday = useCallback(async (id: number) => {
    await supabase.from("holidays").delete().eq("id", id);
    setHolidays((prev) => prev.filter((h) => h.id !== id));
  }, []);

  const setTimezone = useCallback(async (tz: string) => {
    setTimezoneState(tz);
    await supabase.from("game_state").update({ timezone: tz, updated_at: new Date().toISOString() }).eq("id", 1);
  }, []);

  return (
    <HolidayContext.Provider value={{ holidays, timezone, loading, todayHoliday, isHoliday, isSunday, isOffDay, offDayLabel, addHoliday, removeHoliday, setTimezone }}>
      {children}
    </HolidayContext.Provider>
  );
}

export function useHoliday() {
  const ctx = useContext(HolidayContext);
  if (!ctx) throw new Error("useHoliday must be used within HolidayProvider");
  return ctx;
}
