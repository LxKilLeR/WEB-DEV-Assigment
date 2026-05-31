"use client";

import { motion } from "framer-motion";
import { Spotlight } from "@/components/ui/Spotlight";
import { fadeUp } from "@/lib/motion/fadeUpVariants";
import { Clock, Trophy, Target, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { NumberTicker } from "@/components/ui/NumberTicker";

export const StatsTile = () => {
  const [stats, setStats] = useState({
    totalHours: 124,
    completedCourses: 14,
    weeklyProgress: 68,
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = () => {
    fetch("/api/stats")
      .then((res) => res.json())
      .then((resData) => {
        if (resData.data) {
          setStats({
            totalHours: Math.round(Number(resData.data.total_hours ?? 124)),
            completedCourses: resData.data.completed_courses ?? 14,
            weeklyProgress: resData.data.weekly_progress ?? 68,
          });
        }
      })
      .catch((err) => console.error("Error loading stats:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStats();
    // Listen to live refreshes when activities are logged
    window.addEventListener("activity-logged", fetchStats);
    return () => window.removeEventListener("activity-logged", fetchStats);
  }, []);

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="col-span-full md:col-span-2 lg:col-span-1"
    >
      <Spotlight
        glowColor="rgba(6, 182, 212, 0.15)"
        glowRadius={300}
        className="h-full flex flex-col justify-between group border-cyan-500/20"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-foreground/75">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Target size={14} className="animate-pulse" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider">Metrics</h3>
          </div>
          <span className="text-[10px] text-cyan-400 flex items-center gap-1 font-semibold bg-cyan-500/5 px-2 py-0.5 rounded-full border border-cyan-500/10">
            <TrendingUp size={10} /> +8% vs lw
          </span>
        </div>

        <div className="space-y-4 flex-1 flex flex-col justify-around">
          <div>
            <div className="text-3xl font-extrabold text-foreground tracking-tight group-hover:text-cyan-400 transition-colors duration-300 flex items-baseline gap-0.5">
              {!loading ? (
                <NumberTicker value={stats.totalHours} className="font-mono font-extrabold text-3xl" />
              ) : (
                <span className="font-mono">{stats.totalHours}</span>
              )}
              <span className="text-sm font-semibold text-foreground/40 uppercase">h</span>
            </div>
            <div className="text-[11px] text-foreground/45 mt-1.5 flex items-center gap-1.5 font-medium">
              <Clock size={12} className="text-cyan-400/80" /> Learning time
            </div>
          </div>

          <div className="h-px w-full bg-white/5" />

          <div>
            <div className="text-2xl font-bold text-foreground tracking-tight flex items-baseline gap-0.5">
              {!loading ? (
                <NumberTicker value={stats.completedCourses} className="font-mono font-bold text-2xl" />
              ) : (
                <span className="font-mono">{stats.completedCourses}</span>
              )}
            </div>
            <div className="text-[11px] text-foreground/45 mt-1.5 flex items-center gap-1.5 font-medium">
              <Trophy size={12} className="text-amber-400/80" /> Modules completed
            </div>
          </div>

          <div className="h-px w-full bg-white/5" />

          {/* Radial progress ring or slider placeholder */}
          <div>
            <div className="flex justify-between items-center text-[10px] text-foreground/50 mb-1.5 font-semibold">
              <span className="uppercase">Weekly Progress Goal</span>
              <span className="text-cyan-400 font-mono font-bold">
                {stats.weeklyProgress}%
              </span>
            </div>
            <div className="h-2 w-full bg-white/5 border border-white/5 rounded-full overflow-hidden relative">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.weeklyProgress}%` }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
                className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full glow-cyan"
              />
            </div>
          </div>
        </div>
      </Spotlight>
    </motion.div>
  );
};
