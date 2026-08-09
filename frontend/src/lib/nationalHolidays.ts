// Fetches Indonesian national holidays (Hari Libur Nasional + Cuti Bersama)
// for the current year from a free, key-less public source.
// Source: https://github.com/guangrei/APIHariLibur_V2 (served via GitHub raw, CORS enabled)

export type NationalHolidayType = "national" | "cuti_bersama";

export interface NationalHoliday {
  date: string; // YYYY-MM-DD
  name: string;
  type: NationalHolidayType;
}

const SOURCE_URL =
  "https://raw.githubusercontent.com/guangrei/APIHariLibur_V2/main/holidays.json";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Fetch Indonesian national holidays for the current year.
 * Returns an empty array on any failure (offline / API down) so the app
 * keeps working with manually-added holidays only.
 */
export async function fetchNationalHolidays(): Promise<NationalHoliday[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(SOURCE_URL, {
      signal: controller.signal,
      cache: "no-cache",
    });
    clearTimeout(timer);
    if (!res.ok) return [];

    const data = (await res.json()) as Record<string, { summary?: string }>;
    const result: NationalHoliday[] = [];

    for (const key of Object.keys(data)) {
      if (key === "info" || !DATE_RE.test(key)) continue;
      const summary = (data[key]?.summary || "").trim();
      if (!summary) continue;
      const isCutiBersama = /cuti bersama/i.test(summary);
      result.push({
        date: key,
        name: summary,
        type: isCutiBersama ? "cuti_bersama" : "national",
      });
    }

    result.sort((a, b) => a.date.localeCompare(b.date));
    return result;
  } catch {
    return [];
  }
}
