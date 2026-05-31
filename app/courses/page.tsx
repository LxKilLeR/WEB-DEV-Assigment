"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Spotlight } from "@/components/ui/Spotlight";
import { fadeUp } from "@/lib/motion/fadeUpVariants";
import { 
  Code2, 
  PenTool, 
  Layout, 
  Terminal, 
  Database, 
  BookOpen, 
  Search, 
  Clock, 
  CheckCircle,
  Plus,
  Sparkles,
  Cpu,
  Layers,
  TrendingUp,
  Bot,
  ArrowRight,
  BookMarked
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LinkPreview } from "@/components/ui/link-preview";
import { CanvasParticles } from "@/components/ui/CanvasParticles";
import { cn } from "@/lib/utils";
import { LiquidGlassButton } from "@/components/ui/LiquidButtons";

type Course = {
  id: string;
  title: string;
  description: string;
  category: string;
  progress: number;
  icon_name: string;
  estimated_hours: number;
  url: string;
};

const AI_SUGGESTIONS = [
  "Advanced React compound components patterns",
  "Next.js 16 App Router streaming architecture",
  "TypeScript generics mappings and conditional types",
];

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const fetchCourses = () => {
    fetch("/api/courses")
      .then((res) => res.json())
      .then((resData) => {
        if (resData.data) {
          setCourses(resData.data);
        }
      })
      .catch((err) => console.error("Error fetching courses catalog:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCourses();

    // Hotkey: press '/' to focus search bar
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== searchInputRef.current) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, []);

  const getIcon = (name: string) => {
    switch (name) {
      case "Code2": return <Code2 size={18} className="text-blue-400" />;
      case "PenTool": return <PenTool size={18} className="text-pink-400" />;
      case "Layout": return <Layout size={18} className="text-emerald-400" />;
      case "Terminal": return <Terminal size={18} className="text-amber-400" />;
      case "Database": return <Database size={18} className="text-green-400" />;
      default: return <BookOpen size={18} className="text-indigo-400" />;
    }
  };

  const getGlowColor = (name: string) => {
    switch (name) {
      case "Code2": return "rgba(59, 130, 246, 0.15)";
      case "PenTool": return "rgba(236, 72, 153, 0.15)";
      case "Layout": return "rgba(16, 185, 129, 0.15)";
      case "Terminal": return "rgba(245, 158, 11, 0.15)";
      case "Database": return "rgba(34, 197, 94, 0.15)";
      default: return "rgba(99, 102, 241, 0.15)";
    }
  };

  // Upgraded categories to include AI & DevOps tabs
  const categories = ["all", "frontend", "design", "backend", "fullstack", "AI", "DevOps"];

  const filteredCourses = courses.filter((c) => {
    const matchesSearch = 
      c.title.toLowerCase().includes(query.toLowerCase()) || 
      c.description.toLowerCase().includes(query.toLowerCase()) ||
      c.category.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = categoryFilter === "all" || c.category.toLowerCase() === categoryFilter.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const getRecommendationBadge = (title: string) => {
    const lower = title.toLowerCase();
    if (lower.includes("react")) {
      return { text: "AI Match 98%", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" };
    }
    if (lower.includes("next")) {
      return { text: "Critical Path", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" };
    }
    if (lower.includes("typescript")) {
      return { text: "Streak Booster", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" };
    }
    return { text: "Highly Suggested", color: "text-purple-400 bg-purple-500/10 border-purple-500/20" };
  };

  const triggerAICopilot = (promptText: string) => {
    const event = new CustomEvent("trigger-ai-assistant");
    window.dispatchEvent(event);
    
    // Fill chat input values or log info inside AIAssistant
    setTimeout(() => {
      const chatInput = document.querySelector("textarea");
      if (chatInput) {
        chatInput.value = promptText;
        chatInput.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }, 400);
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto w-full min-h-screen relative overflow-hidden select-none">
      {/* Background visual glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Galaxy canvas particles overlay */}
      <CanvasParticles quantity={30} staticity={80} ease={50} />

      <div className="relative z-10">
        <SectionHeading
          title="Courses Catalog"
          description="Access futuristic learning pathways, track velocity progress, and learn using AI mentorship."
        />

        {/* Global Catalog Overview Summary Banner */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="mb-8 p-[1px] rounded-2xl bg-gradient-to-tr from-indigo-500/20 via-purple-500/10 to-cyan-500/20 border-gradient-glow relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-holo opacity-5 pointer-events-none animate-pulse" />
          <div className="rounded-[15px] bg-zinc-950/80 p-5 backdrop-blur-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
                <Sparkles size={20} className="animate-pulse" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  LearnOS Recommendation Engine
                  <span className="text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-mono font-semibold">Active</span>
                </h4>
                <p className="text-[11px] leading-relaxed text-foreground/60 mt-1 max-w-xl">
                  Based on your Peak Focus time, studying <span className="text-indigo-400 font-bold">TypeScript Mastery</span> today yields maximum XP bonuses and maintains your streak efficiency.
                </p>
              </div>
            </div>
            <LiquidGlassButton
              onClick={() => triggerAICopilot("Can you generate a custom learning plan based on my stats?")}
              className="text-[10px] uppercase tracking-wider text-indigo-400 hover:text-indigo-300 border-indigo-500/20"
            >
              Consult Copilot <ArrowRight size={10} />
            </LiquidGlassButton>
          </div>
        </motion.div>

        {/* Search and Filters wrapper */}
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between mb-8 select-none relative z-20">
          
          {/* Enhanced Search Input */}
          <div className="relative w-full lg:w-80">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/45" size={14} />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                placeholder="Search courses, tech, or ask AI..."
                className="w-full bg-white/5 border border-white/10 focus:border-indigo-500/50 rounded-xl pl-10 pr-12 py-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all placeholder:text-foreground/35"
              />
              <kbd className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[9px] bg-white/5 border border-white/10 px-1.5 py-0.5 rounded text-foreground/40 font-mono select-none">
                /
              </kbd>
            </div>

            {/* AI suggestions dropdown */}
            <AnimatePresence>
              {isSearchFocused && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 350, damping: 24 }}
                  className="absolute left-0 right-0 mt-2 p-2 rounded-2xl border border-white/10 bg-zinc-950/80 backdrop-blur-2xl shadow-2xl z-40 space-y-1 overflow-hidden"
                >
                  <p className="text-[9px] font-bold text-foreground/35 uppercase tracking-wider mb-2 mt-1 px-2.5 flex items-center gap-1.5">
                    <Bot size={12} className="text-indigo-400" />
                    AI Search Recommendations
                  </p>
                  {AI_SUGGESTIONS.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => setQuery(s)}
                      className="w-full text-left px-3 py-2 text-xs rounded-xl bg-transparent hover:bg-white/5 text-foreground/60 hover:text-indigo-400 transition-colors flex items-center justify-between group"
                    >
                      <span className="truncate">{s}</span>
                      <ArrowRight size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Upgraded Category Tabs with layoutId active highlight */}
          <div className="flex gap-1.5 overflow-x-auto w-full lg:w-auto p-1 bg-white/5 border border-white/5 rounded-xl scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer relative flex-shrink-0 ${
                  categoryFilter.toLowerCase() === cat.toLowerCase() 
                    ? "text-indigo-400 font-bold" 
                    : "text-foreground/50 hover:text-foreground"
                }`}
              >
                {cat}
                {categoryFilter.toLowerCase() === cat.toLowerCase() && (
                  <motion.div
                    layoutId="activeCategoryTab"
                    className="absolute inset-0 bg-zinc-950 border border-white/5 rounded-lg -z-10 shadow-sm"
                    transition={{ type: "spring", stiffness: 350, damping: 22 }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content Section */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-44 rounded-2xl border border-white/5 bg-zinc-950/40 backdrop-blur-md animate-pulse p-6">
                <div className="h-8 w-8 bg-white/10 rounded-lg mb-4" />
                <div className="h-4 bg-white/10 rounded-full w-2/3 mb-2" />
                <div className="h-2.5 bg-white/[0.05] rounded-full w-full mb-2" />
                <div className="h-2.5 bg-white/[0.05] rounded-full w-5/6" />
              </div>
            ))}
          </div>
        ) : filteredCourses.length === 0 ? (
          /* Beautiful empty state banner connecting directly to AI copilot prompts */
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-white/5 bg-zinc-950/40 backdrop-blur-xl max-w-xl mx-auto"
          >
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center text-indigo-400 mb-4 animate-float">
              <Cpu size={24} />
            </div>
            <h3 className="text-sm font-bold text-foreground mb-1 capitalize">No active {categoryFilter} modules found</h3>
            <p className="text-[11px] text-foreground/50 leading-relaxed mb-6 max-w-sm">
              We don't have enrolled courses for this filter yet. Ask the AI assistant to outline a personalized curriculum path instantly.
            </p>
            <LiquidGlassButton
              onClick={() => triggerAICopilot(`Outline a structured custom syllabus for studying ${categoryFilter} concepts from beginner to advanced level.`)}
              className="text-[10px] text-white hover:text-indigo-300 shadow-lg shadow-indigo-500/25"
            >
              <Bot size={12} />
              Generate custom {categoryFilter} pathway
            </LiquidGlassButton>
          </motion.div>
        ) : (
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.05 }
              }
            }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filteredCourses.map((c, idx) => {
                const recommendation = getRecommendationBadge(c.title);
                const remainingHours = Math.round(c.estimated_hours * (1 - c.progress / 100));
                
                const completionTrend = 
                  c.progress === 100 
                    ? "Completed" 
                    : c.progress > 50 
                    ? "Finishing this week" 
                    : c.progress > 0 
                    ? "Accelerated pace" 
                    : "Ready to start";

                return (
                  <motion.div
                    layout
                    key={c.id}
                    variants={fadeUp}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <LinkPreview url={c.url} className="block w-full h-full">
                      <Spotlight
                        glowColor={getGlowColor(c.icon_name)}
                        className="h-full flex flex-col justify-between hover:scale-[1.01] hover:-translate-y-1 transition-all duration-300 border-white/5 cursor-pointer relative p-6 bg-zinc-950/40 backdrop-blur-xl border-gradient-glow group shadow-md hover:shadow-2xl"
                      >
                        <div>
                          {/* Upper Badge Row */}
                          <div className="flex justify-between items-center mb-4">
                            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:border-white/20 hover:scale-105 transition-all">
                              {getIcon(c.icon_name)}
                            </div>

                            <div className="flex gap-2">
                              {/* AI Recommendation Badge */}
                              <span className={cn(
                                "text-[8px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border select-none",
                                recommendation.color
                              )}>
                                {recommendation.text}
                              </span>
                              
                              <span className="text-[9px] font-bold text-foreground/45 uppercase bg-white/5 border border-white/5 px-2 py-0.5 rounded-full select-none">
                                {c.category}
                              </span>
                            </div>
                          </div>

                          <h3 className="text-sm font-bold text-foreground mb-1 group-hover:text-indigo-400 transition-colors leading-snug">
                            {c.title}
                          </h3>
                          
                          <p className="text-[10px] text-foreground/50 leading-relaxed mb-6 line-clamp-2">
                            {c.description}
                          </p>
                        </div>

                        {/* Stats and progression values */}
                        <div className="space-y-3.5">
                          {/* Focus metadata stats */}
                          <div className="flex justify-between items-center text-[10px] text-foreground/50 select-none">
                            <span className="flex items-center gap-1 font-semibold">
                              <Clock size={11} className="text-indigo-400" /> {remainingHours}h remaining
                            </span>
                            <span className="font-mono text-foreground/35 font-semibold bg-white/5 border border-white/5 px-2 py-0.5 rounded">
                              {completionTrend}
                            </span>
                          </div>

                          {/* Slider Progress */}
                          <div>
                            <div className="flex justify-between items-baseline mb-1">
                              <span className="text-[9px] font-semibold text-foreground/40 uppercase tracking-wide">Completion Velocity</span>
                              <span className="text-xs font-bold font-mono text-indigo-400">
                                {c.progress}%
                              </span>
                            </div>
                            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${c.progress}%` }}
                                transition={{ 
                                  type: "spring", 
                                  stiffness: 100, 
                                  damping: 20,
                                  delay: 0.05 * idx 
                                }}
                                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 rounded-full glow-accent"
                              />
                            </div>
                          </div>

                          {/* Velocity Insight indicator */}
                          {c.progress > 0 && c.progress < 100 && (
                            <div className="text-[9px] text-emerald-400 flex items-center gap-1 font-mono font-semibold pt-1 border-t border-white/5">
                              <TrendingUp size={10} /> Studying pace accelerates by 15% this week
                            </div>
                          )}
                        </div>
                      </Spotlight>
                    </LinkPreview>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
