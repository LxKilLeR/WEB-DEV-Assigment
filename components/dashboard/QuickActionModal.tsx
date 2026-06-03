"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { X, BookOpen, Clock, Award, Activity, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface QuickActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

type CourseOption = {
  id: string;
  title: string;
};

export const QuickActionModal = ({
  isOpen,
  onClose,
  onSuccess,
}: QuickActionModalProps) => {
  const router = useRouter();
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [activityType, setActivityType] = useState<"lesson" | "quiz" | "review" | "project">("lesson");
  const [minutes, setMinutes] = useState(30);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsSuccess(false);
      setErrorMsg("");
      // Fetch active courses for selection
      fetch("/api/courses")
        .then((res) => res.json())
        .then((resData) => {
          if (resData.data) {
            setCourses(resData.data);
            if (resData.data.length > 0) {
              setSelectedCourseId(resData.data[0].id);
            }
          }
        })
        .catch(() => {
          setErrorMsg("Failed to load courses Catalog.");
        });
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) {
      setErrorMsg("Please select a course.");
      return;
    }

    setIsLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course_id: selectedCourseId,
          activity_type: activityType,
          completed_minutes: minutes,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        setErrorMsg(data.error?.message || "Failed to log activity.");
      } else {
        setIsSuccess(true);
        router.refresh();
        if (onSuccess) onSuccess();
        setTimeout(() => {
          onClose();
        }, 1500);
      }
    } catch {
      setErrorMsg("A network error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: "spring", stiffness: 350, damping: 22 }}
            className="w-full max-w-md rounded-2xl border border-white/10 bg-zinc-950/80 backdrop-blur-2xl p-6 shadow-2xl relative overflow-hidden"
          >
            {/* Design glows */}
            <div className="absolute -top-10 -left-10 w-28 h-28 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between mb-6 relative z-10">
              <div className="flex items-center gap-2 text-indigo-400">
                <Activity size={18} className="animate-pulse" />
                <h3 className="text-base font-semibold text-foreground">Log Study Session</h3>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-foreground/50 hover:text-foreground hover:bg-white/10 transition-colors"
              >
                <X size={14} />
              </button>
            </div>

            {isSuccess ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8 space-y-3"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400 glow-green">
                  <Sparkles size={20} />
                </div>
                <h4 className="text-sm font-semibold text-foreground">Session Logged Successfully!</h4>
                <p className="text-xs text-foreground/50">Your stats and streak are updating in realtime...</p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
                {/* Course Selection */}
                <div>
                  <label className="block text-xs font-semibold text-foreground/60 mb-2 uppercase tracking-wider">
                    Select Course
                  </label>
                  <div className="relative">
                    <BookOpen className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/45" size={14} />
                    <select
                      value={selectedCourseId}
                      onChange={(e) => setSelectedCourseId(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-xs text-foreground focus:outline-none focus:border-indigo-500/50 transition-colors appearance-none cursor-pointer"
                    >
                      {courses.length === 0 ? (
                        <option value="">Loading courses...</option>
                      ) : (
                        courses.map((c) => (
                          <option key={c.id} value={c.id} className="bg-zinc-950 text-foreground">
                            {c.title}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                </div>

                {/* Activity Type Selection */}
                <div>
                  <label className="block text-xs font-semibold text-foreground/60 mb-2 uppercase tracking-wider">
                    Activity Type
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {(["lesson", "quiz", "review", "project"] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setActivityType(type)}
                        className={`py-2 px-1 text-xs rounded-xl border font-medium capitalize transition-all ${
                          activityType === type
                            ? "bg-indigo-500/10 border-indigo-500/35 text-indigo-400"
                            : "bg-white/[0.02] border-white/5 text-foreground/50 hover:text-foreground hover:bg-white/5"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Duration minutes */}
                <div>
                  <div className="flex justify-between items-baseline mb-2">
                    <label className="block text-xs font-semibold text-foreground/60 uppercase tracking-wider">
                      Study Duration
                    </label>
                    <span className="text-xs font-mono text-indigo-400 font-semibold flex items-center gap-1">
                      <Clock size={12} /> {minutes} mins
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={180}
                    step={5}
                    value={minutes}
                    onChange={(e) => setMinutes(parseInt(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
                  />
                  <div className="flex justify-between text-[10px] text-foreground/30 font-mono mt-1 select-none">
                    <span>5m</span>
                    <span>1h</span>
                    <span>2h</span>
                    <span>3h</span>
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 p-2.5 rounded-xl text-center">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isLoading || courses.length === 0}
                  className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-medium py-3 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed glow-accent shadow-lg shadow-indigo-500/25 mt-6"
                >
                  <Award size={14} />
                  {isLoading ? "Saving Entry..." : "Log Session"}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
