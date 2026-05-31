"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Spotlight } from "@/components/ui/Spotlight";
import { fadeUp } from "@/lib/motion/fadeUpVariants";
import { useEffect, useState, useRef } from "react";
import { Calendar, Info } from "lucide-react";

type ActivityLog = {
  id: string;
  completed_minutes: number;
  activity_type: string;
  created_at: string;
};

type TooltipData = {
  date: string;
  minutes: number;
  type?: string;
  x: number;
  y: number;
} | null;

export const ActivityTile = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredCell, setHoveredCell] = useState<TooltipData>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchLogs = () => {
    fetch("/api/activity?limit=150")
      .then((res) => res.json())
      .then((resData) => {
        if (resData.data) {
          setLogs(resData.data);
        }
      })
      .catch((err) => console.error("Error loading activity logs:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLogs();
    window.addEventListener("activity-logged", fetchLogs);
    return () => window.removeEventListener("activity-logged", fetchLogs);
  }, []);

  // Map of date string YYYY-MM-DD -> total minutes and type summaries
  const activityMap: Record<string, { minutes: number; types: Set<string> }> = {};
  
  logs.forEach((log) => {
    const dateStr = new Date(log.created_at).toISOString().split("T")[0];
    if (!activityMap[dateStr]) {
      activityMap[dateStr] = { minutes: 0, types: new Set() };
    }
    activityMap[dateStr].minutes += log.completed_minutes;
    activityMap[dateStr].types.add(log.activity_type);
  });

  const getIntensity = (mins: number) => {
    if (mins === 0) return 0;
    if (mins <= 15) return 1;
    if (mins <= 45) return 2;
    return 3;
  };

  // Render last 14 weeks (98 days)
  const today = new Date();
  const todayDay = today.getDay(); // 0 is Sunday, 6 is Saturday

  const handleCellMouseEnter = (
    colIndex: number,
    rowIndex: number,
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    const daysAgo = (13 - colIndex) * 7 + (todayDay - rowIndex);
    if (daysAgo < 0) return; // Future day

    const cellDate = new Date();
    cellDate.setDate(cellDate.getDate() - daysAgo);
    const dateStr = cellDate.toISOString().split("T")[0];
    const dayData = activityMap[dateStr] || { minutes: 0, types: new Set() };

    const rect = event.currentTarget.getBoundingClientRect();
    const parentRect = containerRef.current?.getBoundingClientRect();

    if (parentRect) {
      setHoveredCell({
        date: cellDate.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        minutes: dayData.minutes,
        type: dayData.types.size > 0 ? Array.from(dayData.types).join(", ") : undefined,
        x: rect.left - parentRect.left + rect.width / 2,
        y: rect.top - parentRect.top - 8,
      });
    }
  };

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="col-span-full md:col-span-2"
    >
      <Spotlight
        glowColor="rgba(99, 102, 241, 0.12)"
        glowRadius={300}
        className="h-full border-white/5 bg-zinc-950/40 relative"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-foreground/85">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Calendar size={14} />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider">Learning Activity</h3>
          </div>
          <span className="text-[10px] font-semibold text-indigo-400 bg-indigo-500/5 px-2.5 py-1 rounded-full border border-indigo-500/10">
            Last 14 Weeks
          </span>
        </div>

        <div className="relative" ref={containerRef}>
          {/* Heatmap Grid Wrapper */}
          <div className="flex gap-1.5 overflow-x-auto pb-4 scrollbar-none justify-between">
            {Array.from({ length: 14 }).map((_, colIndex) => (
              <div key={colIndex} className="flex flex-col gap-1.5">
                {Array.from({ length: 7 }).map((_, rowIndex) => {
                  const daysAgo = (13 - colIndex) * 7 + (todayDay - rowIndex);
                  const isFuture = daysAgo < 0;

                  const cellDate = new Date();
                  cellDate.setDate(cellDate.getDate() - daysAgo);
                  const dateStr = cellDate.toISOString().split("T")[0];
                  const minutes = !isFuture && activityMap[dateStr] ? activityMap[dateStr].minutes : 0;
                  const intensity = getIntensity(minutes);

                  return (
                    <div
                      key={rowIndex}
                      onMouseEnter={(e) => handleCellMouseEnter(colIndex, rowIndex, e)}
                      onMouseLeave={() => setHoveredCell(null)}
                      className={`w-3.5 h-3.5 rounded-[3px] transition-all duration-300 hover:scale-125 hover:z-10 cursor-pointer ${
                        isFuture
                          ? "bg-transparent pointer-events-none"
                          : intensity === 0
                          ? "bg-white/[0.04] hover:bg-white/[0.08]"
                          : intensity === 1
                          ? "bg-indigo-500/30 hover:bg-indigo-500/40 glow-accent"
                          : intensity === 2
                          ? "bg-indigo-500/60 hover:bg-indigo-500/70 glow-accent"
                          : "bg-indigo-500 hover:bg-indigo-400 glow-accent animate-cell-glow"
                      }`}
                      style={
                        intensity > 0
                          ? {
                              "--cell-glow-color":
                                intensity === 1
                                  ? "rgba(99, 102, 241, 0.2)"
                                  : intensity === 2
                                  ? "rgba(99, 102, 241, 0.4)"
                                  : "rgba(99, 102, 241, 0.7)",
                            } as React.CSSProperties
                          : undefined
                      }
                    />
                  );
                })}
              </div>
            ))}
          </div>

          {/* Interactive Tooltip popup */}
          <AnimatePresence>
            {hoveredCell && (
              <motion.div
                initial={{ opacity: 0, y: -5, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -5, scale: 0.95 }}
                className="absolute z-30 p-2.5 rounded-xl border border-white/10 bg-zinc-950/90 backdrop-blur-md shadow-xl text-[10px] w-48 pointer-events-none"
                style={{
                  left: hoveredCell.x,
                  top: hoveredCell.y,
                  transform: "translate(-50%, -100%)",
                }}
              >
                <p className="font-bold text-foreground mb-0.5">{hoveredCell.date}</p>
                <div className="flex justify-between items-baseline text-foreground/60">
                  <span>Completed:</span>
                  <span className="font-bold font-mono text-indigo-400">
                    {hoveredCell.minutes} mins
                  </span>
                </div>
                {hoveredCell.type && (
                  <p className="text-[9px] text-foreground/45 mt-1 border-t border-white/5 pt-1 truncate capitalize">
                    Focus: <span className="font-semibold text-foreground/60">{hoveredCell.type}</span>
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Heatmap Legend */}
        <div className="flex justify-between items-center text-[9px] text-foreground/35 mt-2 font-semibold">
          <span className="flex items-center gap-1"><Info size={10} /> Hover cells to view daily stats</span>
          <div className="flex items-center gap-1 font-mono">
            <span>Less</span>
            <span className="w-2.5 h-2.5 rounded-[2px] bg-white/[0.04]" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-indigo-500/30" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-indigo-500/60" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-indigo-500" />
            <span>More</span>
          </div>
        </div>
      </Spotlight>
    </motion.div>
  );
};
