import { supabase } from "@/integrations/supabase/client";

// ─── localStorage Keys ──────────────────────────────────────────────
const GS_KEY = "guest_game_state";
const STU_KEY = "guest_students";
const SH_KEY = "guest_score_history";

function guestGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function guestSet(key: string, value: any) {
  localStorage.setItem(key, JSON.stringify(value));
}

let _nextId = Date.now();
function nextId() {
  return ++_nextId;
}

// ─── Storage Interface ──────────────────────────────────────────────
export interface GameStorage {
  loadGameState(): Promise<any | null>;
  updateGameState(patch: Record<string, any>): Promise<void>;
  loadStudents(): Promise<any[]>;
  insertStudent(data: any): Promise<any>;
  updateStudent(id: number, updates: Record<string, any>): Promise<void>;
  deleteStudent(id: number): Promise<void>;
  deleteAllStudents(): Promise<void>;
  loadScoreHistory(): Promise<any[]>;
  insertScoreHistory(data: { subject: string; scores: any }): Promise<any>;
  deleteScoreHistory(id: number): Promise<void>;
}

// ─── Guest (localStorage) Storage ───────────────────────────────────
export function createGuestStorage(): GameStorage {
  return {
    async loadGameState() {
      return guestGet(GS_KEY, null);
    },
    async updateGameState(patch) {
      const current = guestGet(GS_KEY, {});
      guestSet(GS_KEY, { ...current, ...patch, updated_at: new Date().toISOString() });
    },
    async loadStudents() {
      return guestGet(STU_KEY, []);
    },
    async insertStudent(data) {
      const students = guestGet<any[]>(STU_KEY, []);
      const newStudent = { ...data, id: nextId(), created_at: new Date().toISOString() };
      students.push(newStudent);
      guestSet(STU_KEY, students);
      return newStudent;
    },
    async updateStudent(id, updates) {
      const students = guestGet<any[]>(STU_KEY, []);
      const idx = students.findIndex((s) => s.id === id);
      if (idx >= 0) {
        students[idx] = { ...students[idx], ...updates };
        guestSet(STU_KEY, students);
      }
    },
    async deleteStudent(id) {
      guestSet(
        STU_KEY,
        guestGet<any[]>(STU_KEY, []).filter((s) => s.id !== id)
      );
    },
    async deleteAllStudents() {
      guestSet(STU_KEY, []);
    },
    async loadScoreHistory() {
      return guestGet(SH_KEY, []);
    },
    async insertScoreHistory(data) {
      const history = guestGet<any[]>(SH_KEY, []);
      const entry = { ...data, id: nextId(), created_at: new Date().toISOString() };
      history.unshift(entry);
      guestSet(SH_KEY, history);
      return entry;
    },
    async deleteScoreHistory(id) {
      guestSet(
        SH_KEY,
        guestGet<any[]>(SH_KEY, []).filter((h) => h.id !== id)
      );
    },
  };
}

// ─── Cloud (Supabase) Storage ───────────────────────────────────────
export function createCloudStorage(userId: string): GameStorage {
  return {
    async loadGameState() {
      const { data } = await supabase.from("game_state").select("*").eq("user_id", userId).maybeSingle();
      return data;
    },
    async updateGameState(patch) {
      await supabase
        .from("game_state")
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq("user_id", userId);
    },
    async loadStudents() {
      const { data } = await supabase.from("students").select("*").eq("user_id", userId).order("sort_order");
      return data || [];
    },
    async insertStudent(data) {
      const { data: result } = await supabase
        .from("students")
        .insert({ ...data, user_id: userId })
        .select()
        .single();
      return result;
    },
    async updateStudent(id, updates) {
      await supabase.from("students").update(updates).eq("id", id).eq("user_id", userId);
    },
    async deleteStudent(id) {
      await supabase.from("students").delete().eq("id", id).eq("user_id", userId);
    },
    async deleteAllStudents() {
      await supabase.from("students").delete().eq("user_id", userId);
    },
    async loadScoreHistory() {
      const { data } = await supabase
        .from("score_history")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      return data || [];
    },
    async insertScoreHistory(data) {
      const { data: result } = await supabase
        .from("score_history")
        .insert({ ...data, user_id: userId })
        .select()
        .single();
      return result;
    },
    async deleteScoreHistory(id) {
      await supabase.from("score_history").delete().eq("id", id).eq("user_id", userId);
    },
  };
}

// ─── Helpers ────────────────────────────────────────────────────────
export function hasGuestData(): boolean {
  return !!(localStorage.getItem(STU_KEY) || localStorage.getItem(GS_KEY));
}

export function clearGuestData() {
  localStorage.removeItem(GS_KEY);
  localStorage.removeItem(STU_KEY);
  localStorage.removeItem(SH_KEY);
}
