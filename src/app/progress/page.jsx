// @/app/progress/page.jsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import Image from "next/image";
import { motion } from "framer-motion";
import BottomNav from "@/components/BottomNav";
import { History, Trophy, Lock, Zap, Flame } from "lucide-react";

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
  11: "https://media.giphy.com/media/1nCcUUKc26J2w/giphy.gif", // Naruto run
  12: "https://media.giphy.com/media/m3SYKzhmod1IY/giphy.gif", // Bruce Wayne
  13: "https://media.giphy.com/media/RzW0yOpcuYJFe/giphy.gif", // Spiderman meme
  14: "https://media.giphy.com/media/oR8xobGxob0cg/giphy.gif", // Anime eyes
  15: "https://media.giphy.com/media/wMqzS9qqe6X2E/giphy.gif", // Spongebob ascending
  20: "https://media.giphy.com/media/kwcUK7v8z2wX6/giphy.gif", // Sigma walk
  25: "https://media.giphy.com/media/26ufdipQqU2lhNA4g/giphy.gif", // Mind blown
  30: "https://media.giphy.com/media/3rVfBUa9f0RErtMZBH/giphy.gif" // Matrix Neo dodging bullets
};

export default function ProgressPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  
  const [todaySessions, setTodaySessions] = useState(0);
  const [activeDaysCount, setActiveDaysCount] = useState(0);
  const [streakDays, setStreakDays] = useState(0);
  const [relapses, setRelapses] = useState([]);
  const [week, setWeek] = useState([
    { day: "M", done: false },
    { day: "T", done: false },
    { day: "W", done: false },
    { day: "T", done: false },
    { day: "F", done: false },
    { day: "S", done: false },
    { day: "S", done: false },
  ]);

  useEffect(() => {
    // 1. Get streak days & relapse history from local storage immediately for snappy UI
    const storedReset = localStorage.getItem("streak_last_reset");
    if (storedReset) {
      const diff = Date.now() - parseInt(storedReset, 10);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      setStreakDays(days);
    }

    try {
      const logs = JSON.parse(localStorage.getItem("relapse_logs") || "[]");
      // Sort descending (newest first)
      logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      setRelapses(logs);
    } catch (e) {
      console.error("Error parsing local relapse logs", e);
    }

    // 2. Auth & Weekly Firebase Data
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push("/");
        return;
      }
      await fetchWeeklyProgress(user.uid);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, [router]);

  const fetchWeeklyProgress = async (uid) => {
    try {
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      const dayOfWeek = now.getDay() || 7; 
      const startOfWeek = new Date(startOfDay);
      startOfWeek.setDate(startOfDay.getDate() - (dayOfWeek - 1));

      const swmRef = collection(db, "users", uid, "swm_sessions");
      const q = query(swmRef, where("timestamp", ">=", startOfWeek));
      const querySnapshot = await getDocs(q);

      let todayCount = 0;
      const newWeekData = [
        { day: "M", done: false }, { day: "T", done: false }, { day: "W", done: false },
        { day: "T", done: false }, { day: "F", done: false }, { day: "S", done: false },
        { day: "S", done: false },
      ];

      querySnapshot.forEach((doc) => {
        const date = doc.data().timestamp?.toDate();
        if (!date) return;

        if (date >= startOfDay) todayCount++;

        const d = date.getDay(); 
        const index = d === 0 ? 6 : d - 1; 
        newWeekData[index].done = true;
      });

      setTodaySessions(todayCount);
      setWeek(newWeekData);
      setActiveDaysCount(newWeekData.filter((d) => d.done).length);

    } catch (error) {
      console.error("Error fetching progress data:", error);
    }
  };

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
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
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
      <div className="h-[100dvh] bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
      <div className="fixed inset-0 w-screen h-screen bg-slate-50 flex justify-center overflow-hidden">
        <main className="flex flex-col h-full w-full max-w-sm bg-slate-50 shadow-2xl relative">
          
          <motion.header 
            initial={{ y: -10, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }} 
            transition={{ duration: 0.4 }}
            className="pt-10 pb-4 flex items-center justify-center shrink-0 w-full mx-auto"
            style={{ paddingTop: "max(2.5rem, env(safe-area-inset-top))" }}
          >
            <h1 className="font-bold text-slate-800 text-lg flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500" /> Your Progress
            </h1>
          </motion.header>

          <div 
            className="flex-1 px-4 flex flex-col gap-4 w-full mx-auto overflow-y-auto no-scrollbar"
            style={{ paddingBottom: "calc(7rem + env(safe-area-inset-bottom))" }}
          >
            <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-4">

              {/* Progress Card */}
              <motion.div variants={itemVariants} className="bg-white rounded-[1.2rem] p-5 shadow-sm border border-slate-100 text-center">
                <p className="text-slate-400 font-bold tracking-widest uppercase text-[10px] mb-2">Today&apos;s Focus</p>
                <motion.h1 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 100, delay: 0.2 }}
                  className="text-5xl font-black text-slate-800 tracking-tighter"
                >
                  {todaySessions}
                </motion.h1>
                <p className="text-slate-500 mt-1 font-semibold text-sm">
                  Sessions Completed
                </p>
                <p className="text-slate-400 text-xs mt-1">Keep showing up. 🚀</p>
              </motion.div>

              {/* Meme Unlock Card */}
              <motion.div variants={itemVariants} className="bg-white rounded-[1.2rem] p-4 shadow-sm border border-slate-100 overflow-hidden relative">
                <div className="flex justify-between items-center mb-3">
                  <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase flex items-center gap-1">
                    <Trophy className="w-3 h-3" /> Streak Reward
                  </p>
                  <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
                    <Zap className="w-3 h-3 fill-current" /> Day {streakDays}
                  </span>
                </div>
                
                <div className="relative w-full h-40 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shadow-inner">
                  <Image 
                    src={currentMeme} 
                    alt="Meme Reward" 
                    width={640}
                    height={320}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                    <p className="text-xs font-bold text-white shadow-sm">
                      Level: {currentMilestone}
                    </p>
                  </div>
                </div>

                {nextMilestone && (
                  <div className="mt-3 flex items-center justify-center gap-2 text-xs font-bold text-slate-400">
                    <Lock className="w-3 h-3" />
                    <span>Next meme unlocks at Day {nextMilestone}</span>
                  </div>
                )}
              </motion.div>

              {/* This Week */}
              <motion.div variants={itemVariants} className="bg-white rounded-[1.2rem] p-4 shadow-sm border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mb-3">This Week</p>
                <div className="flex justify-between px-1">
                  {week.map((d, i) => (
                    <div key={i} className="flex flex-col items-center gap-2">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 150, delay: 0.3 + (i * 0.05) }}
                        className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors duration-300 ${
                          d.done ? "bg-green-400 border border-green-500" : "bg-slate-100 border border-slate-200"
                        }`}
                      />
                      <span className={`text-[10px] font-bold transition-colors duration-300 ${d.done ? "text-green-600" : "text-slate-400"}`}>
                        {d.day}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Weekly Reflection */}
              <motion.div variants={itemVariants} className="bg-white rounded-[1.2rem] p-4 shadow-sm border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mb-2">Weekly Reflection</p>
                <div className="flex items-start gap-3">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: "100%" }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className={`w-1 min-h-[40px] rounded-full shrink-0 ${activeDaysCount > 0 ? 'bg-blue-500' : 'bg-slate-300'}`}
                  />
                  <p className="text-slate-600 font-medium text-xs leading-relaxed">
                    {getWeeklyReflection(activeDaysCount)}
                  </p>
                </div>
              </motion.div>

              {/* Relapse History */}
              <motion.div variants={itemVariants} className="bg-white rounded-[1.2rem] p-4 shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-3">
                  <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase flex items-center gap-1">
                    <History className="w-3 h-3" /> Relapse History
                  </p>
                  <span className="text-[10px] font-bold text-slate-400">{relapses.length} Total</span>
                </div>
                
                {relapses.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-sm font-bold text-slate-800">No relapses logged yet.</p>
                    <p className="text-xs text-slate-500 mt-1">Absolute Sigma Behavior. 🔥</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {relapses.map((r, idx) => {
                      const dateObj = new Date(r.timestamp);
                      return (
                        <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col gap-1">
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] font-bold text-slate-400">
                              {dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric'})}
                            </span>
                            <span className="text-[10px] font-bold bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                              Lost: {r.streakLost || "Unknown"}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-slate-700 italic mt-1">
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
    </>
  );
}