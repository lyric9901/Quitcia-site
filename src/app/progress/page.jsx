// @/app/progress/page.jsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import BottomNav from "@/components/BottomNav";
import { History, Trophy, Lock, Zap, Flame } from "lucide-react";
import { getStreakLastReset, getRelapseLogs, getAudioSessions } from "@/lib/localStore";

// The Matrix Meme Dopamine Hit List 🧠
const MEME_REWARDS = {
  0: "https://media.giphy.com/media/j1ywOobEJlqQo/giphy.gif", // Spongebob crying (Day 0)
  1: "https://media.giphy.com/media/l36kU80xPf0ojG0Erg/giphy.gif", // Spiderman pointing
  2: "https://media.giphy.com/media/a5viI92PAF89q/giphy.gif", // Batman thinking
  3: "https://media.giphy.com/media/W6dHvprT7QnKKpzElw/giphy.gif", // Patrick Star
  4: "https://media.giphy.com/media/cb9aF9tD1eTX6oc9K1/giphy.gif", // Anime Goku
  5: "https://media.giphy.com/media/3o7TKr3nzbh5WgCFxe/giphy.gif", // Homelander
  6: "https://media.giphy.com/media/CAYVZA5NRb529kKQUc/giphy.gif", // Gigachad
  7: "https://media.giphy.com/media/f31DK1KpGsyMU/giphy.gif", // Patrick Bateman stare
  8: "https://media.giphy.com/media/BWD3CtcaaTRRu/giphy.gif", // Cat vibing
  9: "https://media.giphy.com/media/I9ptvEQrG7332/giphy.gif", // Spongebob rainbow
  10: "https://media.giphy.com/media/b1o4elYH8Tqjm/giphy.gif", // Super Saiyan
  15: "https://media.giphy.com/media/wMqzS9qqe6X2E/giphy.gif", // Ascending
  20: "https://media.giphy.com/media/kwcUK7v8z2wX6/giphy.gif", // Sigma walk
  30: "https://media.giphy.com/media/3rVfBUa9f0RErtMZBH/giphy.gif" // Matrix Neo dodging bullets
};

export default function ProgressPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [todaySessions, setTodaySessions] = useState(0);
  const [streakDays, setStreakDays] = useState(0);
  const [relapses, setRelapses] = useState([]);

  useEffect(() => {
    // 1. Get streak days & relapse history from local storage
    const resetTime = getStreakLastReset();
    const diff = Math.max(0, Date.now() - resetTime);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    setStreakDays(days);

    const logs = getRelapseLogs();
    logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    setRelapses(logs);

    // 2. Local audio sessions today
    const sessions = getAudioSessions();
    const todayStr = new Date().toDateString();
    const todayCount = sessions.filter(s => new Date(s.timestamp).toDateString() === todayStr).length;
    setTodaySessions(todayCount);

    setIsLoading(false);
  }, []);

  const getWeeklyReflection = (count) => {
    if (count === 0) return "A new week is a fresh start. Take it one step at a time and show up for yourself.";
    if (count <= 2) return "You've taken the first steps. Consistency is built day by day, keep pushing forward.";
    if (count <= 4) return "Great momentum! You are actively rewiring your habits. Keep your focus strong.";
    if (count <= 6) return "Outstanding dedication. Your commitment to change is showing real results this week.";
    return "A perfect week! You are mastering your urges and building lasting, positive change.";
  };

  // --- Animation Variants ---
  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } }
  };

  // --- Logic for Meme Unlocks ---
  const milestones = Object.keys(MEME_REWARDS).map(Number).sort((a, b) => a - b);
  let currentMeme = MEME_REWARDS[0];
  let currentMilestone = 0;
  let nextMilestone = null;

  for (let i = 0; i < milestones.length; i++) {
    if (streakDays >= milestones[i]) {
      currentMeme = MEME_REWARDS[milestones[i]];
      currentMilestone = milestones[i];
    } else if (nextMilestone === null) {
      nextMilestone = milestones[i];
    }
  }

  if (isLoading) {
    return (
      <div className="h-[100dvh] bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 w-screen h-screen bg-background flex justify-center overflow-hidden">
      <main className="flex flex-col h-full w-full max-w-md bg-background shadow-2xl relative">
        
        <motion.header 
          initial={{ y: -10, opacity: 0 }} 
          animate={{ y: 0, opacity: 1 }} 
          transition={{ duration: 0.3 }}
          className="pt-10 pb-4 flex items-center justify-center shrink-0 w-full mx-auto border-b border-border/40"
          style={{ paddingTop: "max(2.5rem, env(safe-area-inset-top))" }}
        >
          <h1 className="font-bold text-foreground text-lg flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500" /> Your Progress
          </h1>
        </motion.header>

        <div 
          className="flex-1 px-4 flex flex-col gap-4 w-full mx-auto overflow-y-auto no-scrollbar pt-4 gpu-layer"
          style={{ paddingBottom: "calc(7rem + env(safe-area-inset-bottom))" }}
        >
          <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-4">

            {/* Progress Card */}
            <motion.div variants={itemVariants} className="bg-card rounded-[1.2rem] p-5 shadow-sm border border-border text-center">
              <p className="text-muted-foreground font-bold tracking-widest uppercase text-[10px] mb-2">Today&apos;s Focus</p>
              <motion.h1 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 120, delay: 0.1 }}
                className="text-5xl font-black text-card-foreground tracking-tighter"
              >
                {todaySessions}
              </motion.h1>
              <p className="text-foreground mt-1 font-semibold text-sm">
                Audio Relief Sessions Completed
              </p>
              <p className="text-muted-foreground text-xs mt-1">Keep showing up. 🚀</p>
            </motion.div>

            {/* Meme Unlock Card */}
            <motion.div variants={itemVariants} className="bg-card rounded-[1.2rem] p-4 shadow-sm border border-border overflow-hidden relative">
              <div className="flex justify-between items-center mb-3">
                <p className="text-[10px] font-bold text-muted-foreground tracking-widest uppercase flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" /> Streak Reward
                </p>
                <span className="bg-accent/10 text-accent px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
                  <Zap className="w-3 h-3 fill-current" /> Day {streakDays}
                </span>
              </div>
              
              <div className="relative w-full h-40 rounded-xl overflow-hidden bg-muted border border-border shadow-inner">
                <Image 
                  src={currentMeme} 
                  alt="Meme Reward" 
                  width={640}
                  height={320}
                  className="w-full h-full object-cover"
                  unoptimized
                />
                <div className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                  <p className="text-xs font-bold text-white shadow-sm">
                    Level: {currentMilestone}
                  </p>
                </div>
              </div>

              {nextMilestone !== null && (
                <div className="mt-3 flex items-center justify-center gap-2 text-xs font-bold text-muted-foreground">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Next meme unlocks at Day {nextMilestone}</span>
                </div>
              )}
            </motion.div>

            {/* Reflection */}
            <motion.div variants={itemVariants} className="bg-card rounded-[1.2rem] p-4 shadow-sm border border-border">
              <p className="text-[10px] font-bold text-muted-foreground tracking-widest uppercase mb-2">Weekly Reflection</p>
              <div className="flex items-start gap-3">
                <div className="w-1 min-h-[40px] rounded-full shrink-0 bg-accent" />
                <p className="text-card-foreground font-medium text-xs leading-relaxed">
                  {getWeeklyReflection(streakDays)}
                </p>
              </div>
            </motion.div>

            {/* Relapse History */}
            <motion.div variants={itemVariants} className="bg-card rounded-[1.2rem] p-4 shadow-sm border border-border">
              <div className="flex justify-between items-center mb-3">
                <p className="text-[10px] font-bold text-muted-foreground tracking-widest uppercase flex items-center gap-1">
                  <History className="w-3.5 h-3.5" /> Relapse History
                </p>
                <span className="text-[10px] font-bold text-muted-foreground">{relapses.length} Total</span>
              </div>
              
              {relapses.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-sm font-bold text-card-foreground">No relapses logged yet.</p>
                  <p className="text-xs text-muted-foreground mt-1">Absolute Sigma Behavior. 🔥</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {relapses.map((r, idx) => {
                    const dateObj = new Date(r.timestamp);
                    return (
                      <div key={idx} className="p-3 bg-muted rounded-xl border border-border flex flex-col gap-1">
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-bold text-muted-foreground">
                            {dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric'})}
                          </span>
                          <span className="text-[10px] font-bold bg-red-500/10 text-red-500 dark:text-red-400 px-2 py-0.5 rounded-full border border-red-500/20">
                            Lost: {r.streakLost || "Unknown"}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-card-foreground italic mt-1">
                          &quot;{r.reason || "No reason provided."}&quot;
                        </p>
                      </div>
                    )
                  })}
                </div>
              )}
            </motion.div>

          </motion.div>
        </div>

        <BottomNav />
      </main>
    </div>
  );
}