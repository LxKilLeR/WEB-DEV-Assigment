"use client";

import { use } from "react";
import { motion } from "framer-motion";
import { Spotlight } from "@/components/ui/Spotlight";
import { fadeUp } from "@/lib/motion/fadeUpVariants";
import { Sparkles, Flame, BrainCircuit } from "lucide-react";
import { NumberTicker } from "@/components/ui/NumberTicker";
import type { User } from "@/types/user";

interface HeroTileProps {
  profilePromise: Promise<User | null>;
}

export const HeroTile = ({ profilePromise }: HeroTileProps) => {
  const profile = use(profilePromise);

  const hour = new Date().getHours();
  let greeting = "Good morning";
  if (hour >= 18) greeting = "Good evening";
  else if (hour >= 12) greeting = "Good afternoon";

  const userName = profile?.name || "Student";
  const streak = profile?.streak ?? 0;
  const xp = profile?.xp_points ?? 0;

  return (
    <motion.div
      variants={fadeUp}
      className="col-span-full md:col-span-2 xl:col-span-3"
    >
      <Spotlight
        glowColor="rgba(168, 85, 247, 0.15)"
        glowRadius={400}
        className="relative overflow-hidden group min-h-[220px] flex flex-col justify-end border-indigo-500/20 w-full min-w-0"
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

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground flex flex-wrap items-center gap-2">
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
            &quot;Your learning velocity is in the top 5% this week. Master the advanced React patterns today to keep your streak burning bright.&quot;
          </p>

          {/* Counters & Stats row */}
          <div className="mt-5 flex flex-wrap gap-3">
            {/* Streak Counter */}
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3.5 py-2 rounded-xl text-xs font-semibold">
              <Flame size={14} className="text-orange-400 fill-orange-400/20 animate-pulse" />
              <span className="text-foreground/60 font-medium">Streak:</span>
              <span className="text-orange-400 flex items-center">
                <NumberTicker value={streak} className="font-bold font-mono" suffix=" Days" />
              </span>
            </div>

            {/* XP Points */}
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3.5 py-2 rounded-xl text-xs font-semibold">
              <Sparkles size={14} className="text-amber-400 fill-amber-400/20" />
              <span className="text-foreground/60 font-medium">XP Earned:</span>
              <span className="text-amber-400">
                <NumberTicker value={xp} className="font-bold font-mono" suffix=" XP" />
              </span>
            </div>
          </div>
        </div>
      </Spotlight>
    </motion.div>
  );
};
