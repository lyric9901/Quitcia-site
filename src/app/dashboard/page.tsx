// @/app/dashboard/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  query,
  where,
} from "firebase/firestore";
import {
  User,
  X,
  Check,
  RotateCcw,
  Flame,
  Zap,
  Calendar,
  Clock,
  Timer,
  Hourglass,
  Siren,
  AlertTriangle,
  type LucideIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import BottomNav from "@/components/BottomNav";
import FeedbackScreen from "@/components/FeedbackScreen";
import { usePostHog } from "posthog-js/react";

const TASKS = [
  "Drink a full glass of water",
  "Write down 3 things you're grateful for",
  "Do a 5-minute full-body stretch",
  "Read one chapter of a book",
  "Tidy your room for 10 minutes",
  "15-min walk without your phone",
  "Sit in silence for 5 minutes",
  "Send a kind message to a friend",
  "Listen to your favorite song",
  "Do 15 pushups or squats",
  "No social media for 2 hours",
  "Eat a piece of fresh fruit",
  "Journal your thoughts for 5 mins",
  "Splash cold water on your face",
  "Plan 3 goals for tomorrow",
  "Watch an educational video",
  "Practice a hobby for 20 mins",
  "Take 10 deep breaths outside",
  "Give yourself a compliment",
  "Visualize who you are becoming",
];

interface Task {
  id: number;
  text: string;
  completed: boolean;
}

// --- CIRCLE DISPLAY ---
const CircleDisplay = ({
  value,
  max,
  color,
  label,
  Icon,
}: {
  value: number;
  max: number;
  color: string;
  label: string;
  Icon: LucideIcon;
}) => {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const displayValue = value % max;
  const fillPercentage = displayValue / max;
  const strokeDashoffset = circumference - fillPercentage * circumference;
  const isResetting = displayValue === 0;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-14 h-14 flex items-center justify-center mb-1">
        <svg className="absolute top-0 left-0 w-full h-full transform -rotate-90">
          <circle cx="28" cy="28" r={radius} stroke="var(--muted)" strokeWidth="4" fill="transparent" />
          <circle
            cx="28"
            cy="28"
            r={radius}
            stroke={color}
            strokeWidth="4"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: isResetting ? "none" : "stroke-dashoffset 1s linear",
            }}
          />
        </svg>
        <span className="text-sm font-bold text-card-foreground relative z-10">{value}</span>
      </div>
      <div className="flex items-center gap-1 text-muted-foreground">
        <Icon className="w-3 h-3" />
        <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
      </div>
    </div>
  );
};

// --- STREAK TRACKER SECTION ---
const StreakSection = ({ lastReset }: { lastReset: number | null }) => {
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    if (!lastReset) return;

    const tick = () => {
      const diff = Math.floor((Date.now() - lastReset) / 1000);
      setTimeLeft({
        d: Math.floor(diff / 86400),
        h: Math.floor((diff % 86400) / 3600),
        m: Math.floor((diff % 3600) / 60),
        s: diff % 60,
      });
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [lastReset]);

  return (
    <div className="bg-card rounded-[1.6rem] p-5 shadow-sm border border-border w-full flex flex-col relative overflow-hidden">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-lg font-extrabold text-card-foreground flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-500" fill="currentColor" /> Current Streak
        </h2>
      </div>

      <div className="flex justify-between items-center px-1">
        <CircleDisplay value={timeLeft.d} max={30} color="#3b82f6" label="Days" Icon={Calendar} />
        <CircleDisplay value={timeLeft.h} max={24} color="#10b981" label="Hours" Icon={Hourglass} />
        <CircleDisplay value={timeLeft.m} max={60} color="#eab308" label="Mins" Icon={Timer} />
        <CircleDisplay value={timeLeft.s} max={60} color="#ef4444" label="Secs" Icon={Clock} />
      </div>
    </div>
  );
};

// --- RESET MODAL (2-step: confirm → optional reason) ---
type ResetStep = "confirm" | "reason";

const ResetModal = ({
  onClose,
  onSubmit,
  isSubmitting,
  reason,
  setReason,
  step,
  setStep,
}: {
  onClose: () => void;
  onSubmit: (finalReason: string) => void;
  isSubmitting: boolean;
  reason: string;
  setReason: (v: string) => void;
  step: ResetStep;
  setStep: (s: ResetStep) => void;
}) => {
  const handleSubmit = () => {
    // Reason is OPTIONAL — empty string is fine, API will fall back to "No reason provided"
    onSubmit(reason.trim() || "No reason provided");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 backdrop-blur-sm p-5"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white w-full max-w-sm rounded-3xl p-6 relative shadow-xl flex flex-col"
      >
        {step === "confirm" ? (
          // ---------- STEP 1: PERMISSION ----------
          <>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
              <h3 className="text-xl font-black text-slate-900">Reset Streak?</h3>
            </div>

            <p className="text-slate-600 text-sm mb-2">
              Are you sure you want to reset your streak? This will set your counter back to{" "}
              <span className="font-bold text-slate-800">zero</span>.
            </p>
            <p className="text-slate-500 text-xs italic mb-6">
              You&apos;ll be asked for a reason in the next step. It&apos;s optional.
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setStep("reason")}
                className="px-6 py-2 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-all"
              >
                Yes, Continue
              </button>
            </div>
          </>
        ) : (
          // ---------- STEP 2: OPTIONAL REASON ----------
          <>
            <h3 className="text-2xl font-black text-slate-900 mb-2">Relapse Log 💀</h3>
            <p className="text-slate-600 text-sm mb-6">
              What made you relapse?{" "}
              <span className="text-slate-400 font-medium">(optional)</span>
            </p>

            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-4 border border-slate-300 rounded-xl mb-6 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
              rows={4}
              placeholder="Be honest with yourself... (you can skip this)"
              autoFocus
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setStep("confirm")}
                disabled={isSubmitting}
                className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="px-6 py-2 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 disabled:opacity-50 transition-all"
              >
                {isSubmitting ? "Resetting..." : "Reset Streak"}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
};

// --- REFLECTION MODAL ---
const ReflectionModal = ({ onClose }: { onClose: () => void }) => {
  const [step, setStep] = useState(1);
  const [intensity, setIntensity] = useState(3);
  const [resolution, setResolution] = useState<string | null>(null);

  const handleDismiss = () => {
    localStorage.removeItem("lastAudioCompletionTime");
    onClose();
  };

  const handleSubmit = async () => {
    if (!resolution) return;
    try {
      if (auth.currentUser) {
        await addDoc(collection(db, "reflections"), {
          userId: auth.currentUser.uid,
          timestamp: serverTimestamp(),
          intensity: intensity,
          resolution: resolution,
        });
      }
      localStorage.removeItem("lastAudioCompletionTime");
      onClose();
    } catch (error) {
      console.error("Error saving reflection:", error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 backdrop-blur-sm p-5"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white w-full max-w-sm rounded-3xl p-6 relative shadow-xl flex flex-col items-center text-center"
      >
        <button
          onClick={handleDismiss}
          className="absolute top-4 left-4 text-slate-400 hover:text-slate-800 p-2 rounded-full hover:bg-slate-100 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {step === 1 ? (
          <div className="w-full mt-6">
            <h2 className="text-xl font-bold text-slate-800 mb-6">How is your urge now?</h2>
            <div className="flex items-center justify-center gap-4 mb-8">
              <span className="text-slate-400 font-bold">1</span>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <span className="text-slate-400 font-bold">5</span>
            </div>
            <div className="text-3xl font-black text-blue-500 mb-8">{intensity}</div>
            <button
              onClick={() => setStep(2)}
              className="w-full py-3 bg-blue-500 text-white rounded-xl font-bold hover:bg-blue-600 transition-colors"
            >
              Next
            </button>
          </div>
        ) : (
          <div className="w-full mt-6">
            <h2 className="text-xl font-bold text-slate-800 mb-6">How did the urge end?</h2>
            <div className="flex flex-col gap-3 mb-8">
              <button
                onClick={() => setResolution("Starting fresh")}
                className={`py-3 rounded-xl font-bold border-2 transition-all ${
                  resolution === "Starting fresh"
                    ? "border-blue-500 bg-blue-50 text-blue-600"
                    : "border-slate-200 text-slate-600 hover:border-blue-300"
                }`}
              >
                Starting fresh
              </button>
              <button
                onClick={() => setResolution("Going good")}
                className={`py-3 rounded-xl font-bold border-2 transition-all ${
                  resolution === "Going good"
                    ? "border-blue-500 bg-blue-50 text-blue-600"
                    : "border-slate-200 text-slate-600 hover:border-blue-300"
                }`}
              >
                Going good
              </button>
            </div>
            <button
              onClick={handleSubmit}
              disabled={!resolution}
              className="w-full py-3 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-900 transition-colors disabled:opacity-50"
            >
              Submit
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

// --- ORB MODAL ---
const OrbModal = ({ onClose }: { onClose: () => void }) => {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push("/play-audio");
    }, 8000);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-gradient-to-b from-[#E6F4F8] via-[#D9EEF4] to-[#FFFFFF] backdrop-blur-xl"
    >
      <button
        onClick={onClose}
        className="absolute top-6 right-6 text-slate-500 hover:text-slate-800 z-50 p-3 bg-black/5 hover:bg-black/10 rounded-full backdrop-blur-md transition-all"
      >
        <X className="w-6 h-6" />
      </button>

      <div className="flex flex-col items-center justify-center w-full h-full relative">
        <motion.div
          animate={{ scale: [1.0, 1.35, 1.0] }}
          transition={{ duration: 8, times: [0, 0.8, 1], ease: "easeInOut" }}
          style={{ willChange: "transform" }}
          className="w-64 h-64 rounded-full bg-gradient-to-tr from-indigo-500 to-blue-400 blur-3xl opacity-40 absolute"
        />

        <motion.div
          animate={{ scale: [1.0, 1.35, 1.0] }}
          transition={{ duration: 8, times: [0, 0.8, 1], ease: "easeInOut" }}
          style={{ willChange: "transform" }}
          className="w-48 h-48 rounded-full bg-gradient-to-tr from-blue-400 to-indigo-300 shadow-[0_0_80px_rgba(96,165,250,0.5)] z-10"
        />

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 1.5, ease: "easeOut" }}
          className="text-slate-800 mt-24 text-xl font-medium tracking-wide z-20 text-center px-6"
        >
          Pause for a moment, listen to audio.
        </motion.p>
      </div>
    </motion.div>
  );
};

// --- DAILY TASKS INITIALIZER ---
const initDailyTasks = (): Task[] => {
  if (typeof window === "undefined") return [];
  const storedDate = localStorage.getItem("taskDate");
  const todayStr = new Date().toDateString();

  if (storedDate !== todayStr) {
    const shuffled = [...TASKS].sort(() => 0.5 - Math.random());
    const selected = shuffled
      .slice(0, 3)
      .map((text, idx) => ({ id: idx, text, completed: false }));
    localStorage.setItem("taskDate", todayStr);
    localStorage.setItem("dailyTasks", JSON.stringify(selected));
    return selected;
  }

  const storedTasks = localStorage.getItem("dailyTasks");
  return storedTasks ? (JSON.parse(storedTasks) as Task[]) : [];
};

export default function DashboardPage() {
  const router = useRouter();
  const posthog = usePostHog();
  const [isLoading, setIsLoading] = useState(true);
  const [activeModal, setActiveModal] = useState<"none" | "orb" | "reflection" | "feedback">(
    "none"
  );
  const [dailyTasks, setDailyTasks] = useState<Task[]>(initDailyTasks);

  const [lastReset, setLastReset] = useState<number | null>(() => {
    if (typeof window === "undefined") return null;
    const stored = localStorage.getItem("streak_last_reset");
    if (stored) return parseInt(stored, 10);
    const now = Date.now();
    localStorage.setItem("streak_last_reset", now.toString());
    return now;
  });

  // --- Reset flow state ---
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetStep, setResetStep] = useState<ResetStep>("confirm");
  const [resetReason, setResetReason] = useState("");
  const [isSubmittingReset, setIsSubmittingReset] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        router.push("/");
        return;
      }
      setIsLoading(false);

      try {
        const userDoc = await getDoc(doc(db, "users", currentUser.uid));
        if (!userDoc.data()?.feedbackShown) {
          const q = query(
            collection(db, "users", currentUser.uid, "swm_sessions"),
            where("type", "==", "SWM_milestone_60s")
          );
          const snap = await getDocs(q);
          if (snap.size >= 6) {
            setActiveModal("feedback");
          }
        }
      } catch (e) {
        console.error("Feedback trigger check failed", e);
      }
    });

    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    const checkReflectionTime = () => {
      const completionTimeStr = localStorage.getItem("lastAudioCompletionTime");
      if (completionTimeStr) {
        const timeElapsed = Date.now() - parseInt(completionTimeStr, 10);
        const thirtyOneMinutesInMs = 31 * 60 * 1000;

        if (timeElapsed >= thirtyOneMinutesInMs) {
          setActiveModal("reflection");
        }
      }
    };

    checkReflectionTime();
    const interval = setInterval(checkReflectionTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleFeedbackClose = async () => {
    setActiveModal("none");
    if (auth.currentUser) {
      try {
        await updateDoc(doc(db, "users", auth.currentUser.uid), { feedbackShown: true });
      } catch (e) {
        console.error("Error marking feedback as shown", e);
      }
    }
  };

  const completeTask = (taskId: number) => {
    setDailyTasks((prev) => {
      const isAlreadyCompleted = prev.find((t) => t.id === taskId)?.completed;
      if (isAlreadyCompleted) return prev;
      const updated = prev.map((t) => (t.id === taskId ? { ...t, completed: true } : t));
      localStorage.setItem("dailyTasks", JSON.stringify(updated));
      return updated;
    });
  };

  const handleMarkUrge = async () => {
    posthog.capture("Urges Preset Clicked", {
      intent: "Immediate Relief Required",
      active_tasks_completed: dailyTasks.filter((t) => t.completed).length,
    });

    if (auth.currentUser) {
      try {
        const urgesRef = collection(db, "users", auth.currentUser.uid, "urges");
        await addDoc(urgesRef, { timestamp: new Date(), type: "urge_logged" });
      } catch (error) {
        console.error("Error logging urge:", error);
      }
    }

    const lastAudioTime =
      localStorage.getItem("lastAudioExitTime") || localStorage.getItem("lastAudioCompletionTime");
    const lastAudioDurationStr = localStorage.getItem("lastAudioListenedDuration");

    if (lastAudioTime && lastAudioDurationStr) {
      const timeListened = parseInt(lastAudioDurationStr, 10);

      if (timeListened >= 30) {
        router.push("/play-audio");
        return;
      }
    }

    setActiveModal("orb");
  };

  // --- Open reset flow (does NOT reset yet) ---
  const handleResetClick = () => {
    setResetStep("confirm");
    setResetReason("");
    setResetModalOpen(true);
  };

  const closeResetModal = () => {
    if (isSubmittingReset) return;
    setResetModalOpen(false);
    setResetStep("confirm");
    setResetReason("");
  };

  // --- Actual reset (called after confirm + optional reason) ---
  const performReset = async (finalReason: string) => {
    if (!lastReset) return;
    setIsSubmittingReset(true);

    const now = Date.now();
    const diff = Math.floor((now - lastReset) / 1000);
    const d = Math.floor(diff / 86400);
    const h = Math.floor((diff % 86400) / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    const streakLostStr = `${d}d ${h}h ${m}m ${s}s`;
    const timestampStr = new Date(now).toISOString();

    // 1️⃣ localStorage
    try {
      const existing: Array<{ timestamp: string; streakLost: string; reason: string }> =
        JSON.parse(localStorage.getItem("relapse_logs") || "[]");
      existing.push({ timestamp: timestampStr, streakLost: streakLostStr, reason: finalReason });
      localStorage.setItem("relapse_logs", JSON.stringify(existing));
      localStorage.setItem("last_relapse_reason", finalReason);
      localStorage.setItem("streak_last_reset", now.toString());
    } catch (e) {
      console.error("Failed to save relapse locally:", e);
    }

    // 2️⃣ Reset UI instantly
    setLastReset(now);

    // 3️⃣ Fire & forget → /api/relapse (writes to Google Sheet)
    try {
      await fetch("/api/relapse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timestamp: timestampStr,
          streakLost: streakLostStr,
          reason: finalReason,
        }),
      });
    } catch (e) {
      console.error("Failed to log relapse to sheet:", e);
    }

    setIsSubmittingReset(false);
    setResetModalOpen(false);
    setResetStep("confirm");
    setResetReason("");
  };

  const progressPercent =
    dailyTasks.length > 0
      ? Math.round((dailyTasks.filter((t) => t.completed).length / dailyTasks.length) * 100)
      : 0;
  const circumference = 2 * Math.PI * 18;

  if (isLoading)
    return (
      <div className="h-[100dvh] bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  return (
    <div
      className="fixed inset-0 w-full bg-background flex justify-center overflow-hidden"
      style={{ height: "100dvh" }}
    >
      <main className="flex flex-col h-full w-full max-w-md bg-background shadow-2xl relative">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col h-full w-full"
        >
          {/* Safe-area aware header */}
          <header
            className="px-5 pb-4 flex items-center justify-end shrink-0 w-full mx-auto"
            style={{ paddingTop: "max(2.5rem, env(safe-area-inset-top))" }}
          >
            <button
              onClick={() => router.push("/profile")}
              className="w-10 h-10 bg-card border border-border shadow-sm rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors"
            >
              <User className="w-5 h-5" />
            </button>
          </header>

          <div
            className="flex-1 px-5 flex flex-col gap-5 w-full mx-auto overflow-y-auto no-scrollbar"
            style={{
              paddingBottom: "calc(7rem + env(safe-area-inset-bottom))",
            }}
          >
            <div className="shrink-0">
              <StreakSection lastReset={lastReset} />
            </div>

            <div className="shrink-0">
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleMarkUrge}
                className="w-full py-4 flex items-center justify-center gap-2 rounded-[1.27rem] text-white font-bold text-lg tracking-wide relative overflow-hidden"
                style={{
                  background: "linear-gradient(to right, #F9A12A, #F57C00)",
                  boxShadow: "0 0 20px rgba(245, 124, 0, 0.15)",
                }}
              >
                <span
                  className="absolute top-0 left-0 w-full h-1/2 pointer-events-none"
                  style={{
                    background: "linear-gradient(to bottom, #FFC56E, transparent)",
                    opacity: 0.4,
                  }}
                />
                <Zap className="w-5 h-5" fill="currentColor" /> Urges Present
              </motion.button>
            </div>

            {/* ACTION BUTTONS (PANIC + RESET) */}
            <div className="flex gap-3 shrink-0">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push("/panic")}
                className="flex-1 py-3 flex items-center justify-center gap-2 rounded-[1.2rem] text-white font-bold text-base tracking-wide bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:bg-red-600 transition-colors border border-red-400 dark:border-red-600"
              >
                <Siren className="w-4 h-4" /> Panic
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleResetClick}
                className="flex-1 py-3 flex items-center justify-center gap-2 rounded-[1.2rem] text-card-foreground bg-card border border-border font-bold text-base tracking-wide hover:bg-muted transition-colors shadow-sm"
              >
                <RotateCcw className="w-4 h-4" /> Reset
              </motion.button>
            </div>

            {/* DAILY CHALLENGES CARD */}
            <div className="bg-card rounded-[1.4rem] p-3.5 shadow-sm border border-border w-full flex flex-col shrink-0">
              <div className="flex justify-between items-center mb-2.5 px-1">
                <h2 className="text-base font-extrabold text-card-foreground">Daily Challenges</h2>
                <div className="relative flex items-center justify-center w-10 h-10">
                  <svg className="transform -rotate-90 w-10 h-10">
                    <circle
                      cx="20"
                      cy="20"
                      r="15"
                      stroke="var(--muted)"
                      strokeWidth="3.5"
                      fill="transparent"
                    />
                    <motion.circle
                      cx="20"
                      cy="20"
                      r="15"
                      stroke="var(--accent)"
                      strokeWidth="3.5"
                      fill="transparent"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 15}
                      animate={{
                        strokeDashoffset:
                          (2 * Math.PI * 15) - (progressPercent / 100) * (2 * Math.PI * 15),
                      }}
                    />
                  </svg>
                  <span className="absolute text-[9px] font-bold text-card-foreground">
                    {progressPercent}%
                  </span>
                </div>
              </div>

              {/* Small Congratulation Message when all tasks are completed */}
              {progressPercent === 100 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-2.5 p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-center flex items-center justify-center gap-1.5"
                >
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    🎉 All tasks completed for today! Great job!
                  </span>
                </motion.div>
              )}

              <div className="space-y-1.5">
                {dailyTasks.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => completeTask(task.id)}
                    disabled={task.completed}
                    className={`w-full flex items-center p-2.5 rounded-xl border transition-all text-left ${
                      task.completed
                        ? "bg-muted/40 border-border text-muted-foreground cursor-default"
                        : "bg-muted/70 border-border hover:border-accent text-card-foreground cursor-pointer"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full mr-2.5 flex items-center justify-center shrink-0 transition-colors ${
                        task.completed
                          ? "bg-emerald-500 text-white"
                          : "bg-background border border-border"
                      }`}
                    >
                      <Check className="w-3 h-3" strokeWidth={3} />
                    </div>
                    <span className={`font-semibold text-xs truncate ${task.completed ? 'line-through opacity-75' : ''}`}>
                      {task.text}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        <BottomNav />

        <AnimatePresence>
          {activeModal === "orb" && <OrbModal onClose={() => setActiveModal("none")} />}
          {activeModal === "reflection" && (
            <ReflectionModal onClose={() => setActiveModal("none")} />
          )}
          {activeModal === "feedback" && <FeedbackScreen onClose={handleFeedbackClose} />}
        </AnimatePresence>

        <AnimatePresence>
          {resetModalOpen && (
            <ResetModal
              onClose={closeResetModal}
              onSubmit={performReset}
              isSubmitting={isSubmittingReset}
              reason={resetReason}
              setReason={setResetReason}
              step={resetStep}
              setStep={setResetStep}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}