"use client";

import { motion } from "framer-motion";
import { Spotlight } from "@/components/ui/Spotlight";
import { fadeUp } from "@/lib/motion/fadeUpVariants";
import { Code2, PenTool, Layout, Terminal, Database, Clock, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { LinkPreview } from "@/components/ui/link-preview";

type Course = {
  id: string;
  title: string;
  description: string;
  category: string;
  progress: number;
  icon_name: string;
  estimated_hours: number;
  url: string;
  created_at: string;
};

export const CourseTiles = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  const fetchCourses = () => {
    fetch("/api/courses")
      .then((res) => res.json())
      .then((resData) => {
        if (resData.data) {
          setCourses(resData.data);
        }
      })
      .catch((err) => console.error("Error loading courses:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setIsMounted(true);
    fetchCourses();
    window.addEventListener("activity-logged", fetchCourses);
    return () => window.removeEventListener("activity-logged", fetchCourses);
  }, []);

  const getIcon = (name: string) => {
    switch (name) {
      case "Code2":
        return <Code2 size={16} className="text-blue-400" />;
      case "PenTool":
        return <PenTool size={16} className="text-pink-400" />;
      case "Layout":
        return <Layout size={16} className="text-emerald-400" />;
      case "Terminal":
        return <Terminal size={16} className="text-amber-400" />;
      case "Database":
        return <Database size={16} className="text-green-400" />;
      default:
        return <Code2 size={16} className="text-indigo-400" />;
    }
  };

  const getGlowColor = (name: string) => {
    switch (name) {
      case "Code2":
        return "rgba(59, 130, 246, 0.15)";
      case "PenTool":
        return "rgba(236, 72, 153, 0.15)";
      case "Layout":
        return "rgba(16, 185, 129, 0.15)";
      case "Terminal":
        return "rgba(245, 158, 11, 0.15)";
      case "Database":
        return "rgba(34, 197, 94, 0.15)";
      default:
        return "rgba(99, 102, 241, 0.15)";
    }
  };

  if (loading) {
    return null; // Let the Suspense boundary in page.tsx handle skeleton fallbacks
  }

  return (
    <>
      {courses.map((course, idx) => {
        const remainingHours = Math.round(
          course.estimated_hours * (1 - course.progress / 100)
        );
        const completionPrediction =
          course.progress === 100
            ? "Completed"
            : course.progress === 0
            ? "Not started"
            : `Est. ${Math.max(1, Math.round((100 - course.progress) / 8))} days remaining`;

        const isTrendPositive = course.progress > 0 && course.progress < 100;

        return (
          <motion.div
            key={course.id}
            variants={fadeUp}
            className="col-span-full md:col-span-1"
          >
            <LinkPreview url={course.url} className="block w-full h-full">
              <Spotlight
                glowColor={getGlowColor(course.icon_name)}
                glowRadius={300}
                className="flex flex-col h-full hover:-translate-y-1 transition-all duration-300 hover:shadow-xl hover:scale-[1.02] border-white/5 bg-zinc-950/40 relative group cursor-pointer"
              >
                {/* Header row */}
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-white/15 transition-all">
                    {getIcon(course.icon_name)}
                  </div>
                  <span className="text-[10px] font-semibold text-foreground/45 uppercase tracking-wider bg-white/5 px-2.5 py-0.5 rounded-full border border-white/5">
                    {course.category}
                  </span>
                </div>

                {/* Course Metadata */}
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-foreground group-hover:text-indigo-400 transition-colors duration-300 mb-1 truncate">
                    {course.title}
                  </h3>
                  <p className="text-[10px] text-foreground/50 line-clamp-2 leading-relaxed mb-4">
                    {course.description || "Learn advanced principles and construct projects."}
                  </p>
                </div>

                {/* Footer and prediction row */}
                <div className="mt-auto space-y-3">
                  <div className="flex justify-between items-center text-[10px] text-foreground/45">
                    <span className="flex items-center gap-1 font-semibold">
                      <Clock size={11} /> {remainingHours}h remaining
                    </span>
                    <span className="font-mono text-foreground/35">{completionPrediction}</span>
                  </div>

                  {/* Progress Slider */}
                  <div>
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="text-[10px] text-foreground/40 font-medium">Completion Rate</span>
                      <span className="text-xs font-bold font-mono text-indigo-400">
                        {course.progress}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                      {isMounted && (
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${course.progress}%` }}
                          transition={{
                            type: "spring",
                            stiffness: 100,
                            damping: 20,
                            delay: 0.08 * idx,
                          }}
                          className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full glow-accent"
                        />
                      )}
                    </div>
                  </div>

                  {/* Trend Indicator */}
                  {isTrendPositive && (
                    <div className="text-[9px] text-emerald-400 flex items-center gap-1 font-mono pt-1">
                      <TrendingUp size={10} /> +12% velocity increase this week
                    </div>
                  )}
                </div>
              </Spotlight>
            </LinkPreview>
          </motion.div>
        );
      })}
    </>
  );
};
