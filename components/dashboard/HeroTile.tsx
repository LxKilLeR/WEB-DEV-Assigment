"use client";

import { motion } from "framer-motion";
import { Spotlight } from "@/components/ui/Spotlight";
import { fadeUp } from "@/lib/motion/fadeUpVariants";
import { Sparkles, Flame, BrainCircuit } from "lucide-react";
import { useState, useEffect } from "react";
import { NumberTicker } from "@/components/ui/NumberTicker";

export const HeroTile = () => {
  const [greeting, setGreeting] = useState("Welcome back");
  const [userName, setUserName] = useState("Raj");
  const [streak, setStreak] = useState(12);
  const [xp, setXp] = useState(320);
  const [loading, setLoading] = useState(true);

  const fetchUserData = () => {
    fetch("/api/users/me")
      .then((res) => res.json())
      .then((resData) => {
        if (resData.data) {
          setUserName(resData.data.name || "Raj");
          setStreak(resData.data.streak ?? 12);
          setXp(resData.data.xp_points ?? 320);
        }
      })
      .catch((err) => console.error("Error loading user profile:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // Initial greeting calculations
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good morning");
    else if (hour < 18) setGreeting("Good afternoon");
    else setGreeting("Good evening");

    // Fetch actual user details
    fetchUserData();

    // Listen to live updates when activities are logged
    window.addEventListener("activity-logged", fetchUserData);
    return () => window.removeEventListener("activity-logged", fetchUserData);
  }, []);

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="col-span-full md:col-span-2 lg:col-span-3"
    >
      <Spotlight
        glowColor="rgba(168, 85, 247, 0.15)"
        glowRadius={400}
        className="relative overflow-hidden group min-h-[220px] flex flex-col justify-end border-indigo-500/20"
      >
        {/* Animated Gradient Blob / Glowing Orb */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-[80px] group-hover:bg-indigo-500/20 transition-all duration-700 pointer-events-none animate-float" />
        <div className="absolute -bottom-10 right-20 w-60 h-60 bg-purple-500/10 rounded-full blur-[100px] group-hover:bg-purple-500/20 transition-all duration-700 pointer-events-none" style={{ animationDelay: "2s" }} />

        <div className="relative z-10 flex flex-col gap-2">
          {/* AI Pulse Badge */}
          <div className="flex items-center gap-2 text-indigo-400 mb-2 w-fit bg-indigo-500/5 border border-indigo-500/10 px-2.5 py-1 rounded-full">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            <BrainCircuit size={12} className="text-indigo-400" />
            <span className="text-[10px] font-bold uppercase tracking-wider">LearnOS AI active</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <span>{greeting}, {userName}</span>
            <motion.span
              animate={{ rotate: [0, 15, -10, 15, 0] }}
              transition={{ repeat: Infinity, duration: 2.5, repeatDelay: 1 }}
              className="inline-block cursor-default origin-bottom-right"
            >
              👋
            </motion.span>
          </h1>

          <p className="text-foreground/70 max-w-xl mt-1.5 text-xs md:text-sm leading-relaxed">
            "Your learning velocity is in the top 5% this week. Master the advanced React patterns today to keep your streak burning bright."
          </p>

          {/* Counters & Stats row */}
          <div className="mt-5 flex flex-wrap gap-3">
            {/* Streak Counter */}
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3.5 py-2 rounded-xl text-xs font-semibold">
              <Flame size={14} className="text-orange-400 fill-orange-400/20 animate-pulse" />
              <span className="text-foreground/60 font-medium">Streak:</span>
              <span className="text-orange-400 flex items-center">
                {!loading ? (
                  <NumberTicker value={streak} className="font-bold font-mono" suffix=" Days" />
                ) : (
                  <span className="font-mono">{streak} Days</span>
                )}
              </span>
            </div>

            {/* XP Points */}
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3.5 py-2 rounded-xl text-xs font-semibold">
              <Sparkles size={14} className="text-amber-400 fill-amber-400/20" />
              <span className="text-foreground/60 font-medium">XP Earned:</span>
              <span className="text-amber-400">
                {!loading ? (
                  <NumberTicker value={xp} className="font-bold font-mono" suffix=" XP" />
                ) : (
                  <span className="font-mono">{xp} XP</span>
                )}
              </span>
            </div>
          </div>
        </div>
      </Spotlight>
    </motion.div>
  );
};
