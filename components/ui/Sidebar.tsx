"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  BookOpen, 
  LineChart, 
  Settings, 
  GraduationCap,
  User,
  Flame,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sparkles,
  Menu,
  X
} from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { signOut } from "@/app/actions/auth";
import gsap from "gsap";

export const Sidebar = () => {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const desktopAsideRef = useRef<HTMLElement>(null);
  const desktopPillRef = useRef<HTMLDivElement>(null);
  const prevDesktopActiveYRef = useRef<number | null>(null);
  const prevDesktopActiveHrefRef = useRef<string | null>(null);

  const mobileNavRef = useRef<HTMLElement>(null);
  const mobilePillRef = useRef<HTMLDivElement>(null);
  const prevMobileActiveXRef = useRef<number | null>(null);
  const prevMobileActiveHrefRef = useRef<string | null>(null);

  const isCollapsedRef = useRef(isCollapsed);

  // Sync the isCollapsed ref whenever state changes
  useEffect(() => {
    isCollapsedRef.current = isCollapsed;
  }, [isCollapsed]);

  const updatePills = useCallback((immediate = false) => {
    // Desktop Sidebar Active Pill Animation
    if (desktopAsideRef.current && desktopPillRef.current) {
      const activeEl = desktopAsideRef.current.querySelector(
        `[data-nav-item][data-active="true"]`
      ) as HTMLElement;

      if (activeEl) {
        const containerRect = desktopAsideRef.current.querySelector("nav")?.getBoundingClientRect();
        if (containerRect) {
          const activeRect = activeEl.getBoundingClientRect();

          const targetTop = activeRect.top - containerRect.top;
          const targetLeft = activeRect.left - containerRect.left;
          const targetWidth = activeRect.width;
          const targetHeight = activeRect.height;
          const targetBorderRadius = isCollapsedRef.current ? 16 : 24;

          if (immediate || prevDesktopActiveHrefRef.current === null) {
            gsap.set(desktopPillRef.current, {
              y: targetTop,
              x: targetLeft,
              width: targetWidth,
              height: targetHeight,
              borderRadius: targetBorderRadius,
              opacity: 1,
              scaleY: 1,
              scaleX: 1,
            });
          } else {
            gsap.to(desktopPillRef.current, {
              y: targetTop,
              x: targetLeft,
              width: targetWidth,
              height: targetHeight,
              borderRadius: targetBorderRadius,
              opacity: 1,
              scaleY: 1,
              scaleX: 1,
              duration: 0.4,
              ease: "power3.out",
              overwrite: "auto",
            });
          }
          prevDesktopActiveYRef.current = targetTop;
          prevDesktopActiveHrefRef.current = pathname;
        }
      } else {
        gsap.to(desktopPillRef.current, { opacity: 0, duration: 0.3 });
      }
    }

    // Mobile Bottom Dock Active Pill Animation
    if (mobileNavRef.current && mobilePillRef.current) {
      const activeEl = mobileNavRef.current.querySelector(
        `[data-nav-item][data-active="true"]`
      ) as HTMLElement;

      if (activeEl) {
        const containerRect = mobileNavRef.current.getBoundingClientRect();
        const activeRect = activeEl.getBoundingClientRect();

        const targetTop = activeRect.top - containerRect.top;
        const targetLeft = activeRect.left - containerRect.left;
        const targetWidth = activeRect.width;
        const targetHeight = activeRect.height;

        if (immediate || prevMobileActiveHrefRef.current === null) {
          gsap.set(mobilePillRef.current, {
            x: targetLeft,
            y: targetTop,
            width: targetWidth,
            height: targetHeight,
            opacity: 1,
            scaleX: 1,
            scaleY: 1,
          });
        } else {
          gsap.to(mobilePillRef.current, {
            x: targetLeft,
            y: targetTop,
            width: targetWidth,
            height: targetHeight,
            opacity: 1,
            scaleX: 1,
            scaleY: 1,
            duration: 0.4,
            ease: "power3.out",
            overwrite: "auto",
          });
        }
        prevMobileActiveXRef.current = targetLeft;
        prevMobileActiveHrefRef.current = pathname;
      } else {
        gsap.to(mobilePillRef.current, { opacity: 0, duration: 0.3 });
      }
    }
  }, [pathname]);

  useEffect(() => {
    // Initial sync
    setTimeout(() => updatePills(true), 50);

    const handleResize = () => {
      updatePills(true);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [updatePills]);

  useEffect(() => {
    // When pathname changes, animate the pill smoothly.
    // When isCollapsed changes, the sidebar width transitions over 300ms.
    // We run an animation frame loop to update the active pill's position and size in real-time,
    // ensuring the pill matches the transitioning size and position of the active item.
    const startTime = performance.now();
    let frameId: number;

    const tick = (now: number) => {
      // Use immediate = true during the transition to set the pill's style
      // exactly to the current bounding rect of the active element on every frame.
      updatePills(true);
      if (now - startTime < 350) {
        frameId = requestAnimationFrame(tick);
      } else {
        // Final sync
        updatePills(false);
      }
    };

    if (prevDesktopActiveHrefRef.current !== pathname) {
      // Pathname changed, run a normal GSAP transition
      updatePills(false);
      prevDesktopActiveHrefRef.current = pathname;
    } else {
      // Collapse state changed, run the frame loop to track layout changes
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      if (frameId) {
        cancelAnimationFrame(frameId);
      }
    };
  }, [pathname, isCollapsed, updatePills]);

  const navItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Courses", href: "/courses", icon: BookOpen },
    { name: "Analytics", href: "/analytics", icon: LineChart },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  return (
    <>
      {/* Desktop Sidebar (visible on md screens and up) */}
      <aside 
        ref={desktopAsideRef}
        className={cn(
          "hidden md:flex flex-col border-r border-white/5 bg-zinc-950/20 backdrop-blur-2xl h-screen sticky top-0 transition-all duration-300 select-none relative z-30",
          isCollapsed ? "w-20 px-4 py-6 items-center" : "w-64 p-6"
        )}
      >
        {/* Collapse Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-10 w-6 h-6 rounded-full border border-white/10 bg-zinc-950 hover:bg-white/5 flex items-center justify-center text-foreground/50 hover:text-foreground transition-all cursor-pointer shadow-md"
        >
          {isCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>

        {/* Logo Section */}
        <div className={cn("flex items-center gap-3 mb-8 w-full", isCollapsed ? "justify-center" : "px-2")}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/25 flex-shrink-0">
            <GraduationCap className="text-white" size={18} />
          </div>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
            >
              <h1 className="text-sm font-bold text-foreground tracking-tight">LearnOS</h1>
              <span className="text-[9px] font-semibold text-indigo-400 uppercase tracking-widest">v1.1.0</span>
            </motion.div>
          )}
        </div>

        {/* Navigation Items */}
        <nav className={cn("flex-1 space-y-2 relative w-full", isCollapsed && "flex flex-col items-center")}>
          {/* GSAP Active Indicator floating pill */}
          <div
            ref={desktopPillRef}
            className="absolute left-0 pointer-events-none border border-white/10 backdrop-blur-xl bg-gradient-to-r from-indigo-500/[0.08] to-purple-500/[0.04] shadow-[0_0_20px_rgba(99,102,241,0.25)]"
            style={{
              opacity: 0,
              zIndex: 0,
              transformOrigin: "center center",
            }}
          >
            {/* Ambient inner soft bloom light */}
            <div className="absolute inset-0 rounded-[inherit] bg-indigo-500/10 blur-[4px] pointer-events-none" />
            {/* Elegant side neon edge indicator */}
            <div className={cn("absolute left-0 top-1/4 bottom-1/4 w-0.5 bg-gradient-to-b from-indigo-400 to-purple-400 rounded-r-full", isCollapsed && "hidden")} />
            {/* Light sweep animation overlay */}
            <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
              <div className="w-[200%] h-full bg-gradient-to-r from-transparent via-white/[0.06] to-transparent -translate-x-full animate-pill-sweep" />
            </div>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                data-nav-item={item.href}
                data-active={isActive}
                className={cn(
                  "flex items-center gap-3 transition-all duration-300 group relative overflow-hidden",
                  isCollapsed 
                    ? "w-12 h-12 rounded-2xl justify-center p-0" 
                    : "w-full rounded-3xl px-4 py-3",
                  isActive 
                    ? "text-indigo-400 font-bold" 
                    : "text-foreground/60 hover:text-foreground hover:bg-white/[0.01]"
                )}
              >
                <Icon 
                  size={16} 
                  className={cn(
                    "transition-all duration-300 relative z-10 flex-shrink-0 group-hover:scale-110 group-hover:-translate-y-0.5", 
                    isActive ? "text-indigo-400" : "text-foreground/50 group-hover:text-foreground"
                  )} 
                />

                <AnimatePresence mode="wait">
                  {!isCollapsed && (
                    <motion.span 
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                      className="relative z-10 overflow-hidden whitespace-nowrap"
                    >
                      {item.name}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            );
          })}
        </nav>

        {/* User profile / Logout at footer */}
        <div className="mt-auto border-t border-white/5 pt-4 flex flex-col gap-3 w-full">
          <div className={cn("flex items-center gap-3", isCollapsed ? "justify-center" : "px-2")}>
            <div className="relative flex-shrink-0">
              <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                <User size={16} className="text-foreground/70" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-500 rounded-full border border-background flex items-center justify-center">
                <Flame size={8} className="text-white animate-pulse" />
              </div>
            </div>
            {!isCollapsed && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="min-w-0 flex-1"
              >
                <p className="text-xs font-semibold text-foreground truncate">Raj Yadav</p>
                <p className="text-[9px] text-foreground/45 font-mono truncate">Top 5% Learner</p>
              </motion.div>
            )}
          </div>
          
          {!isCollapsed && (
            <form action={signOut}>
              <button 
                type="submit"
                className="w-full flex items-center gap-2 px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-red-400/70 hover:text-red-400 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 hover:border-red-500/25 rounded-xl transition-all cursor-pointer"
              >
                <LogOut size={12} />
                Sign Out
              </button>
            </form>
          )}
        </div>
      </aside>

      {/* Mobile Bottom Dock Navigation (visible on mobile only) */}
      <nav 
        ref={mobileNavRef}
        className="md:hidden fixed bottom-4 left-4 right-4 z-40 flex justify-around items-center h-16 border border-white/10 bg-zinc-950/70 backdrop-blur-xl px-4 rounded-2xl shadow-xl shadow-black/40 relative"
      >
        {/* GSAP Mobile Active Indicator floating pill */}
        <div
          ref={mobilePillRef}
          className="absolute pointer-events-none rounded-xl border border-white/10 bg-gradient-to-b from-indigo-500/[0.08] to-purple-500/[0.04] shadow-[0_0_15px_rgba(99,102,241,0.2)]"
          style={{
            opacity: 0,
            zIndex: 0,
            transformOrigin: "center center",
          }}
        >
          {/* Ambient inner soft bloom light */}
          <div className="absolute inset-0 rounded-xl bg-indigo-500/10 blur-[4px] pointer-events-none" />
          {/* Light sweep animation overlay */}
          <div className="absolute inset-0 overflow-hidden rounded-xl">
            <div className="w-[200%] h-full bg-gradient-to-r from-transparent via-white/[0.06] to-transparent -translate-x-full animate-pill-sweep" />
          </div>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              data-nav-item={item.href}
              data-active={isActive}
              className={cn(
                "flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all relative z-10 group",
                isActive ? "text-indigo-400 font-bold" : "text-foreground/60"
              )}
            >
              <Icon size={18} className="relative z-10 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110" />
              <span className="text-[8px] font-bold mt-1 uppercase tracking-wider relative z-10">{item.name}</span>
            </Link>
          );
        })}
        {/* Mobile Profile Trigger (Opens slide-out details menu) */}
        <button
          onClick={() => setIsDrawerOpen(true)}
          className="flex flex-col items-center justify-center w-12 h-12 rounded-xl text-foreground/60 hover:text-foreground cursor-pointer z-10"
        >
          <Menu size={18} />
          <span className="text-[8px] font-bold mt-1 uppercase tracking-wider">Profile</span>
        </button>
      </nav>

      {/* Mobile Profile slide-out drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end md:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-md"
            />
            
            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 350, damping: 30 }}
              className="w-72 bg-zinc-950/95 border-l border-white/10 backdrop-blur-2xl h-full p-6 shadow-2xl relative z-10 flex flex-col"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-6">
                <span className="text-xs font-bold text-foreground uppercase tracking-widest">Student Profile</span>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-foreground/50 hover:text-foreground"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Profile Details */}
              <div className="flex flex-col items-center text-center gap-3 py-6 bg-white/[0.01] border border-white/5 rounded-2xl mb-6">
                <div className="relative">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-foreground/70 text-2xl font-bold">
                    RY
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border border-zinc-950 flex items-center justify-center">
                    <Flame size={12} className="text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Raj Yadav</h3>
                  <p className="text-[10px] text-foreground/45 font-mono mt-0.5">Top 5% Learner</p>
                </div>
                <div className="flex items-center gap-1.5 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full text-[10px] font-bold text-indigo-400 uppercase tracking-wide">
                  <Sparkles size={10} />
                  12 Day Streak
                </div>
              </div>

              {/* Log out option */}
              <div className="mt-auto">
                <form action={signOut}>
                  <button 
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 py-3.5 text-xs font-bold uppercase tracking-wider text-red-400 hover:text-red-300 bg-red-500/10 border border-red-500/20 rounded-xl transition-all cursor-pointer"
                  >
                    <LogOut size={14} />
                    Sign Out Account
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Self-contained CSS for the sweep highlights */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes activePillSweep {
          0% { transform: translateX(-150%) skewX(-15deg); }
          50%, 100% { transform: translateX(150%) skewX(-15deg); }
        }
        .animate-pill-sweep {
          animation: activePillSweep 6s infinite ease-in-out;
        }
      `}} />
    </>
  );
};
