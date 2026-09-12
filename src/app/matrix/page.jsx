// @/app/matrix/page.jsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import BottomNav from "@/components/BottomNav";
import { History, Trophy, Lock, Zap, Flame, ShieldAlert, Cpu, CheckCircle2 } from "lucide-react";
import { getStreakLastReset, getRelapseLogs, getAudioSessions, getUrgesLogs } from "@/lib/localStore";

// The Matrix Meme Dopamine Hit List 🧠
const MEME_REWARDS = {
  0: "https://media.giphy.com/media/j1ywOobEJlqQo/giphy.gif", // Day 0
  1: "https://media.giphy.com/media/l36kU80xPf0ojG0Erg/giphy.gif", // Spiderman pointing
  2: "https://media.giphy.com/media/a5viI92PAF89q/giphy.gif", // Batman thinking
  3: "https://media.giphy.com/media/W6dHvprT7QnKKpzElw/giphy.gif", // Patrick Star
  4: "https://media.giphy.com/media/cb9aF9tD1eTX6oc9K1/giphy.gif", // Anime Goku
  5: "https://media.giphy.com/media/3o7TKr3nzbh5WgCFxe/giphy.gif", // Homelander
  6: "https://media.giphy.com/media/CAYVZA5NRb529kKQUc/giphy.gif", // Gigachad
  7: "https://media.giphy.com/media/f31DK1KpGsyMU/giphy.gif", // Patrick Bateman
  8: "https://media.giphy.com/media/BWD3CtcaaTRRu/giphy.gif", // Cat vibing
  9: "https://media.giphy.com/media/I9ptvEQrG7332/giphy.gif", // Spongebob rainbow
  10: "https://media.giphy.com/media/b1o4elYH8Tqjm/giphy.gif", // Super Saiyan
  15: "https://media.giphy.com/media/wMqzS9qqe6X2E/giphy.gif", // Ascending
  20: "https://media.giphy.com/media/kwcUK7v8z2wX6/giphy.gif", // Sigma walk
  30: "https://media.giphy.com/media/3rVfBUa9f0RErtMZBH/giphy.gif" // Matrix Neo bullet dodge
};

export default function MatrixPage() {
  const [mounted, setMounted] = useState(false);
  const [streakDays, setStreakDays] = useState(0);
  const [relapses, setRelapses] = useState([]);
  const [totalAudioCount, setTotalAudioCount] = useState(0);
  const [totalUrgesCount, setTotalUrgesCount] = useState(0);
  const [pillChoice, setPillChoice] = useState("red");

  useEffect(() => {
    setMounted(true);

    const resetTime = getStreakLastReset();
    const diff = Math.max(0, Date.now() - resetTime);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    setStreakDays(days);

    const logs = getRelapseLogs();
    logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    setRelapses(logs);

    setTotalAudioCount(getAudioSessions().length);
    setTotalUrgesCount(getUrgesLogs().length);
  }, []);

  // Determine unlocked meme milestone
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

  if (!mounted) {
    return (
      <div className="h-[100dvh] w-full bg-[#050D0A] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 w-screen h-screen bg-[#050D0A] text-slate-100 flex justify-center overflow-hidden font-mono selection:bg-emerald-500/30 selection:text-emerald-300">
      {/* Matrix digital rain background accent */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-950/30 via-[#050D0A] to-[#050D0A] pointer-events-none" />

      <main className="flex flex-col h-full w-full max-w-md bg-[#050D0A]/90 backdrop-blur-xl shadow-2xl relative border-x border-emerald-950/60 overflow-hidden">
        
        {/* HEADER */}
        <header
          className="px-5 pb-3 flex items-center justify-between shrink-0 border-b border-emerald-900/40 bg-[#050D0A]/95"
          style={{ paddingTop: "max(1.5rem, env(safe-area-inset-top))" }}
        >
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-emerald-400 animate-pulse" />
            <h1 className="font-extrabold text-emerald-400 text-sm tracking-wider uppercase">
              The Matrix // Dopamine Hub
            </h1>
          </div>
          <span className="text-[10px] font-bold text-emerald-500/80 bg-emerald-950/80 px-2.5 py-1 rounded-full border border-emerald-800/40">
            Offline Safe
          </span>
        </header>

        {/* SCROLLABLE AREA */}
        <div
          className="flex-1 px-4 flex flex-col gap-4 overflow-y-auto no-scrollbar pt-4 gpu-layer"
          style={{ paddingBottom: "calc(7rem + env(safe-area-inset-bottom))" }}
        >
          {/* MORPHEUS CHOICE BANNER */}
          <div className="bg-[#0A1612] rounded-2xl p-4 border border-emerald-900/60 flex flex-col gap-3 relative overflow-hidden shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black tracking-widest text-emerald-400 uppercase">
                Morpheus Protocol
              </span>
              <span className="text-[10px] text-emerald-500 font-bold">Reality Check</span>
            </div>
            <p className="text-xs text-slate-300 font-sans italic leading-relaxed">
              &quot;You take the blue pill — the story ends, you wake up in your bed and believe whatever you want to believe. You take the red pill — you stay in Wonderland and see how deep the rabbit hole goes.&quot;
            </p>
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setPillChoice("red")}
                className={`flex-1 py-2.5 rounded-xl font-sans text-xs font-extrabold transition-all border flex items-center justify-center gap-1.5 ${
                  pillChoice === "red"
                    ? "bg-emerald-600 text-white border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                    : "bg-emerald-950/40 text-emerald-400 border-emerald-900 hover:border-emerald-700"
                }`}
              >
                🔴 Red Pill (Freedom)
              </button>
              <button
                onClick={() => setPillChoice("blue")}
                className={`flex-1 py-2.5 rounded-xl font-sans text-xs font-extrabold transition-all border flex items-center justify-center gap-1.5 ${
                  pillChoice === "blue"
                    ? "bg-sky-600 text-white border-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.4)]"
                    : "bg-sky-950/40 text-sky-400 border-sky-900 hover:border-sky-700"
                }`}
              >
                🔵 Blue Pill (Illusion)
              </button>
            </div>
          </div>

          {/* STREAK & STATS MATRIX GRID */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#0A1612] rounded-2xl p-4 border border-emerald-900/60 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between text-emerald-500 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider">Clean Streak</span>
                <Flame className="w-4 h-4 text-emerald-400 fill-current" />
              </div>
              <p className="text-3xl font-black text-emerald-300 font-mono tracking-tight">
                {streakDays} <span className="text-xs font-semibold text-emerald-500">Days</span>
              </p>
              <p className="text-[10px] text-slate-400 mt-1 font-sans">100% Offline Tracked</p>
            </div>

            <div className="bg-[#0A1612] rounded-2xl p-4 border border-emerald-900/60 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between text-emerald-500 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider">Audio Therapy</span>
                <Zap className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-3xl font-black text-emerald-300 font-mono tracking-tight">
                {totalAudioCount} <span className="text-xs font-semibold text-emerald-500">Played</span>
              </p>
              <p className="text-[10px] text-slate-400 mt-1 font-sans">{totalUrgesCount} Urges Defeated</p>
            </div>
          </div>

          {/* MATRIX MEME MILESTONE UNLOCK */}
          <div className="bg-[#0A1612] rounded-2xl p-4 border border-emerald-900/60 flex flex-col gap-3 shadow-sm">
            <div className="flex justify-between items-center">
              <p className="text-[10px] font-bold text-emerald-400 tracking-widest uppercase flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-emerald-400" /> Dopamine Level Reward
              </p>
              <span className="bg-emerald-950 text-emerald-400 border border-emerald-800/60 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono">
                Level {currentMilestone}
              </span>
            </div>

            <div className="relative w-full h-44 rounded-xl overflow-hidden bg-emerald-950/60 border border-emerald-800/40">
              <Image
                src={currentMeme}
                alt="Matrix Meme Unlock"
                width={640}
                height={360}
                className="w-full h-full object-cover"
                unoptimized
              />
              <div className="absolute bottom-2 left-2 bg-black/80 backdrop-blur-md px-3 py-1 rounded-full border border-emerald-500/40">
                <p className="text-xs font-bold text-emerald-300 font-mono">
                  Current Status: {streakDays >= 30 ? "Neo Dodging Bullets" : `Day ${streakDays} Master`}
                </p>
              </div>
            </div>

            {nextMilestone !== null && (
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-emerald-500/80 font-sans pt-1">
                <Lock className="w-3.5 h-3.5" />
                <span>Next Matrix Meme unlocks at Day {nextMilestone}</span>
              </div>
            )}
          </div>

          {/* RELAPSE LOG MATRIX RECOVERIES */}
          <div className="bg-[#0A1612] rounded-2xl p-4 border border-emerald-900/60 flex flex-col gap-3 shadow-sm">
            <div className="flex justify-between items-center">
              <p className="text-[10px] font-bold text-emerald-400 tracking-widest uppercase flex items-center gap-1.5">
                <History className="w-4 h-4" /> Relapse Matrix Logs
              </p>
              <span className="text-[10px] font-bold text-slate-400">{relapses.length} Total</span>
            </div>

            {relapses.length === 0 ? (
              <div className="text-center py-6 font-sans">
                <div className="w-10 h-10 rounded-full bg-emerald-950 text-emerald-400 mx-auto flex items-center justify-center mb-2 border border-emerald-800/40">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <p className="text-sm font-bold text-emerald-300">Clean Matrix Record</p>
                <p className="text-xs text-slate-400 mt-1">Zero relapses logged. Pure Neo discipline. 🟢</p>
              </div>
            ) : (
              <div className="space-y-2.5 font-sans">
                {relapses.map((r, idx) => {
                  const dateObj = new Date(r.timestamp);
                  return (
                    <div key={idx} className="p-3 bg-[#050D0A] rounded-xl border border-emerald-900/50 flex flex-col gap-1">
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-mono text-emerald-500 font-bold">
                          {dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        <span className="text-[10px] font-bold bg-rose-950/60 text-rose-400 px-2 py-0.5 rounded-full border border-rose-900/60 font-mono">
                          Lost: {r.streakLost || "N/A"}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-300 italic mt-0.5">
                        &quot;{r.reason || "No reason provided."}&quot;
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <BottomNav />
      </main>
    </div>
  );
}
