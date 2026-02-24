import { useState, useCallback } from "react";

export interface TeacherProfile {
  name: string;
  school: string;       // Lembaga (e.g. "SDN Pule 1")
  district: string;     // Kecamatan (e.g. "Kandat")
}

const STORAGE_KEY = "teacher_profile";

const DEFAULT_PROFILE: TeacherProfile = {
  name: "",
  school: "SDN Pule 1",
  district: "Kandat",
};

function loadProfile(): TeacherProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
  } catch {}
  return { ...DEFAULT_PROFILE };
}

export function useTeacherProfile() {
  const [profile, setProfileState] = useState<TeacherProfile>(loadProfile);

  const saveProfile = useCallback((updates: Partial<TeacherProfile>) => {
    setProfileState((prev) => {
      const next = { ...prev, ...updates };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { profile, saveProfile };
}

/** Static read (for components that don't need reactivity) */
export function getTeacherProfile(): TeacherProfile {
  return loadProfile();
}
