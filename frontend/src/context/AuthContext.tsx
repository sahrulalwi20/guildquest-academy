import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { hasGuestData, clearGuestData } from "@/lib/gameStorage";
import type { User } from "@supabase/supabase-js";

export type AuthMode = "guest" | "authenticated";

interface AuthContextType {
  authMode: AuthMode;
  user: User | null;
  userId: string | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<{ error?: string }>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  startAsGuest: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

async function migrateGuestData(uid: string) {
  if (!hasGuestData()) return;

  try {
    const guestStudents = localStorage.getItem("guest_students");
    if (guestStudents) {
      const students = JSON.parse(guestStudents);
      if (students.length > 0) {
        await supabase.from("students").insert(
          students.map((s: any) => ({
            name: s.name,
            avatar: s.avatar,
            role: s.role,
            gender: s.gender,
            sort_order: s.sort_order || 0,
            user_id: uid,
          }))
        );
      }
    }

    const guestGS = localStorage.getItem("guest_game_state");
    if (guestGS) {
      const gs = JSON.parse(guestGS);
      const patch: Record<string, any> = {};
      for (const [key, value] of Object.entries(gs)) {
        if (key !== "id" && key !== "user_id" && key !== "updated_at") {
          patch[key] = value;
        }
      }
      if (Object.keys(patch).length > 0) {
        await supabase.from("game_state").update({ ...patch, updated_at: new Date().toISOString() }).eq("user_id", uid);
      }
    }

    const guestSH = localStorage.getItem("guest_score_history");
    if (guestSH) {
      const history = JSON.parse(guestSH);
      if (history.length > 0) {
        await supabase.from("score_history").insert(
          history.map((h: any) => ({ subject: h.subject, scores: h.scores, user_id: uid }))
        );
      }
    }

    clearGuestData();
  } catch (err) {
    console.error("Guest data migration error:", err);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>("guest");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser(session.user);
        setAuthMode("authenticated");

        if (event === "SIGNED_IN") {
          try {
            await supabase.rpc("setup_new_user");
          } catch (e) {
            console.error("setup_new_user error:", e);
          }
          await migrateGuestData(session.user.id);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        setAuthMode("authenticated");
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) return { error: error.message };
    return {};
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    return {};
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setAuthMode("guest");
  }, []);

  const startAsGuest = useCallback(() => {
    setAuthMode("guest");
  }, []);

  return (
    <AuthContext.Provider
      value={{
        authMode,
        user,
        userId: user?.id || null,
        loading,
        signUp,
        signIn,
        signOut,
        startAsGuest,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
