// @/app/panic/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePostHog } from "posthog-js/react";
import { addUrgeLog } from "@/lib/localStore";
import {
  Wind,
  Timer,
  Footprints,
  Gamepad2,
  MessageCircle,
  Flame,
  Play,
  Pause,
  X,
  ShieldCheck,
  Zap,
  Brain,
  Sparkles,
  Check,
  Trophy,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import FlappyBirdGame from "@/components/FlappyBirdGame";

// --- STATIC DATA ---
const ESCAPE_ACTIONS = [
  { id: "walk", title: "Take a short walk", icon: "🚶", desc: "Step outside or walk around room." },
  { id: "water", title: "Drink cold water", icon: "💧", desc: "Hydrate and shock the system." },
  { id: "leave", title: "Leave current room", icon: "🚪", desc: "Change immediate environment." },
  { id: "phone", title: "Put phone away", icon: "📱", desc: "Face down, across the room." },
  { id: "movement", title: "10 Pushups / Squats", icon: "🏋️", desc: "Release physical energy." },
];

const CALMING_MESSAGES = [
  "Urges are like ocean waves — they rise, peak, and inevitably fade.",
  "You are in total control of how you respond in this moment.",
  "Notice the sensation without judgment. Breathe through it.",
  "Overcoming an urge physically rewires your brain for freedom.",
  "This discomfort is only temporary. You are safe and strong.",
];

const COLOR_POOL = [
  { bg: "bg-teal-500", name: "teal" },
  { bg: "bg-emerald-500", name: "emerald" },
  { bg: "bg-rose-500", name: "rose" },
  { bg: "bg-amber-500", name: "amber" },
  { bg: "bg-indigo-500", name: "indigo" },
];

export default function PanicDashboardPage() {
  const router = useRouter();
  const posthog = usePostHog();
  const [mounted, setMounted] = useState(false);

  // --- URGE SCORES ---
  const [urgeBefore, setUrgeBefore] = useState(8);
  const [urgeAfter, setUrgeAfter] = useState(3);

  // --- TICKABLE TASK STATE ---
  const [completedEscapes, setCompletedEscapes] = useState<string[]>([]);

  // --- TRUSTED CONTACT ---
  const [trustedContactNum, setTrustedContactNum] = useState("");

  // --- MODAL STATES ---
  const [showExitModal, setShowExitModal] = useState(false);
  const [activeGameModal, setActiveGameModal] = useState<"NONE" | "FLAPPY" | "COLOR">("NONE");

  // Breathing Module (60s)
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const [breathingSecs, setBreathingSecs] = useState(60);
  const [breathPhase, setBreathPhase] = useState<"Inhale" | "Hold" | "Exhale">("Inhale");

  // Timer Module (300s)
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [timerSecs, setTimerSecs] = useState(300);
  const [messageIdx, setMessageIdx] = useState(0);

  // Color Match Game State
  const [gameScore, setGameScore] = useState(0);
  const [gameStreak, setGameStreak] = useState(0);
  const [gameTarget, setGameTarget] = useState(COLOR_POOL[0]);
  const [gameOptions, setGameOptions] = useState<typeof COLOR_POOL>([]);
  const [gameSecsLeft, setGameSecsLeft] = useState(30);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      const savedContact = localStorage.getItem("panic_trusted_contact");
      if (savedContact) setTrustedContactNum(savedContact);
    }
  }, []);

  // --- BREATHING LOGIC ---
  useEffect(() => {
    if (!isBreathingActive) return;
    const phaseInterval = setInterval(() => {
      setBreathPhase((prev) =>
        prev === "Inhale" ? "Hold" : prev === "Hold" ? "Exhale" : "Inhale"
      );
    }, 4000);

    const timerInterval = setInterval(() => {
      setBreathingSecs((prev) => {
        if (prev <= 1) {
          setIsBreathingActive(false);
          toast.success("Breathing session completed!", { icon: "🌿" });
          return 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(phaseInterval);
      clearInterval(timerInterval);
    };
  }, [isBreathingActive]);

  // --- TIMER LOGIC ---
  useEffect(() => {
    if (!isTimerActive) return;
    const msgInterval = setInterval(() => {
      setMessageIdx((prev) => (prev + 1) % CALMING_MESSAGES.length);
    }, 10000);

    const timerInterval = setInterval(() => {
      setTimerSecs((prev) => {
        if (prev <= 1) {
          setIsTimerActive(false);
          toast.success("5-minute urge surfing timer complete!", { icon: "🎉" });
          return 300;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(msgInterval);
      clearInterval(timerInterval);
    };
  }, [isTimerActive]);

  // --- COLOR GAME LOGIC ---
  const generateGameRound = () => {
    const target = COLOR_POOL[Math.floor(Math.random() * COLOR_POOL.length)];
    const shuffled = [...COLOR_POOL].sort(() => Math.random() - 0.5);
    setGameTarget(target);
    setGameOptions(shuffled);
  };

  const startColorGame = () => {
    setActiveGameModal("COLOR");
    setGameScore(0);
    setGameStreak(0);
    setGameSecsLeft(30);
    generateGameRound();
  };

  useEffect(() => {
    if (activeGameModal !== "COLOR") return;
    const interval = setInterval(() => {
      setGameSecsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          toast.success(`Color Reflex finished! Score: ${gameScore}`, { icon: "🎯" });
          setActiveGameModal("NONE");
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeGameModal, gameScore]);

  const handleColorTap = (col: (typeof COLOR_POOL)[number]) => {
    if (col.name === gameTarget.name) {
      const nextStreak = gameStreak + 1;
      const bonus = nextStreak >= 3 ? 2 : 1;
      setGameScore((prev) => prev + bonus);
      setGameStreak(nextStreak);
      generateGameRound();
    } else {
      setGameStreak(0);
      toast.error("Try again!", { duration: 400 });
    }
  };

  // --- TASK TOGGLE ---
  const toggleEscape = (id: string) => {
    setCompletedEscapes((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  // --- URGE SURFING TRIGGER ---
  const handleUrgesPresentClick = () => {
    addUrgeLog();
    if (posthog) {
      posthog.capture("Urges Present Clicked", { urgeLevel: urgeBefore });
    }
    router.push("/play-audio");
  };

  // --- LOG SESSION ON EXIT ---
  const handleConfirmExit = () => {
    const improvement = urgeBefore - urgeAfter;
    const sessionData = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      urgeBefore,
      urgeAfter,
      improvement: Math.max(0, improvement),
      completedEscapes,
      tasksCompleted: completedEscapes.length,
      completed: true,
    };

    if (typeof window !== "undefined") {
      try {
        const existing = JSON.parse(localStorage.getItem("panic_sessions") || "[]");
        existing.push(sessionData);
        localStorage.setItem("panic_sessions", JSON.stringify(existing));
      } catch (e) {
        console.error("Local save error", e);
      }
    }

    toast.success("Relief session logged!", { icon: "🌿" });
    router.push("/dashboard");
  };

  const handleSendSupportMsg = () => {
    if (typeof window === "undefined") return;
    const text = encodeURIComponent(
      "Hey, I'm navigating an urge right now with Quitcia. Could we talk for a minute?"
    );
    if (trustedContactNum) {
      window.open(
        `https://wa.me/${trustedContactNum.replace(/[^0-9]/g, "")}?text=${text}`,
        "_blank"
      );
    } else {
      window.open(`whatsapp://send?text=${text}`, "_blank");
    }
  };

  const formatSecs = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const completedCount = completedEscapes.length;
  const totalTasks = ESCAPE_ACTIONS.length;
  const taskProgress = Math.round((completedCount / totalTasks) * 100);

  if (!mounted) {
    return (
      <div className="h-[100dvh] w-full bg-[#FAF9F6] dark:bg-[#070D1B] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 w-full h-[100dvh] bg-[#FAF9F6] dark:bg-[#070D1B] flex justify-center overflow-hidden font-sans">
      <main className="relative flex flex-col h-full w-full max-w-md lg:max-w-4xl bg-[#FAF9F6] dark:bg-[#070D1B] text-[#0B132B] dark:text-slate-100 overflow-hidden gpu-layer">

        {/* --- HEADER --- */}
        <header
          className="px-4 lg:px-8 pb-3 lg:pb-4 flex items-center justify-between shrink-0 border-b border-slate-200/60 dark:border-slate-800/60"
          style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}
        >
          <button
            onClick={() => setShowExitModal(true)}
            className="w-10 h-10 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center transition-all active:scale-95 shadow-sm"
            aria-label="Exit Panic Mode"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#E05252] animate-ping" />
            <h1 className="font-extrabold text-sm lg:text-base tracking-tight">
              Relief Feature Hub
            </h1>
          </div>

          <div className="w-10" />
        </header>

        {/* --- SCROLL AREA --- */}
        <div
          className="flex-1 px-4 lg:px-8 py-4 lg:py-6 overflow-y-auto no-scrollbar"
          style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5 lg:items-start">

            {/* 0. URGES PRESENT MAIN TRIGGER */}
            <section className="lg:col-span-2">
              <motion.button
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                onClick={handleUrgesPresentClick}
                className="w-full py-4 px-6 flex items-center justify-center gap-3 rounded-[1.8rem] text-white font-black text-lg tracking-wide relative overflow-hidden shadow-lg"
                style={{
                  background: "linear-gradient(135deg, #F97316 0%, #EA580C 100%)",
                  boxShadow: "0 6px 24px rgba(234, 88, 12, 0.35)",
                }}
              >
                <span
                  className="absolute top-0 left-0 w-full h-1/2 pointer-events-none"
                  style={{
                    background: "linear-gradient(to bottom, rgba(255,255,255,0.25), transparent)",
                  }}
                />
                <Zap className="w-6 h-6 fill-current animate-pulse" />
                <span>Urges Present (Surf Wave)</span>
              </motion.button>
            </section>

            {/* 1. STARTING URGE SCORE */}
            <section className="lg:col-span-2 bg-white dark:bg-[#0F172A] rounded-[1.8rem] p-4 lg:p-5 shadow-sm border border-slate-200/80 dark:border-slate-800 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#E05252]/15 text-[#E05252] flex items-center justify-center">
                    <Flame className="w-4 h-4" />
                  </div>
                  <h2 className="font-extrabold text-sm lg:text-base">
                    Initial Urge Level
                  </h2>
                </div>
                <span className="text-xs font-black text-[#E05252] bg-[#E05252]/10 px-2.5 py-1 rounded-full border border-[#E05252]/20">
                  {urgeBefore} / 10
                </span>
              </div>

              <div className="flex items-center justify-between gap-1 bg-[#FAF9F6] dark:bg-[#0B132B] p-2.5 rounded-2xl border border-slate-200/60 dark:border-slate-800/80">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                  <button
                    key={score}
                    onClick={() => setUrgeBefore(score)}
                    className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                      urgeBefore === score
                        ? "bg-[#E05252] text-white shadow-md scale-105"
                        : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    }`}
                  >
                    {score}
                  </button>
                ))}
              </div>
            </section>

            {/* 2. GUIDED BREATHING */}
            <section className="bg-white dark:bg-[#0F172A] rounded-[1.8rem] p-5 shadow-sm border border-slate-200/80 dark:border-slate-800 flex flex-col items-center text-center relative overflow-hidden">
              <div className="flex items-center justify-between w-full mb-3">
                <span className="text-xs font-bold text-[#0D9488] dark:text-[#2DD4BF] flex items-center gap-1.5 uppercase tracking-wider">
                  <Wind className="w-4 h-4" /> Guided Breathing
                </span>
                <button
                  onClick={() => setIsBreathingActive(!isBreathingActive)}
                  className="px-3 py-1.5 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/30 text-xs font-bold hover:bg-teal-500/20 transition-colors flex items-center gap-1"
                >
                  {isBreathingActive ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                  {isBreathingActive ? "Pause" : "Start"}
                </button>
              </div>

              <div className="relative w-36 h-36 flex items-center justify-center my-2">
                <motion.div
                  animate={{
                    scale: isBreathingActive
                      ? breathPhase === "Inhale" ? 1.25 : breathPhase === "Hold" ? 1.25 : 0.85
                      : 1,
                    opacity: isBreathingActive ? 0.9 : 0.4,
                  }}
                  transition={{ duration: 3.8, ease: "easeInOut" }}
                  className="absolute inset-0 rounded-full bg-gradient-to-tr from-teal-500/20 to-emerald-500/20 border-2 border-teal-500 shadow-[0_0_30px_rgba(13,148,136,0.2)] flex items-center justify-center"
                />
                <div className="relative z-10 text-center">
                  <span className="block text-xl font-black text-[#0B132B] dark:text-slate-100">
                    {isBreathingActive ? breathPhase : "Ready"}
                  </span>
                  <span className="text-[11px] text-slate-400 font-semibold">
                    {breathingSecs}s left
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                Inhale 4s ➔ Hold 4s ➔ Exhale 4s to calm nervous system.
              </p>
            </section>

            {/* 3. 5-MIN URGE SURFING TIMER */}
            <section className="bg-white dark:bg-[#0F172A] rounded-[1.8rem] p-4 lg:p-5 shadow-sm border border-slate-200/80 dark:border-slate-800 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-amber-500/15 text-amber-500 flex items-center justify-center">
                    <Timer className="w-4 h-4" />
                  </div>
                  <h3 className="font-extrabold text-sm lg:text-base">
                    5-Min Urge Surfing Timer
                  </h3>
                </div>

                <button
                  onClick={() => setIsTimerActive(!isTimerActive)}
                  className="px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-bold hover:bg-amber-500/20 transition-colors flex items-center gap-1"
                >
                  {isTimerActive ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                  {isTimerActive ? "Pause" : "Start"}
                </button>
              </div>

              <div className="flex items-center justify-between bg-[#FAF9F6] dark:bg-[#0B132B] p-3 rounded-2xl border border-slate-200/60 dark:border-slate-800/80">
                <div className="text-3xl font-black text-[#0B132B] dark:text-slate-100 tracking-tighter">
                  {formatSecs(timerSecs)}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 italic max-w-[190px] text-right font-medium">
                  &quot;{CALMING_MESSAGES[messageIdx]}&quot;
                </p>
              </div>
            </section>

            {/* 4. DISTRACTION ARCADE */}
            <section className="lg:col-span-2 bg-white dark:bg-[#0F172A] rounded-[1.8rem] p-4 lg:p-5 shadow-sm border border-slate-200/80 dark:border-slate-800 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-indigo-500/15 text-indigo-500 flex items-center justify-center">
                  <Gamepad2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm lg:text-base">
                    Distraction Arcade
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    Lightweight games to reset your focus
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => setActiveGameModal("FLAPPY")}
                  className="p-3.5 rounded-2xl bg-gradient-to-br from-teal-500/15 to-emerald-500/15 border border-teal-500/30 flex flex-col gap-1.5 text-left hover:border-teal-500 transition-all active:scale-95 shadow-sm"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-2xl">🐤</span>
                    <Sparkles className="w-4 h-4 text-teal-500" />
                  </div>
                  <p className="font-extrabold text-xs">Flappy Pulse</p>
                  <p className="text-[10px] text-slate-400">
                    Dodge obstacles, tap to fly
                  </p>
                </button>

                <button
                  onClick={startColorGame}
                  className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-500/15 to-purple-500/15 border border-indigo-500/30 flex flex-col gap-1.5 text-left hover:border-indigo-500 transition-all active:scale-95 shadow-sm"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-2xl">🎯</span>
                    <Zap className="w-4 h-4 text-indigo-500" />
                  </div>
                  <p className="font-extrabold text-xs">Color Reflex</p>
                  <p className="text-[10px] text-slate-400">
                    30s speed tap + streak bonus
                  </p>
                </button>
              </div>
            </section>

            {/* 5. QUICK ESCAPE ACTIONS — TICKABLE TASKS */}
            <section className="lg:col-span-2 bg-white dark:bg-[#0F172A] rounded-[1.8rem] p-4 lg:p-5 shadow-sm border border-slate-200/80 dark:border-slate-800 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                    <Footprints className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm lg:text-base">
                      Quick Physical Escapes
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      Tick each action you complete
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-20 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <motion.div
                      animate={{ width: `${taskProgress}%` }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-teal-500 to-emerald-500"
                    />
                  </div>
                  <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400 tabular-nums">
                    {completedCount}/{totalTasks}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-1.5">
                {ESCAPE_ACTIONS.map((act) => {
                  const isDone = completedEscapes.includes(act.id);
                  return (
                    <button
                      key={act.id}
                      onClick={() => toggleEscape(act.id)}
                      className={`w-full p-2.5 rounded-xl border text-left flex items-center gap-3 transition-all active:scale-[0.98] ${
                        isDone
                          ? "bg-teal-500/10 border-teal-500 shadow-sm"
                          : "bg-[#FAF9F6] dark:bg-[#0B132B] border-slate-200/60 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
                          isDone
                            ? "bg-teal-500 text-white scale-105"
                            : "bg-white dark:bg-[#0F172A] border-2 border-slate-300 dark:border-slate-700"
                        }`}
                      >
                        <AnimatePresence>
                          {isDone && (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              exit={{ scale: 0 }}
                            >
                              <Check className="w-3 h-3" strokeWidth={3} />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </div>

                      <span className="text-xl shrink-0">{act.icon}</span>

                      <div className="flex-1 min-w-0">
                        <p
                          className={`font-bold text-xs truncate transition-all ${
                            isDone
                              ? "text-teal-700 dark:text-teal-300 line-through opacity-75"
                              : ""
                          }`}
                        >
                          {act.title}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate">
                          {act.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 6. SUPPORT CONTACT */}
            <section className="lg:col-span-2 bg-white dark:bg-[#0F172A] rounded-[1.8rem] p-4 lg:p-5 shadow-sm border border-slate-200/80 dark:border-slate-800 flex flex-col gap-3">
              <button
                onClick={handleSendSupportMsg}
                className="w-full py-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold rounded-2xl flex items-center justify-center gap-2 text-xs hover:bg-emerald-500/20 transition-colors active:scale-[0.98]"
              >
                <MessageCircle className="w-4 h-4" /> Message Support Contact
              </button>
            </section>

          </div>
        </div>
      </main>

      {/* --- FLAPPY BIRD OVERLAY --- */}
      {activeGameModal === "FLAPPY" && (
        <FlappyBirdGame onClose={() => setActiveGameModal("NONE")} />
      )}

      {/* --- COLOR REFLEX OVERLAY --- */}
      <AnimatePresence>
        {activeGameModal === "COLOR" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 20 }}
              className="w-full max-w-xs bg-[#0F172A] border border-slate-800 rounded-3xl p-5 flex flex-col items-center shadow-2xl relative"
            >
              <div className="w-full flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-indigo-500/15 text-indigo-400 flex items-center justify-center">
                    <Trophy className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="text-white font-extrabold text-sm">Color Reflex</h3>
                </div>
                <button
                  onClick={() => setActiveGameModal("NONE")}
                  className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between w-full px-3 py-2 bg-slate-900 rounded-xl mb-4 border border-slate-800 text-xs">
                <span className="text-slate-400">Score: <strong className="text-indigo-400 text-sm">{gameScore}</strong></span>
                <span className="text-slate-400">Streak: <strong className="text-emerald-400">{gameStreak}</strong></span>
                <span className="text-indigo-400 font-bold">{gameSecsLeft}s left</span>
              </div>

              <span className="text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-wider">Tap target color</span>
              <div className={`w-14 h-14 rounded-full ${gameTarget.bg} shadow-lg mb-4`} />
              
              <div className="grid grid-cols-5 gap-2 w-full mb-2">
                {gameOptions.map((col, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleColorTap(col)}
                    className={`w-10 h-10 rounded-2xl ${col.bg} active:scale-90 transition-transform shadow-md`}
                  />
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- EXIT CONFIRMATION & URGE RATING MODAL --- */}
      <AnimatePresence>
        {showExitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="w-full max-w-sm bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-3xl p-5 flex flex-col gap-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                    <Brain className="w-4 h-4" />
                  </div>
                  <h3 className="font-extrabold text-base">
                    How do you feel now?
                  </h3>
                </div>
                <button
                  onClick={() => setShowExitModal(false)}
                  className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {completedCount > 0 && (
                <div className="bg-teal-500/10 border border-teal-500/20 rounded-2xl p-3 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                  <p className="text-xs text-teal-700 dark:text-teal-300 font-semibold">
                    {completedCount} physical escape task{completedCount > 1 ? "s" : ""} completed
                  </p>
                </div>
              )}

              <div className="bg-[#FAF9F6] dark:bg-[#0B132B] p-3 rounded-2xl border border-slate-200/60 dark:border-slate-800 flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-400">
                    Current Urge Score
                  </span>
                  <span className="font-black text-emerald-500 text-sm">
                    {urgeAfter} / 10
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                    <button
                      key={score}
                      onClick={() => setUrgeAfter(score)}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all ${
                        urgeAfter === score
                          ? "bg-emerald-500 text-white shadow-md scale-105"
                          : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      }`}
                    >
                      {score}
                    </button>
                  ))}
                </div>

                <div className="mt-1 pt-2 border-t border-slate-200/40 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Calculated Relief</span>
                  <span className="font-extrabold text-teal-600 dark:text-teal-400">
                    +{Math.max(0, urgeBefore - urgeAfter)} Points
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowExitModal(false)}
                  className="flex-1 py-3 bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-2xl hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
                >
                  Stay
                </button>
                <button
                  onClick={handleConfirmExit}
                  className="flex-1 py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-2xl shadow-md transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
                >
                  <ShieldCheck className="w-4 h-4" /> Log & Exit
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
