"use client";

import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion/fadeUpVariants";
import { BrainCircuit, Sparkles, Clock, Compass } from "lucide-react";
import { useState, useEffect } from "react";

export const AIInsightsPanel = () => {
  const [activeTab, setActiveTab] = useState<"insights" | "schedule">("insights");

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="col-span-full md:col-span-2"
    >
      <div className="relative group rounded-2xl p-[1px] overflow-hidden bg-gradient-to-tr from-indigo-500/30 via-purple-500/20 to-cyan-500/30">
        {/* Animated neon backdrop */}
        <div className="absolute inset-0 bg-holo opacity-20 group-hover:opacity-40 transition-opacity duration-700 pointer-events-none" />

        <div className="rounded-[15px] bg-zinc-950/90 backdrop-blur-2xl p-6 relative z-10 flex flex-col h-full min-h-[220px]">
          {/* Header Row */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2 text-indigo-400">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                <BrainCircuit size={16} className="animate-pulse" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-wider">AI Copilot</h3>
            </div>

            {/* Glowing Active Badge */}
            <span className="flex items-center gap-1.5 text-[9px] font-bold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full glow-accent animate-pulse">
              <Sparkles size={10} className="animate-spin" style={{ animationDuration: "3s" }} />
              Live Sync
            </span>
          </div>

          {/* Mini tabs */}
          <div className="flex rounded-lg bg-white/5 p-0.5 mb-4 max-w-[200px] text-[10px] font-semibold uppercase tracking-wider relative select-none">
            <button
              onClick={() => setActiveTab("insights")}
              className={`flex-1 py-1 text-center rounded-md transition-all cursor-pointer relative z-10 ${
                activeTab === "insights" ? "text-indigo-400" : "text-foreground/45 hover:text-foreground"
              }`}
            >
              Insights
              {activeTab === "insights" && (
                <motion.div
                  layoutId="aiTabIndicator"
                  className="absolute inset-0 bg-zinc-950/80 border border-white/5 rounded-md -z-10 shadow-sm"
                  transition={{ type: "spring", stiffness: 350, damping: 22 }}
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab("schedule")}
              className={`flex-1 py-1 text-center rounded-md transition-all cursor-pointer relative z-10 ${
                activeTab === "schedule" ? "text-indigo-400" : "text-foreground/45 hover:text-foreground"
              }`}
            >
              Time Plan
              {activeTab === "schedule" && (
                <motion.div
                  layoutId="aiTabIndicator"
                  className="absolute inset-0 bg-zinc-950/80 border border-white/5 rounded-md -z-10 shadow-sm"
                  transition={{ type: "spring", stiffness: 350, damping: 22 }}
                />
              )}
            </button>
          </div>

          {/* Insights Text Body */}
          <div className="flex-1 space-y-3">
            {activeTab === "insights" ? (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                <div className="bg-white/[0.02] border border-white/5 p-3 rounded-xl backdrop-blur-sm hover:bg-white/[0.04] transition-colors duration-300">
                  <p className="text-xs leading-relaxed text-foreground/80">
                    You have spent 3.5 hours on <span className="text-indigo-400 font-bold">React Hooks</span>. 
                    Consider studying the <a href="https://react.dev/reference/react" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline font-semibold">Rules of Hooks</a> next.
                  </p>
                </div>
                <div className="bg-white/[0.02] border border-white/5 p-3 rounded-xl backdrop-blur-sm hover:bg-white/[0.04] transition-colors duration-300">
                  <p className="text-xs leading-relaxed text-foreground/80">
                    Your coding accuracy in quizzes increases by <span className="text-emerald-400 font-bold">18%</span> after studying layout parameters first.
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                <div className="bg-white/[0.02] border border-white/5 p-3 rounded-xl backdrop-blur-sm hover:bg-white/[0.04] transition-colors duration-300 flex items-start gap-3">
                  <Clock size={16} className="text-cyan-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-foreground">Peak Focus Block</p>
                    <p className="text-[11px] leading-relaxed text-foreground/50 mt-0.5">
                      Your productivity peaks at <span className="text-cyan-400 font-semibold font-mono">10:00 AM</span>. 
                      Schedule Next.js Architecture reviews during this slot.
                    </p>
                  </div>
                </div>
                <div className="bg-white/[0.02] border border-white/5 p-3 rounded-xl backdrop-blur-sm hover:bg-white/[0.04] transition-colors duration-300 flex items-start gap-3">
                  <Compass size={16} className="text-indigo-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-foreground">Next Smart Step</p>
                    <p className="text-[11px] leading-relaxed text-foreground/50 mt-0.5">
                      Study for 15 mins to maintain your streak goal. 
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
