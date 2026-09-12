// @/app/profile/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getUserProfile,
  getStreakLastReset,
  getRelapseLogs,
  getUrgesLogs,
  clearAllLocalData,
  RelapseLog,
} from "@/lib/localStore";
import {
  Trophy,
  UserCircle,
  Settings,
  AlertTriangle,
  X,
  CheckCircle,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  RotateCcw,
  Flame,
  Zap,
  Info,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import BottomNav from "@/components/BottomNav";
import toast from "react-hot-toast";
import { useTheme } from "next-themes";

const toDateKey = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

interface DayDetails {
  date: Date;
  dateKey: string;
  relapses: RelapseLog[];
  urgeCount: number;
  isClean: boolean;
  isRelapsed: boolean;
  isFuture: boolean;
  isUnstarted: boolean;
}

export default function ProfilePage() {
  const router = useRouter();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userName, setUserName] = useState<string>("User");
  const [maxStreakDays, setMaxStreakDays] = useState<number>(0);
  const [currentStreakDays, setCurrentStreakDays] = useState<number>(0);
  const [memberSince, setMemberSince] = useState<string>("");

  // Heatmap data structures
  const [relapseMap, setRelapseMap] = useState<Map<string, RelapseLog[]>>(new Map());
  const [urgeCounts, setUrgeCounts] = useState<Map<string, number>>(new Map());
  const [trackingStartDate, setTrackingStartDate] = useState<Date>(new Date());

  // Selected day detail modal state
  const [selectedDay, setSelectedDay] = useState<DayDetails | null>(null);

  // Calendar Heat Map Month state
  const [currentCalendarDate, setCurrentCalendarDate] = useState<Date>(new Date());

  const currentTheme = resolvedTheme || theme;
  const isDark = currentTheme === "dark";

  // Modals state
  const [showSettings, setShowSettings] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setMounted(true);
    loadLocalProfile();
  }, []);

  const loadLocalProfile = () => {
    const profile = getUserProfile();
    let creationDate = new Date();
    if (profile?.name) {
      setUserName(profile.name);
      if (profile.createdAt) {
        const parsed = new Date(profile.createdAt);
        if (!isNaN(parsed.getTime())) creationDate = parsed;
      }
      const formattedDate = creationDate.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      });
      setMemberSince(`Member since ${formattedDate}`);
    } else {
      setMemberSince("Local User");
    }

    computeStreakStats(creationDate);
    setIsLoading(false);
  };

  const computeStreakStats = (fallbackCreationDate: Date) => {
    try {
      const lastResetTs = getStreakLastReset();
      const now = Date.now();
      const diff = Math.max(0, now - lastResetTs);
      const activeDays = Math.floor(diff / (1000 * 60 * 60 * 24));
      setCurrentStreakDays(activeDays);

      let earliestTs = lastResetTs;
      const profile = getUserProfile();
      if (profile?.createdAt) {
        const pTs = new Date(profile.createdAt).getTime();
        if (!isNaN(pTs) && pTs < earliestTs) {
          earliestTs = pTs;
        }
      } else if (fallbackCreationDate) {
        const fTs = fallbackCreationDate.getTime();
        if (!isNaN(fTs) && fTs < earliestTs) {
          earliestTs = fTs;
        }
      }

      const relLogs = getRelapseLogs();
      const rMap = new Map<string, RelapseLog[]>();
      let maxDays = activeDays;

      relLogs.forEach((log) => {
        if (log.timestamp) {
          const d = new Date(log.timestamp);
          if (!isNaN(d.getTime())) {
            if (d.getTime() < earliestTs) {
              earliestTs = d.getTime();
            }
            const key = toDateKey(d);
            const existing = rMap.get(key) || [];
            existing.push(log);
            rMap.set(key, existing);

            if (log.streakLost) {
              const match = log.streakLost.match(/(\d+)d/);
              if (match) {
                const days = parseInt(match[1], 10);
                if (days > maxDays) maxDays = days;
              }
            }
          }
        }
      });

      const urgeLogs = getUrgesLogs();
      const uCounts = new Map<string, number>();

      urgeLogs.forEach((uTs) => {
        const d = new Date(uTs);
        if (!isNaN(d.getTime())) {
          if (d.getTime() < earliestTs) {
            earliestTs = d.getTime();
          }
          const key = toDateKey(d);
          uCounts.set(key, (uCounts.get(key) || 0) + 1);
        }
      });

      const eDate = new Date(earliestTs);
      const startTracking = new Date(eDate.getFullYear(), eDate.getMonth(), eDate.getDate());

      setRelapseMap(rMap);
      setUrgeCounts(uCounts);
      setTrackingStartDate(startTracking);
      setMaxStreakDays(maxDays);
    } catch (e) {
      console.error("Error computing streak stats", e);
    }
  };

  const handleResetData = () => {
    clearAllLocalData();
    toast.success("Local data reset successfully", {
      icon: <CheckCircle className="w-5 h-5 text-green-500" />,
    });
    router.push("/onboarding");
  };

  const handleDeleteAccount = () => {
    setIsDeleting(true);
    clearAllLocalData();

    toast.success("Local profile deleted successfully", {
      icon: <CheckCircle className="w-5 h-5 text-green-500" />,
    });

    setIsDeleting(false);
    setShowDeleteConfirm(false);
    router.push("/onboarding");
  };

  // --- CALENDAR HEAT MAP HELPER FUNCTIONS ---
  const handlePrevMonth = () => {
    setCurrentCalendarDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentCalendarDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleTodayMonth = () => {
    setCurrentCalendarDate(new Date());
  };

  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const today = new Date();
  const todayNormalized = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayKey = toDateKey(todayNormalized);

  const monthName = currentCalendarDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const isCurrentMonthView =
    year === today.getFullYear() && month === today.getMonth();

  // Compute month summary statistics
  let monthCleanCount = 0;
  let monthRelapseCount = 0;
  let monthUrgeCount = 0;

  for (let d = 1; d <= daysInMonth; d++) {
    const dayDate = new Date(year, month, d);
    if (dayDate <= todayNormalized && dayDate >= trackingStartDate) {
      const key = toDateKey(dayDate);
      if (relapseMap.has(key)) {
        monthRelapseCount++;
      } else {
        monthCleanCount++;
      }
      if (urgeCounts.has(key)) {
        monthUrgeCount += urgeCounts.get(key) || 0;
      }
    }
  }

  if (isLoading)
    return (
      <div className="h-[100dvh] bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  return (
    <main className="flex flex-col h-[100dvh] overflow-hidden bg-background relative px-6">
      <motion.header
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="pt-10 pb-4 flex items-center justify-center shrink-0 max-w-md w-full mx-auto relative"
      >
        <h1 className="font-bold text-foreground text-lg">My Profile</h1>
        <button
          onClick={() => setShowSettings(true)}
          className="absolute right-0 text-muted-foreground hover:text-foreground transition-colors p-2"
        >
          <Settings className="w-6 h-6" />
        </button>
      </motion.header>

      {/* Main Content Scroll Area */}
      <div className="flex-1 flex flex-col gap-5 max-w-md w-full mx-auto overflow-y-auto pb-32 mt-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {/* User Card */}
        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
          className="bg-card rounded-[2rem] p-6 shadow-sm border border-border flex flex-col items-center text-center relative overflow-hidden"
        >
          <div className="w-20 h-20 bg-muted text-muted-foreground rounded-full flex items-center justify-center mb-3 border-4 border-card shadow-sm">
            <UserCircle className="w-12 h-12" strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-black text-card-foreground tracking-tight mb-1">{userName}</h2>
          <p className="text-muted-foreground text-xs font-medium mb-3">Offline Local Profile</p>

          {memberSince && (
            <div className="bg-muted/80 border border-border px-3.5 py-1 rounded-full">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                {memberSince}
              </span>
            </div>
          )}
        </motion.div>

        {/* Max Streak Card */}
        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.08, type: "spring", stiffness: 300, damping: 24 }}
          className="bg-card p-5 rounded-[1.6rem] shadow-sm border border-border flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="w-13 h-13 bg-amber-500/10 text-amber-500 dark:bg-amber-400/15 dark:text-amber-400 rounded-2xl flex items-center justify-center shrink-0">
              <Trophy className="w-7 h-7" />
            </div>
            <div>
              <span className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                Longest Clean Streak
              </span>
              <p className="text-card-foreground font-black text-2xl leading-none">
                {maxStreakDays}{" "}
                <span className="text-sm font-bold text-muted-foreground tracking-normal">
                  {maxStreakDays === 1 ? "Day" : "Days"}
                </span>
              </p>
            </div>
          </div>

          <div className="px-3 py-1.5 bg-emerald-500/10 text-emerald-500 rounded-xl text-xs font-black flex items-center gap-1">
            <Flame className="w-4 h-4 fill-current text-orange-500" />
            <span>Now: {currentStreakDays}d</span>
          </div>
        </motion.div>

        {/* ---------- YOUR HEAT MAP CALENDAR ---------- */}
        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15, type: "spring", stiffness: 300, damping: 24 }}
          className="bg-card rounded-[1.6rem] p-5 shadow-sm border border-border flex flex-col"
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-extrabold text-card-foreground flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-accent" /> Your Heat Map
            </h2>

            {/* Month Navigation */}
            <div className="flex items-center gap-1 bg-muted rounded-xl p-1">
              <button
                onClick={handlePrevMonth}
                className="p-1 rounded-lg hover:bg-card text-muted-foreground hover:text-foreground transition-colors"
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <button
                onClick={handleTodayMonth}
                className={`text-xs font-bold px-2 py-0.5 rounded-md transition-colors ${
                  isCurrentMonthView
                    ? "text-card-foreground"
                    : "text-accent hover:underline"
                }`}
                title="Go to Today"
              >
                {monthName}
              </button>

              <button
                onClick={handleNextMonth}
                className="p-1 rounded-lg hover:bg-card text-muted-foreground hover:text-foreground transition-colors"
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Month Stats Summary Badge */}
          <div className="flex items-center justify-around bg-muted/50 rounded-xl p-2 mb-4 border border-border/40 text-[11px] font-bold">
            <div className="text-emerald-500 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>{monthCleanCount} Clean</span>
            </div>
            <div className="text-amber-500 flex items-center gap-1">
              <Zap className="w-3 h-3 fill-current" />
              <span>{monthUrgeCount} Urges</span>
            </div>
            <div className="text-red-500 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              <span>{monthRelapseCount} Relapses</span>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1.5 text-center mb-3">
            {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
              <span key={i} className="text-[10px] font-black text-muted-foreground uppercase py-1">
                {d}
              </span>
            ))}

            {/* Empty slots before month start */}
            {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-9 rounded-lg bg-transparent" />
            ))}

            {/* Days of month */}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const dateObj = new Date(year, month, dayNum);
              const dateKey = toDateKey(dateObj);

              const relapses = relapseMap.get(dateKey) || [];
              const urgeCount = urgeCounts.get(dateKey) || 0;

              const isRelapsed = relapses.length > 0;
              const isFuture = dateObj > todayNormalized;
              const isUnstarted = dateObj < trackingStartDate;
              const isToday = dateKey === todayKey;

              const isClean = !isFuture && !isUnstarted && !isRelapsed;
              const hasUrgeOvercome = isClean && urgeCount > 0;

              let bgStyle = "bg-muted/30 text-muted-foreground/60";
              if (isFuture || isUnstarted) {
                bgStyle = "bg-muted/20 text-muted-foreground/40 cursor-not-allowed";
              } else if (isRelapsed) {
                bgStyle = "bg-red-500 text-white font-black shadow-sm shadow-red-500/20 hover:bg-red-600";
              } else if (hasUrgeOvercome) {
                bgStyle = "bg-emerald-500 text-white font-bold shadow-sm shadow-emerald-500/20 hover:bg-emerald-600 relative overflow-hidden";
              } else if (isClean) {
                bgStyle = "bg-emerald-500 text-white font-bold shadow-sm shadow-emerald-500/20 hover:bg-emerald-600";
              }

              return (
                <button
                  key={`day-${dayNum}`}
                  onClick={() => {
                    setSelectedDay({
                      date: dateObj,
                      dateKey,
                      relapses,
                      urgeCount,
                      isClean,
                      isRelapsed,
                      isFuture,
                      isUnstarted,
                    });
                  }}
                  className={`h-9 rounded-xl flex flex-col items-center justify-center text-xs font-bold transition-all relative ${bgStyle} ${
                    isToday ? "ring-2 ring-accent ring-offset-2 ring-offset-card" : ""
                  }`}
                >
                  <span>{dayNum}</span>

                  {/* Urge Overcome Indicator Dot */}
                  {hasUrgeOvercome && (
                    <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Heatmap Legend */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-3 border-t border-border text-[11px] font-bold text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block shadow-sm" />
              <span>Clean Day</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block shadow-sm relative flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
              </span>
              <span>Urge Overcome</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500 inline-block shadow-sm" />
              <span>Relapsed / Reset</span>
            </div>
          </div>
        </motion.div>
      </div>

      <BottomNav />

      {/* Selected Day Info Modal */}
      <AnimatePresence>
        {selectedDay && (
          <div className="fixed inset-0 z-[60] bg-black/40 dark:bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-border relative"
            >
              <button
                onClick={() => setSelectedDay(null)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground bg-muted p-1.5 rounded-full transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-accent/10 flex items-center justify-center text-accent shrink-0">
                  <CalendarIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-card-foreground">
                    {selectedDay.date.toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </h3>
                  {selectedDay.dateKey === todayKey && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-accent bg-accent/10 px-2 py-0.5 rounded-full inline-block mt-0.5">
                      Today
                    </span>
                  )}
                </div>
              </div>

              {/* Status breakdown */}
              <div className="space-y-3">
                {selectedDay.isFuture ? (
                  <div className="p-3 bg-muted rounded-2xl text-xs font-semibold text-muted-foreground flex items-center gap-2">
                    <Info className="w-4 h-4 shrink-0 text-muted-foreground" />
                    <span>Future day. Stay strong when it arrives!</span>
                  </div>
                ) : selectedDay.isUnstarted ? (
                  <div className="p-3 bg-muted rounded-2xl text-xs font-semibold text-muted-foreground flex items-center gap-2">
                    <Info className="w-4 h-4 shrink-0 text-muted-foreground" />
                    <span>Prior to your tracking start date.</span>
                  </div>
                ) : selectedDay.isRelapsed ? (
                  <div className="space-y-2">
                    <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl text-xs font-bold flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Relapse / Streak Reset Recorded</span>
                    </div>
                    {selectedDay.relapses.map((r, i) => (
                      <div key={i} className="p-3 bg-muted rounded-2xl text-xs space-y-1">
                        <div className="flex justify-between text-muted-foreground font-bold text-[10px]">
                          <span>{new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          <span className="text-red-500">Streak Lost: {r.streakLost || "Reset"}</span>
                        </div>
                        <p className="font-semibold text-card-foreground italic">
                          &quot;{r.reason || "No reason logged"}&quot;
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-2xl text-xs font-bold flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 shrink-0" />
                      <span>Clean Day - Discipline Maintained 🔥</span>
                    </div>
                    {selectedDay.urgeCount > 0 && (
                      <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-500 dark:text-amber-400 rounded-2xl text-xs font-bold flex items-center gap-2">
                        <Zap className="w-4 h-4 shrink-0 fill-current" />
                        <span>{selectedDay.urgeCount} Cravings Surfed & Overcome ⚡</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Settings Modal Overlay */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-[60] bg-black/40 dark:bg-black/60 flex flex-col justify-end sm:justify-center sm:items-center px-4 pb-4 sm:pb-0 backdrop-blur-sm">
            <motion.div
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="bg-card w-full max-w-md rounded-3xl p-6 shadow-xl border border-border"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-card-foreground">Settings</h2>
                <button
                  onClick={() => setShowSettings(false)}
                  className="text-muted-foreground hover:text-foreground bg-muted p-2 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Theme Toggle */}
              {mounted && (
                <div className="mb-4">
                  <div className="flex items-center justify-between bg-muted rounded-2xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center">
                        {isDark ? (
                          <Moon className="w-5 h-5 text-accent" />
                        ) : (
                          <Sun className="w-5 h-5 text-accent" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-card-foreground">Appearance</p>
                        <p className="text-xs text-muted-foreground">
                          {isDark ? "Dark mode" : "Light mode"}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => setTheme(isDark ? "light" : "dark")}
                      className={`relative w-14 h-8 rounded-full transition-colors duration-300 ${
                        isDark ? "bg-accent" : "bg-slate-300 dark:bg-zinc-600"
                      }`}
                      aria-label="Toggle theme"
                    >
                      <motion.div
                        layout
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md flex items-center justify-center ${
                          isDark ? "left-7" : "left-1"
                        }`}
                      >
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={isDark ? "dark" : "light"}
                            initial={{ rotate: -90, opacity: 0 }}
                            animate={{ rotate: 0, opacity: 1 }}
                            exit={{ rotate: 90, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            {isDark ? (
                              <Moon className="w-3.5 h-3.5 text-slate-700" />
                            ) : (
                              <Sun className="w-3.5 h-3.5 text-amber-500" />
                            )}
                          </motion.div>
                        </AnimatePresence>
                      </motion.div>
                    </button>
                  </div>
                </div>
              )}

              {/* Reset Local Data in Settings */}
              <button
                onClick={handleResetData}
                className="w-full bg-muted hover:bg-muted/80 text-foreground font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors mb-3"
              >
                <RotateCcw className="w-4 h-4 text-muted-foreground" />
                Reset Local Data
              </button>

              <div className="border-t border-border my-2" />

              <button
                onClick={() => {
                  setShowSettings(false);
                  setShowDeleteConfirm(true);
                }}
                className="w-full bg-red-500/10 hover:bg-red-500/15 text-red-500 dark:text-red-400 font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors mt-2"
              >
                <AlertTriangle className="w-5 h-5" />
                Delete Account
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal Overlay */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center p-6 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card w-full max-w-sm rounded-3xl p-6 text-center shadow-2xl border border-border"
            >
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
              <h2 className="text-2xl font-black text-card-foreground mb-2">Are you sure?</h2>
              <p className="text-muted-foreground text-sm mb-8 px-2 leading-relaxed">
                This action is permanent and cannot be undone. All your progress and account details will be wiped.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 bg-muted hover:opacity-80 text-card-foreground font-bold py-3.5 rounded-xl transition-colors"
                  disabled={isDeleting}
                >
                  No, Cancel
                </button>
                <button
                  onClick={handleDeleteAccount}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center"
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    "Yes, Delete"
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
