"use client";

import { useState, useRef, useEffect } from "react";
import { Bell, Sparkles, Flame, CheckCircle2, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export type NotificationItem = {
  id: string;
  title: string;
  description: string;
  type: "achievement" | "streak" | "info" | "system";
  time: string;
  read: boolean;
};

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n1",
    title: "12-Day Streak Active!",
    description: "Study for 15 more minutes today to keep your streak burning.",
    type: "streak",
    time: "2h ago",
    read: false,
  },
  {
    id: "n2",
    title: "Course Catalog Updated",
    description: "Next.js Architecture module is now available for registration.",
    type: "info",
    time: "5h ago",
    read: false,
  },
  {
    id: "n3",
    title: "Achievement: Hook Master",
    description: "You've unlocked the Hook Master badge by finishing React Hooks study.",
    type: "achievement",
    time: "1d ago",
    read: true,
  },
];

export const NotificationsDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const getIcon = (type: NotificationItem["type"]) => {
    switch (type) {
      case "streak":
        return <Flame className="text-orange-400" size={16} />;
      case "achievement":
        return <Sparkles className="text-amber-400" size={16} />;
      case "info":
        return <CheckCircle2 className="text-indigo-400" size={16} />;
      default:
        return <ShieldAlert className="text-cyan-400" size={16} />;
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-foreground/75 hover:text-foreground hover:bg-white/10 hover:border-white/15 transition-all duration-300 relative group"
        aria-label="Toggle notifications"
      >
        <Bell size={18} className="group-hover:rotate-12 transition-transform duration-300" />
        {unreadCount > 0 && (
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-500 glow-accent animate-pulse" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="absolute right-0 mt-2 w-[calc(100vw-32px)] sm:w-80 md:w-96 rounded-2xl border border-white/10 bg-zinc-950/80 backdrop-blur-2xl p-4 shadow-2xl z-50 overflow-hidden"
          >
            {/* Background lighting */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-3 relative z-10">
              <h4 className="text-sm font-semibold text-foreground">Notifications</h4>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  Mark all as read
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1 relative z-10">
              {notifications.length === 0 ? (
                <p className="text-xs text-foreground/40 text-center py-6">No notifications yet.</p>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-start gap-3 p-2.5 rounded-xl border transition-all duration-300 ${
                      item.read
                        ? "bg-transparent border-transparent text-foreground/60"
                        : "bg-white/[0.02] border-white/5 text-foreground hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
                      {getIcon(item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-0.5">
                        <p className={`text-xs truncate font-medium ${!item.read && "text-foreground"}`}>
                          {item.title}
                        </p>
                        <span className="text-[9px] text-foreground/30 font-mono">{item.time}</span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-foreground/50">{item.description}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
