import { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { createGuestStorage, createCloudStorage, type GameStorage } from "@/lib/gameStorage";
import { fetchNationalHolidays, type NationalHoliday } from "@/lib/nationalHolidays";

export type HolidayType = "manual" | "national" | "cuti_bersama";

interface Holiday {
  id: number | string;
  date: string;
  name: string;
  type: HolidayType;
}

interface HolidayContextType {
  holidays: Holiday[];
  timezone: string;
  loading: boolean;
  todayHoliday: Holiday | null;
  isHoliday: boolean;
  isSunday: boolean;
  isOffDay: boolean;
  offDayLabel: string;
  addHoliday: (date: string, name: string) => Promise<void>;
  removeHoliday: (id: number | string) => Promise<void>;
  setTimezone: (tz: string) => Promise<void>;
}

const HolidayContext = createContext<HolidayContextType | null>(null);

function getLocalDate(tz: string): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: tz });
}

function getLocalDay(tz: string): number {
  return new Date(new Date().toLocaleString("en-US", { timeZone: tz })).getDay();
}

export function HolidayProvider({ children }: { children: ReactNode }) {
  const { authMode, userId, loading: authLoading } = useAuth();
  const [customHolidays, setCustomHolidays] = useState<Holiday[]>([]);
  const [nationalHolidays, setNationalHolidays] = useState<NationalHoliday[]>([]);
  const [excludedDates, setExcludedDates] = useState<string[]>([]);
  const [timezone, setTimezoneState] = useState("Asia/Jakarta");
  const [loading, setLoading] = useState(true);

  const storage = useMemo<GameStorage | null>(() => {
    if (authMode === "guest") return createGuestStorage();
    if (userId) return createCloudStorage(userId);
    return null;
  }, [authMode, userId]);

  // Fetch Indonesian national holidays once (independent of auth/storage).
  useEffect(() => {
    fetchNationalHolidays().then(setNationalHolidays);
  }, []);

  useEffect(() => {
    if (authLoading || !storage) return;

    async function load() {
      const [holidayRes, gs] = await Promise.all([
        supabase.from("holidays").select("*").order("date"),
        storage!.loadGameState(),
      ]);
      if (holidayRes.data) {
        setCustomHolidays(
          holidayRes.data.map((h: any) => ({ id: h.id, date: h.date, name: h.name, type: "manual" as const }))
        );
      }
      if (gs) {
        setTimezoneState((gs as any).timezone || "Asia/Jakarta");
        const excluded = (gs as any).excluded_holidays;
        if (Array.isArray(excluded)) setExcludedDates(excluded);
      }
      setLoading(false);
    }
    load();
  }, [authLoading, storage]);

  // Merge manual + national + cuti bersama (minus removed cuti bersama), de-duped by date.
  const holidays = useMemo<Holiday[]>(() => {
    const manualDates = new Set(customHolidays.map((h) => h.date));
    const autoHolidays: Holiday[] = nationalHolidays
      .filter((h) => !(h.type === "cuti_bersama" && excludedDates.includes(h.date)))
      .filter((h) => !manualDates.has(h.date))
      .map((h) => ({ id: `auto-${h.date}`, date: h.date, name: h.name, type: h.type }));
    return [...customHolidays, ...autoHolidays].sort((a, b) => a.date.localeCompare(b.date));
  }, [customHolidays, nationalHolidays, excludedDates]);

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
    if (data)
      setCustomHolidays((prev) =>
        [...prev, { id: data.id, date: data.date, name: data.name, type: "manual" as const }].sort((a, b) =>
          a.date.localeCompare(b.date)
        )
      );
  }, []);

  const removeHoliday = useCallback(
    async (id: number | string) => {
      // Manual holiday (DB row) -> delete from Supabase.
      if (typeof id === "number") {
        await supabase.from("holidays").delete().eq("id", id);
        setCustomHolidays((prev) => prev.filter((h) => h.id !== id));
        return;
      }
      // Auto holiday (e.g. cuti bersama) -> mark its date as excluded and persist.
      const date = id.replace(/^auto-/, "");
      setExcludedDates((prev) => {
        if (prev.includes(date)) return prev;
        const next = [...prev, date];
        if (storage) storage.updateGameState({ excluded_holidays: next });
        return next;
      });
    },
    [storage]
  );

  const setTimezone = useCallback(
    async (tz: string) => {
      setTimezoneState(tz);
      if (storage) await storage.updateGameState({ timezone: tz });
    },
    [storage]
  );

  return (
    <HolidayContext.Provider
      value={{ holidays, timezone, loading, todayHoliday, isHoliday, isSunday, isOffDay, offDayLabel, addHoliday, removeHoliday, setTimezone }}
    >
      {children}
    </HolidayContext.Provider>
  );
}

export function useHoliday() {
  const ctx = useContext(HolidayContext);
  if (!ctx) throw new Error("useHoliday must be used within HolidayProvider");
  return ctx;
}
