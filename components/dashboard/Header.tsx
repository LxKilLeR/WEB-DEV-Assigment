"use client";

import { Search, Command, Sparkles } from "lucide-react";
import { NotificationsDropdown } from "./NotificationsDropdown";
import { LiquidGlassButton } from "@/components/ui/LiquidButtons";

interface HeaderProps {
  onSearchClick: () => void;
  onLogSessionClick: () => void;
}

export const Header = ({ onSearchClick, onLogSessionClick }: HeaderProps) => {
  return (
    <header className="sticky top-0 z-20 border-b border-white/5 bg-zinc-950/20 backdrop-blur-xl px-4 sm:px-6 md:px-10 py-4 flex items-center justify-between gap-4">
      {/* Search Input Button */}
      <button
        onClick={onSearchClick}
        className="flex items-center gap-2.5 px-3 py-2 flex-1 sm:flex-initial sm:w-52 md:w-80 rounded-xl bg-white/5 border border-white/10 text-foreground/40 hover:text-foreground/70 hover:bg-white/10 hover:border-white/15 transition-all text-xs text-left cursor-pointer group"
      >
        <Search size={14} className="group-hover:scale-105 transition-transform" />
        <span className="flex-1">Search or ask AI...</span>
        <kbd className="hidden sm:flex items-center gap-0.5 text-[9px] bg-white/5 border border-white/10 px-1.5 py-0.5 rounded text-foreground/45 font-mono select-none">
          <Command size={8} />K
        </kbd>
      </button>

      {/* Right Side Widgets */}
      <div className="flex items-center gap-3">
        {/* Quick Study Log Trigger */}
        <LiquidGlassButton
          onClick={onLogSessionClick}
          className="hidden sm:flex items-center gap-1.5"
        >
          <Sparkles size={12} className="animate-pulse text-indigo-300" />
          Log Study
        </LiquidGlassButton>

        {/* Notifications Bell */}
        <NotificationsDropdown />
      </div>
    </header>
  );
};
