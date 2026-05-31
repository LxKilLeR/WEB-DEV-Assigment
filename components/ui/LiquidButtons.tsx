"use client";

import React, { useRef } from "react";
import { motion, useMotionTemplate, useMotionValue, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "ref"> {
  children: React.ReactNode;
}

export const LiquidGlassButton = ({ children, className, ...props }: ButtonProps) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!buttonRef.current) return;
    const { left, top } = buttonRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - left);
    mouseY.set(e.clientY - top);
  };

  return (
    <motion.button
      ref={buttonRef}
      onMouseMove={handleMouseMove}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "relative px-4 py-2 rounded-xl overflow-hidden font-semibold text-xs tracking-wide cursor-pointer text-white border border-white/10 bg-white/5 backdrop-blur-md transition-shadow hover:shadow-[0_0_20px_rgba(99,102,241,0.25)] duration-300 flex items-center justify-center gap-1.5",
        className
      )}
      {...props}
    >
      {/* Liquid glow reflection highlight */}
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-xl opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity duration-300"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              80px circle at ${mouseX}px ${mouseY}px,
              rgba(6, 182, 212, 0.2) 0%,
              rgba(168, 85, 247, 0.2) 50%,
              transparent 80%
            )
          `,
        }}
      />
      {/* Subtle border reflection sheen */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full hover:animate-[shimmer_2.5s_infinite] pointer-events-none" />
      <span className="relative z-10 flex items-center gap-1.5">{children}</span>
    </motion.button>
  );
};

export const MetalButton = ({ children, className, ...props }: ButtonProps) => {
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <motion.button
      ref={buttonRef}
      whileHover={{ scale: 1.02, translateY: -1 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "relative px-4 py-2 rounded-xl font-semibold text-xs tracking-wide cursor-pointer text-foreground/95 border border-zinc-700/60 bg-gradient-to-b from-zinc-800/90 to-zinc-900/95 shadow-[0_4px_12px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)] transition-all duration-300 hover:border-zinc-500/85 hover:text-white flex items-center justify-center gap-1.5",
        className
      )}
      {...props}
    >
      {/* Metal highlight edge line */}
      <span className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent pointer-events-none" />
      <span className="relative z-10 flex items-center gap-1.5">{children}</span>
    </motion.button>
  );
};
