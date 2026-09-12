// @/app/page.jsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import { getUserProfile } from "@/lib/localStore";
import {
  Flame,
  Zap,
  Headphones,
  Siren,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ChevronDown,
  Brain,
  Clock,
  Smartphone,
  Shield,
  Lock,
  Sun,
  Moon,
  X,
  RotateCcw,
  Award,
  Activity,
  HeartPulse,
} from "lucide-react";

export default function LandingPage() {
  const router = useRouter();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    setMounted(true);
    const profile = getUserProfile();
    setHasProfile(!!profile?.name);
  }, []);

  const currentTheme = resolvedTheme || theme;
  const isDark = currentTheme === "dark";

  const handlePrimaryCta = () => {
    if (hasProfile) {
      router.push("/dashboard");
    } else {
      router.push("/onboarding");
    }
  };

  const handleOpenAuth = () => {
    router.push("/dashboard");
  };

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const faqs = [
    {
      question: "What is Urge Relief and how does it help quit bad habits?",
      answer:
        "Urge Relief (Quitcia) is a science-backed habit management and urge-surfing app. It provides real-time streak tracking, guided mindfulness audio sessions, emergency panic protocols, and daily dopamine-reset tasks designed to break impulsive behavior loops.",
    },
    {
      question: "What is 'Urge Surfing'?",
      answer:
        "Urge Surfing is an evidence-based cognitive behavioral technique pioneered by Dr. Alan Marlatt. Instead of trying to fight or suppress an urge (which often makes it stronger), you learn to observe and ride the craving like a ocean wave until it naturally peaks and subsides—usually within 10 to 15 minutes.",
    },
    {
      question: "Is Urge Relief completely free and private?",
      answer:
        "Yes! Urge Relief is 100% free to use with no hidden paywalls. Your logging data and personal metrics are secured with Firebase encryption and high privacy standards.",
    },
    {
      question: "Can I install Urge Relief on my phone?",
      answer:
        "Absolutely. Urge Relief is built as a Progressive Web App (PWA) and Capacitor native hybrid app. You can tap 'Add to Home Screen' on Chrome, Safari, or mobile browsers to install it like a native Android or iOS app with full offline capabilities.",
    },
    {
      question: "How do I sign in or restore an existing clean streak?",
      answer:
        "Simply click 'Sign In' at the top right of the landing page. You can log in using Google or your email address to sync your streak data across devices.",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300 font-sans selection:bg-accent selection:text-white">
      {/* ---------- HEADER / NAVIGATION ---------- */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-background/80 border-b border-border/50 transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push("/")}>
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white shadow-md shadow-teal-500/20">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-foreground block leading-none">
                Urge Relief
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Quitcia
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">
              How It Works
            </a>
            <a href="#science" className="hover:text-foreground transition-colors">
              The Science
            </a>
            <a href="#faq" className="hover:text-foreground transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {mounted && (
              <button
                onClick={() => setTheme(isDark ? "light" : "dark")}
                className="p-2.5 rounded-full bg-muted hover:bg-muted/80 text-foreground transition-colors"
                aria-label="Toggle theme"
              >
                {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
              </button>
            )}

            {hasProfile ? (
              <button
                onClick={() => router.push("/dashboard")}
                className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl bg-accent hover:opacity-90 text-white text-xs sm:text-sm font-bold transition-all shadow-sm flex items-center gap-2"
              >
                <Activity className="w-4 h-4" /> Go to Dashboard
              </button>
            ) : (
              <>
                <button
                  onClick={handleOpenAuth}
                  className="px-3.5 py-2 text-xs sm:text-sm font-bold text-foreground hover:text-accent transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={handlePrimaryCta}
                  className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl bg-accent hover:opacity-90 text-white text-xs sm:text-sm font-bold transition-all shadow-md shadow-accent/20 flex items-center gap-1.5"
                >
                  Get Started <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ---------- HERO SECTION ---------- */}
      <section className="relative pt-12 pb-16 sm:pt-20 sm:pb-28 overflow-hidden px-4 sm:px-6">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 sm:w-[600px] h-96 sm:h-[600px] bg-accent/10 dark:bg-accent/15 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs sm:text-sm font-bold mb-6"
          >
            <Sparkles className="w-4 h-4" />
            <span>Science-Backed Urge Surfing & Habit Rewiring</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-5xl md:text-6xl font-black text-foreground tracking-tight leading-[1.15] mb-6"
          >
            Break the Impulse Loop. <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-teal-500 via-emerald-500 to-indigo-500 bg-clip-text text-transparent">
              Reclaim Your Self-Control.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-8 sm:mb-10 font-normal"
          >
            Urge Relief (Quitcia) helps you ride out overwhelming cravings, build unstoppable clean streaks, and rewire your brain through 60-second audio therapy, emergency grounding, and daily dopamine challenges.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto"
          >
            <button
              onClick={handlePrimaryCta}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-accent hover:opacity-95 text-white font-extrabold text-base transition-all shadow-lg shadow-accent/25 flex items-center justify-center gap-2 group"
            >
              <span>{hasProfile ? "Open Dashboard" : "Start Clean Streak Free"}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            {!hasProfile && (
              <button
                onClick={handleOpenAuth}
                className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-card border border-border hover:bg-muted text-card-foreground font-bold text-base transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4 text-muted-foreground" />
                <span>Existing User Sign In</span>
              </button>
            )}
          </motion.div>

          {/* Trust Badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="mt-10 pt-8 border-t border-border/40 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm font-semibold text-muted-foreground"
          >
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-500" />
              <span>100% Free & Private</span>
            </div>
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-indigo-500" />
              <span>Offline PWA & Android Ready</span>
            </div>
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4 text-teal-500" />
              <span>CBT & Urge-Surfing Based</span>
            </div>
          </motion.div>
        </div>

        {/* ---------- HERO INTERACTIVE PREVIEW CARD ---------- */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="max-w-xl mx-auto mt-12 sm:mt-16"
        >
          <div className="bg-card rounded-[2rem] p-6 sm:p-8 shadow-2xl border border-border relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />

            {/* Streak Preview */}
            <div className="flex items-center justify-between mb-6 pb-6 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
                  <Flame className="w-6 h-6 fill-current" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                    Current Clean Streak
                  </span>
                  <span className="text-xl sm:text-2xl font-black text-card-foreground">
                    4 Days 18 Hours
                  </span>
                </div>
              </div>
              <div className="px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-black uppercase tracking-wider">
                Active Streak
              </div>
            </div>

            {/* Quick Action Preview */}
            <div className="space-y-3">
              <div className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold text-sm flex items-center justify-between shadow-md">
                <span className="flex items-center gap-2">
                  <Zap className="w-4 h-4 fill-current" /> Urges Present (Ride the Wave)
                </span>
                <span className="text-xs bg-white/20 px-2 py-0.5 rounded-md font-semibold">60s Audio</span>
              </div>

              <div className="flex gap-3">
                <div className="flex-1 py-3 px-3 rounded-xl bg-red-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm">
                  <Siren className="w-4 h-4" /> Panic Button
                </div>
                <div className="flex-1 py-3 px-3 rounded-xl bg-muted text-card-foreground border border-border font-bold text-xs flex items-center justify-center gap-1.5">
                  <RotateCcw className="w-4 h-4" /> Log & Reset
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ---------- FEATURES SECTION ---------- */}
      <section id="features" className="py-16 sm:py-24 bg-muted/40 border-y border-border px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground mb-4">
              Everything You Need to Break Bad Habits
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Designed specifically for high-intensity cravings, relapse prevention, and daily discipline building.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {/* Feature 1 */}
            <div className="bg-card rounded-3xl p-6 sm:p-8 border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-5">
                <Headphones className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-card-foreground mb-2">
                Urge Surfing Audio Therapy
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Scientifically calibrated audio guidance to steady your breathing and observe cravings without giving in.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-card rounded-3xl p-6 sm:p-8 border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-5">
                <Flame className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-card-foreground mb-2">
                Live Precision Streak Counter
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Track your recovery in real time down to the exact second. Celebrate every milestone as your streak builds.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-card rounded-3xl p-6 sm:p-8 border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mb-5">
                <Siren className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-card-foreground mb-2">
                Emergency Panic Mode
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Immediate crisis intervention tool featuring rapid physical grounding and quick cognitive distraction games.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-card rounded-3xl p-6 sm:p-8 border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-5">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-card-foreground mb-2">
                Daily Dopamine Challenges
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Three randomized daily tasks (exercise, hydration, mindfulness) to replace cheap dopamine with real accomplishment.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="bg-card rounded-3xl p-6 sm:p-8 border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-5">
                <Brain className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-card-foreground mb-2">
                Trigger & Relapse Logging
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Log relapse triggers with complete honesty and zero shame to pinpoint risk factors and build stronger defenses.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="bg-card rounded-3xl p-6 sm:p-8 border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-5">
                <Smartphone className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-card-foreground mb-2">
                Cross-Platform PWA & Offline
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Install as a native app on mobile or desktop. Works offline so your support network is always right in your pocket.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- HOW IT WORKS ---------- */}
      <section id="how-it-works" className="py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-accent mb-2 block">
              Simple 3-Step System
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
              How Urge Relief Works in Real Time
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="bg-card rounded-3xl p-6 border border-border relative">
              <div className="w-10 h-10 rounded-xl bg-accent text-white font-black flex items-center justify-center mb-4">
                1
              </div>
              <h3 className="text-base font-bold text-card-foreground mb-2">
                Acknowledge the Urge
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                As soon as an impulsive craving triggers, open the app and tap "Urges Present" instead of acting on autopilot.
              </p>
            </div>

            <div className="bg-card rounded-3xl p-6 border border-border relative">
              <div className="w-10 h-10 rounded-xl bg-accent text-white font-black flex items-center justify-center mb-4">
                2
              </div>
              <h3 className="text-base font-bold text-card-foreground mb-2">
                Surf the Wave
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Listen to guided 60s mindfulness audio therapy or launch Panic Mode to distract your nervous system until the urge subsides.
              </p>
            </div>

            <div className="bg-card rounded-3xl p-6 border border-border relative">
              <div className="w-10 h-10 rounded-xl bg-accent text-white font-black flex items-center justify-center mb-4">
                3
              </div>
              <h3 className="text-base font-bold text-card-foreground mb-2">
                Build Clean Streak
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Complete daily micro-challenges, track your compounding clean days, and watch your self-discipline transform.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- THE SCIENCE SECTION ---------- */}
      <section id="science" className="py-16 sm:py-24 bg-muted/40 border-y border-border px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-card rounded-[2.5rem] p-8 sm:p-12 border border-border shadow-md">
            <div className="flex items-center gap-3 text-accent mb-4">
              <Brain className="w-6 h-6" />
              <span className="text-xs font-bold uppercase tracking-widest">Cognitive Behavioral Science</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-card-foreground tracking-tight mb-6">
              Why Urge Surfing Works Better Than Willpower Alone
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-muted-foreground leading-relaxed">
              <p>
                Most people try to fight urges with raw willpower. However, neuroscientific research shows that actively fighting an intense craving activates fight-or-flight stress responses, paradoxically increasing psychological tension.
              </p>
              <p>
                <strong>Urge Surfing</strong>, developed by relapse prevention researcher Dr. Alan Marlatt, treats cravings like ocean waves. Cravings naturally build to a peak and dissolve within 10–15 minutes if you do not feed them.
              </p>
              <p>
                By using Urge Relief&apos;s audio therapy and grounding tools, you practice mindfulness in the exact moment of temptation, teaching your brain that cravings pass naturally without action.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- FAQ SECTION ---------- */}
      <section id="faq" className="py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Everything you need to know about Urge Relief and getting started.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="bg-card rounded-2xl border border-border overflow-hidden transition-colors"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full p-5 sm:p-6 text-left font-bold text-card-foreground text-sm sm:text-base flex items-center justify-between gap-4"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-muted-foreground transition-transform duration-200 shrink-0 ${
                      openFaq === index ? "rotate-180 text-accent" : ""
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {openFaq === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="px-5 sm:px-6 pb-6 text-xs sm:text-sm text-muted-foreground leading-relaxed border-t border-border/40 pt-4"
                    >
                      {faq.answer}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FINAL CTA BANNER ---------- */}
      <section className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto bg-gradient-to-br from-teal-600 via-emerald-600 to-indigo-700 rounded-[2.5rem] p-8 sm:p-14 text-center text-white relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-4">
            Your Cleanest Streak Starts Today
          </h2>
          <p className="text-sm sm:text-lg text-teal-100 max-w-xl mx-auto mb-8 leading-relaxed">
            Take control of your impulses and start building lasting habits with science-backed urge surfing.
          </p>
          <button
            onClick={handlePrimaryCta}
            className="px-8 py-4 rounded-2xl bg-white text-slate-900 font-black text-base hover:bg-slate-100 transition-colors shadow-lg shadow-black/10 inline-flex items-center gap-2"
          >
            <span>{hasProfile ? "Go to Dashboard" : "Start Free Now"}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* ---------- FOOTER ---------- */}
      <footer className="border-t border-border py-12 px-4 sm:px-6 bg-card">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-accent flex items-center justify-center text-white font-bold">
              <Zap className="w-4 h-4 fill-current" />
            </div>
            <span className="font-bold text-foreground text-sm">
              Urge Relief (Quitcia)
            </span>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-xs text-muted-foreground font-semibold">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#how-it-works" className="hover:text-foreground">How It Works</a>
            <a href="#science" className="hover:text-foreground">Science</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
            <button onClick={handleOpenAuth} className="hover:text-foreground">Sign In</button>
          </div>

          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Urge Relief. All rights reserved.
          </p>
        </div>
      </footer>

    </div>
  );
}
