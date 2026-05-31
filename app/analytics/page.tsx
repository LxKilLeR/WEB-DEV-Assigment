"use client";

import { motion } from "framer-motion";
import { Spotlight } from "@/components/ui/Spotlight";
import { fadeUp } from "@/lib/motion/fadeUpVariants";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Clock, Trophy, TrendingUp, Sparkles, Calendar, Activity } from "lucide-react";
import { useState, useEffect } from "react";
import { NumberTicker } from "@/components/ui/NumberTicker";

export default function AnalyticsPage() {
  const [stats, setStats] = useState({
    totalHours: 124,
    completedCourses: 14,
    weeklyProgress: 68,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
  }, []);

  // Weekly study data in minutes
  const weeklyData = [
    { day: "Mon", minutes: 45, label: "45m" },
    { day: "Tue", minutes: 90, label: "1.5h" },
    { day: "Wed", minutes: 30, label: "30m" },
    { day: "Thu", minutes: 120, label: "2.0h" },
    { day: "Fri", minutes: 60, label: "1.0h" },
    { day: "Sat", minutes: 15, label: "15m" },
    { day: "Sun", minutes: 75, label: "1.25h" },
  ];

  // SVG Line Chart Points (represents hourly progress over 6 months)
  const linePoints = "0,120 50,110 100,85 150,90 200,60 250,55 300,30 350,38 400,10";

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto w-full min-h-screen">
      <SectionHeading
        title="Learning Analytics"
        description="Detailed review of your progress, velocity, and focus intervals."
      />

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 select-none">
        <Spotlight glowColor="rgba(99, 102, 241, 0.12)" className="border-white/5 bg-zinc-950/40">
          <div className="flex items-center gap-2.5 text-foreground/50 mb-3">
            <Clock size={16} className="text-indigo-400" />
            <span className="text-xs font-bold uppercase tracking-wider">Total Focus Time</span>
          </div>
          <div className="text-3xl font-extrabold text-foreground tracking-tight flex items-baseline gap-0.5">
            {!loading ? (
              <NumberTicker value={stats.totalHours} className="font-mono" />
            ) : (
              <span className="font-mono">{stats.totalHours}</span>
            )}
            <span className="text-sm text-foreground/40 font-semibold uppercase">Hours</span>
          </div>
          <p className="text-[10px] text-indigo-400 font-bold mt-2">+14 hours studied this week</p>
        </Spotlight>

        <Spotlight glowColor="rgba(168, 85, 247, 0.12)" className="border-white/5 bg-zinc-950/40">
          <div className="flex items-center gap-2.5 text-foreground/50 mb-3">
            <Trophy size={16} className="text-purple-400" />
            <span className="text-xs font-bold uppercase tracking-wider">Completed Modules</span>
          </div>
          <div className="text-3xl font-extrabold text-foreground tracking-tight">
            {!loading ? (
              <NumberTicker value={stats.completedCourses} className="font-mono" />
            ) : (
              <span className="font-mono">{stats.completedCourses}</span>
            )}
          </div>
          <p className="text-[10px] text-purple-400 font-bold mt-2">2 modules finished recently</p>
        </Spotlight>

        <Spotlight glowColor="rgba(6, 182, 212, 0.12)" className="border-white/5 bg-zinc-950/40 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2.5 text-foreground/50 mb-3">
            <TrendingUp size={16} className="text-cyan-400" />
            <span className="text-xs font-bold uppercase tracking-wider">Study Velocity</span>
          </div>
          <div className="text-3xl font-extrabold text-foreground tracking-tight flex items-baseline gap-0.5">
            <span className="font-mono">Top 5</span>
            <span className="text-sm text-foreground/40 font-semibold uppercase">%</span>
          </div>
          <p className="text-[10px] text-cyan-400 font-bold mt-2">Highest velocity tier globally</p>
        </Spotlight>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Weekly Focus Bar Chart */}
        <Spotlight glowColor="rgba(99, 102, 241, 0.1)" className="lg:col-span-2 border-white/5 bg-zinc-950/40">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2 text-foreground/80">
              <Activity size={14} className="text-indigo-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider">Weekly Study minutes</h3>
            </div>
            <span className="text-[10px] font-mono text-foreground/35">Updated daily</span>
          </div>

          <div className="flex justify-between items-end h-48 pt-4 px-2 select-none">
            {weeklyData.map((d) => {
              const maxMinutes = 120;
              const barHeight = `${(d.minutes / maxMinutes) * 100}%`;
              return (
                <div key={d.day} className="flex flex-col items-center flex-1 group">
                  <div className="w-full relative flex flex-col items-center justify-end h-36">
                    {/* Hover tooltip */}
                    <div className="opacity-0 group-hover:opacity-100 absolute -top-8 px-2 py-1 rounded bg-zinc-950 border border-white/10 text-[9px] font-bold font-mono text-indigo-400 transition-all duration-300 pointer-events-none shadow-md">
                      {d.label}
                    </div>
                    {/* Bar */}
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: barHeight }}
                      transition={{ type: "spring", stiffness: 80, damping: 15 }}
                      className="w-8 md:w-10 rounded-t-lg bg-gradient-to-t from-indigo-600 to-indigo-400 glow-accent group-hover:from-indigo-400 group-hover:to-cyan-400 transition-colors duration-300"
                    />
                  </div>
                  <span className="text-[10px] font-bold text-foreground/45 mt-2.5">{d.day}</span>
                </div>
              );
            })}
          </div>
        </Spotlight>

        {/* Progress Curve SVG line chart */}
        <Spotlight glowColor="rgba(168, 85, 247, 0.1)" className="border-white/5 bg-zinc-950/40">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2 text-foreground/80">
              <Calendar size={14} className="text-purple-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider">Velocity Trend</h3>
            </div>
            <span className="text-[10px] text-purple-400 font-bold bg-purple-500/5 px-2 py-0.5 rounded-full border border-purple-500/10 flex items-center gap-1">
              <Sparkles size={10} /> Upward
            </span>
          </div>

          <div className="relative h-32 flex items-center justify-center">
            {/* Custom SVG curve */}
            <svg viewBox="0 0 400 150" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a855f7" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Grid lines */}
              <line x1="0" y1="37" x2="400" y2="37" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="0" y1="75" x2="400" y2="75" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="0" y1="112" x2="400" y2="112" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              {/* Curve path */}
              <motion.path
                d={`M ${linePoints}`}
                fill="none"
                stroke="url(#chartGradient)"
                strokeWidth="0"
              />
              <motion.path
                d={`M ${linePoints}`}
                fill="none"
                stroke="#a855f7"
                strokeWidth="3.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
              />
            </svg>
          </div>
          
          <div className="mt-4 flex justify-between items-center text-[10px] text-foreground/35 select-none font-semibold">
            <span>Dec</span>
            <span>Feb</span>
            <span>Apr</span>
            <span>Jun (Today)</span>
          </div>
        </Spotlight>
      </div>
    </div>
  );
}
