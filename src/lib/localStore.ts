// @/lib/localStore.ts
export interface UserProfile {
  name: string;
  age: string;
  q1?: string;
  q2?: string;
  q3?: string;
  q4?: string;
  q5_usedOtherTools?: string;
  q6_toolFeedback?: string;
  createdAt: string;
}

export interface RelapseLog {
  timestamp: string;
  streakLost: string;
  reason: string;
}

export interface AudioSessionLog {
  timestamp: string;
  duration: number;
  type: string;
}

const PROFILE_KEY = "urge_relief_profile";
const RESET_KEY = "streak_last_reset";
const RELAPSE_KEY = "relapse_logs";
const URGES_KEY = "urges_logs";
const AUDIO_KEY = "audio_sessions_logs";

export const getUserProfile = (): UserProfile | null => {
  if (typeof window === "undefined") return null;
  try {
    const data = localStorage.getItem(PROFILE_KEY);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    return null;
  }
};

export const saveUserProfile = (profile: Partial<UserProfile>): UserProfile => {
  const existing = getUserProfile() || {
    name: "User",
    age: "25",
    createdAt: new Date().toISOString(),
  };
  const updated: UserProfile = { ...existing, ...profile };
  if (typeof window !== "undefined") {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
  }
  return updated;
};

export const getStreakLastReset = (): number => {
  if (typeof window === "undefined") return Date.now();
  try {
    const stored = localStorage.getItem(RESET_KEY);
    if (stored) return parseInt(stored, 10);
    const now = Date.now();
    localStorage.setItem(RESET_KEY, now.toString());
    return now;
  } catch (e) {
    return Date.now();
  }
};

export const setStreakLastReset = (timestamp: number): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem(RESET_KEY, timestamp.toString());
  }
};

export const getRelapseLogs = (): RelapseLog[] => {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(RELAPSE_KEY) || "[]");
  } catch (e) {
    return [];
  }
};

export const addRelapseLog = (log: RelapseLog): void => {
  if (typeof window === "undefined") return;
  try {
    const existing = getRelapseLogs();
    existing.push(log);
    localStorage.setItem(RELAPSE_KEY, JSON.stringify(existing));
    setStreakLastReset(Date.now());
  } catch (e) {
    console.error("Error saving relapse log locally", e);
  }
};

export const getUrgesLogs = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(URGES_KEY) || "[]");
  } catch (e) {
    return [];
  }
};

export const addUrgeLog = (): void => {
  if (typeof window === "undefined") return;
  try {
    const existing = getUrgesLogs();
    existing.push(new Date().toISOString());
    localStorage.setItem(URGES_KEY, JSON.stringify(existing));
  } catch (e) {
    console.error("Error saving urge log locally", e);
  }
};

export const getAudioSessions = (): AudioSessionLog[] => {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(AUDIO_KEY) || "[]");
  } catch (e) {
    return [];
  }
};

export const addAudioSession = (session: AudioSessionLog): void => {
  if (typeof window === "undefined") return;
  try {
    const existing = getAudioSessions();
    existing.push(session);
    localStorage.setItem(AUDIO_KEY, JSON.stringify(existing));
  } catch (e) {
    console.error("Error saving audio session log locally", e);
  }
};

export const clearAllLocalData = (): void => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(PROFILE_KEY);
  localStorage.removeItem(RESET_KEY);
  localStorage.removeItem(RELAPSE_KEY);
  localStorage.removeItem(URGES_KEY);
  localStorage.removeItem(AUDIO_KEY);
  localStorage.removeItem("taskDate");
  localStorage.removeItem("dailyTasks");
  localStorage.removeItem("last_relapse_reason");
  localStorage.removeItem("hasSeenSocialPopup");
};
