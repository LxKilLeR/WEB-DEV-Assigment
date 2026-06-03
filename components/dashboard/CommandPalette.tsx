"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, Compass, Zap, HelpCircle, Laptop, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface CommandPaletteProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onOpenQuickAction: () => void;
}

export const CommandPalette = ({
  isOpen,
  setIsOpen,
  onOpenQuickAction,
}: CommandPaletteProps) => {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const commandItems = [
    {
      id: "nav-dash",
      title: "Go to Dashboard",
      subtitle: "Navigate to your home learning hub",
      category: "Navigation",
      icon: <Compass size={16} className="text-indigo-400" />,
      action: () => {
        router.push("/");
        setIsOpen(false);
      },
    },
    {
      id: "nav-courses",
      title: "View Active Courses",
      subtitle: "See all enrolled and catalog classes",
      category: "Navigation",
      icon: <Compass size={16} className="text-cyan-400" />,
      action: () => {
        router.push("/courses");
        setIsOpen(false);
      },
    },
    {
      id: "nav-analytics",
      title: "Open Analytics Tracker",
      subtitle: "Inspect study stats and trend charts",
      category: "Navigation",
      icon: <Compass size={16} className="text-purple-400" />,
      action: () => {
        router.push("/analytics");
        setIsOpen(false);
      },
    },
    {
      id: "nav-settings",
      title: "Manage Settings",
      subtitle: "Adjust profile parameters",
      category: "Navigation",
      icon: <Compass size={16} className="text-amber-400" />,
      action: () => {
        router.push("/settings");
        setIsOpen(false);
      },
    },
    {
      id: "act-log",
      title: "Log a Study Session",
      subtitle: "Record minutes spent studying",
      category: "Quick Actions",
      icon: <Zap size={16} className="text-green-400" />,
      action: () => {
        setIsOpen(false);
        setTimeout(() => onOpenQuickAction(), 100);
      },
    },
    {
      id: "help-ai",
      title: "Ask AI Assistant",
      subtitle: "Get help with study tips and course details",
      category: "AI",
      icon: <HelpCircle size={16} className="text-pink-400" />,
      action: () => {
        setIsOpen(false);
        // Dispatch custom event to trigger AI assistant popup
        const event = new CustomEvent("trigger-ai-assistant");
        window.dispatchEvent(event);
      },
    },
  ];

  // Filter commands by query
  const filteredItems = commandItems.filter(
    (item) =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  );

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsOpen(!isOpen);
      } else if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, setIsOpen]);

  // Handle focus when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedIndex(0);
      setQuery("");
    }
  }, [isOpen]);

  // Handle Arrow Keys & Enter inside list
  const handleListKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(filteredItems.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % Math.max(filteredItems.length, 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        filteredItems[selectedIndex].action();
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4">
          {/* Backdrop blur overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 350, damping: 24 }}
            className="w-full max-w-lg rounded-2xl border border-white/10 bg-zinc-950/80 backdrop-blur-2xl shadow-2xl relative overflow-hidden flex flex-col max-h-[420px]"
            onKeyDown={handleListKeyDown}
            ref={containerRef}
          >
            {/* Ambient gradients */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Input box */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/5 relative z-10">
              <Search className="text-foreground/40 flex-shrink-0" size={18} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                placeholder="Search commands, navigate pages, launch actions..."
                className="w-full bg-transparent text-sm text-foreground focus:outline-none placeholder:text-foreground/35"
              />
              <kbd className="text-[10px] bg-white/5 border border-white/10 px-2 py-0.5 rounded text-foreground/40 font-mono select-none">
                ESC
              </kbd>
            </div>

            {/* Scrollable list */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1 relative z-10">
              {filteredItems.length === 0 ? (
                <div className="text-center py-8 text-foreground/40 flex flex-col items-center justify-center gap-2">
                  <Laptop size={24} className="text-foreground/20" />
                  <p className="text-xs">No commands match your query</p>
                </div>
              ) : (
                filteredItems.map((item, idx) => {
                  const isSelected = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      onClick={() => item.action()}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`w-full flex items-center justify-between text-left p-3 rounded-xl transition-all duration-200 group border ${
                        isSelected
                          ? "bg-white/5 border-white/10 shadow-[0_0_15px_rgba(255,255,255,0.02)]"
                          : "bg-transparent border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-colors ${
                          isSelected ? "bg-white/5 border-white/15" : "bg-white/[0.02] border-white/5"
                        }`}>
                          {item.icon}
                        </div>
                        <div className="truncate">
                          <p className={`text-xs font-semibold ${isSelected ? "text-foreground" : "text-foreground/80"}`}>
                            {item.title}
                          </p>
                          <p className="text-[10px] text-foreground/45 mt-0.5 font-normal truncate">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-[9px] text-foreground/30 font-mono tracking-wider bg-white/5 border border-white/10 px-1.5 py-0.5 rounded capitalize">
                          {item.category}
                        </span>
                        {isSelected && (
                          <ArrowRight
                            size={12}
                            className="text-indigo-400 group-hover:translate-x-0.5 transition-transform"
                          />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Bottom guide footer */}
            <div className="px-4 py-2 bg-white/[0.02] border-t border-white/5 text-[10px] text-foreground/30 flex justify-between items-center relative z-10 font-mono select-none">
              <span>↑↓ to navigate</span>
              <span>⏎ to select</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
