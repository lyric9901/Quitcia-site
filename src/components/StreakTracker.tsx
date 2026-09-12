"use client";

import { useState, useEffect } from "react";
import { addRelapseLog } from "@/lib/localStore";

const MOTIVATIONAL_QUOTES = [
  "Bro, a setback is just a setup for a comeback. Lock in. 🔥",
  "Fall seven times, stand up eight. Let's get it. 💯",
  "Rome wasn't built in a day, and neither is discipline. Reset and rebuild. 🛠️",
  "Don't let a slip become a slide. You got this. 🚀"
];

export default function StreakTracker() {
  const [lastReset, setLastReset] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [quote, setQuote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const storedReset = localStorage.getItem("streak_last_reset");
    if (storedReset) {
      setLastReset(parseInt(storedReset, 10));
    } else {
      const now = Date.now();
      setLastReset(now);
      localStorage.setItem("streak_last_reset", now.toString());
    }
  }, []);

  useEffect(() => {
    if (!lastReset) return;

    const interval = setInterval(() => {
      const diff = Math.floor((Date.now() - lastReset) / 1000);
      setTimeLeft({
        d: Math.floor(diff / 86400),
        h: Math.floor((diff % 86400) / 3600),
        m: Math.floor((diff % 3600) / 60),
        s: diff % 60,
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [lastReset]);

  const handleResetClick = () => {
    setQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
    setIsModalOpen(true);
  };

  const submitRelapse = async () => {
    if (!reason.trim()) return;
    setIsSubmitting(true);

    const timestampStr = new Date().toISOString();
    const streakLostStr = `${timeLeft.d}d ${timeLeft.h}h ${timeLeft.m}m ${timeLeft.s}s`;

    addRelapseLog({
      timestamp: timestampStr,
      streakLost: streakLostStr,
      reason: reason,
    });
    
    // Send to our Next.js API route
    await fetch("/api/relapse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        timestamp: timestampStr,
        streakLost: streakLostStr,
        reason: reason
      })
    }).catch(() => {});

    const now = Date.now();
    setLastReset(now);
    localStorage.setItem("streak_last_reset", now.toString());
    
    setIsSubmitting(false);
    setIsModalOpen(false);
    setReason("");
  };

  const CircleDisplay = ({ value, max, color, label }: { value: number, max: number, color: string, label: string }) => {
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    // For days, we cap the max at 30 just for the visual loop
    const strokeDashoffset = circumference - ((value % max) / max) * circumference;

    return (
      <div className="flex flex-col items-center justify-center m-2">
        <div className="relative w-24 h-24 flex items-center justify-center">
          <svg className="absolute top-0 left-0 w-full h-full transform -rotate-90">
            <circle cx="48" cy="48" r={radius} stroke="var(--muted)" strokeWidth="6" fill="transparent" />
            <circle
              cx="48"
              cy="48"
              r={radius}
              stroke={color}
              strokeWidth="6"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000 ease-linear"
            />
          </svg>
          <span className="text-xl font-bold text-card-foreground">{value}</span>
        </div>
        <span className="text-sm font-semibold text-muted-foreground mt-2 uppercase tracking-wider">{label}</span>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-card rounded-2xl shadow-lg border border-border">
      <h2 className="text-2xl font-extrabold text-card-foreground mb-6">Current Streak 🔥</h2>
      
      <div className="flex flex-wrap justify-center items-center mb-8">
        <CircleDisplay value={timeLeft.d} max={30} color="#3b82f6" label="Days" />
        <CircleDisplay value={timeLeft.h} max={24} color="#10b981" label="Hours" />
        <CircleDisplay value={timeLeft.m} max={60} color="#eab308" label="Mins" />
        <CircleDisplay value={timeLeft.s} max={60} color="#ef4444" label="Secs" />
      </div>

      <button
        onClick={handleResetClick}
        className="px-8 py-3 bg-red-500 text-white font-bold rounded-full hover:bg-red-600 border border-red-400 dark:border-red-600 transition-colors shadow-md hover:shadow-lg active:scale-95"
      >
        Reset Streak 💀
      </button>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card p-8 rounded-3xl w-full max-w-md shadow-2xl border border-border">
            <h3 className="text-2xl font-black text-card-foreground mb-2">Relapse Log</h3>
            <p className="text-muted-foreground font-medium italic mb-6">"{quote}"</p>
            
            <label className="block text-sm font-bold text-card-foreground mb-2">What made you relapse?</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-4 bg-muted text-card-foreground border border-border rounded-xl mb-6 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
              rows={4}
              placeholder="Be honest with yourself..."
            />
            
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2 border border-border text-muted-foreground font-bold hover:bg-muted rounded-xl transition-colors"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                onClick={submitRelapse}
                disabled={!reason.trim() || isSubmitting}
                className="px-5 py-2 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl border border-red-400 dark:border-red-600 disabled:opacity-50 transition-all"
              >
                {isSubmitting ? "Logging..." : "Log & Reset"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}