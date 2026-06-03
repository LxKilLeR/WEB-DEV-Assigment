"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { Header } from "@/components/dashboard/Header";
import { CommandPalette } from "@/components/dashboard/CommandPalette";
import { QuickActionModal } from "@/components/dashboard/QuickActionModal";

import { CanvasParticles } from "@/components/ui/CanvasParticles";

// Lazy load WebGL Shader background to avoid server-side rendering/hydration issues
const WebGLShader = dynamic(
  () => import("@/components/ui/web-gl-shader").then((mod) => mod.WebGLShader),
  { ssr: false }
);

interface ClientLayoutShellProps {
  children: React.ReactNode;
}

export const ClientLayoutShell = ({ children }: ClientLayoutShellProps) => {
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);

  // Motion values for smooth cursor ambient glow tracking
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 60, damping: 25, mass: 0.5 };
  const glowX = useSpring(mouseX, springConfig);
  const glowY = useSpring(mouseY, springConfig);

  const handleGlobalMouseMove = (e: React.MouseEvent) => {
    mouseX.set(e.clientX);
    mouseY.set(e.clientY);
  };

  return (
    <div 
      onMouseMove={handleGlobalMouseMove}
      className="relative flex-1 flex flex-col h-screen overflow-hidden max-w-full min-w-0"
    >
      {/* Background Layer 1 & 2: GPU Shader Background */}
      <WebGLShader />

      {/* Background Layer 3: Floating Particles */}
      <CanvasParticles quantity={28} staticity={60} ease={50} />

      {/* Background Layer 4: Interactive cursor glow follow */}
      <motion.div
        className="pointer-events-none fixed -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-gradient-to-tr from-cyan-500/5 via-indigo-500/5 to-purple-500/5 blur-[95px] z-[-15] hidden sm:block"
        style={{
          left: glowX,
          top: glowY,
        }}
      />

      {/* Visual Grain Texture Overlay */}
      <div 
        className="fixed inset-0 pointer-events-none z-50 opacity-[0.015]"
        style={{
          backgroundImage: `url('data:image/svg+xml,%3Csvg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noiseFilter"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100%25" height="100%25" filter="url(%23noiseFilter)"/%3E%3C/svg%3E')`,
        }}
      />

      {/* Top Header bar */}
      <Header
        onSearchClick={() => setIsCommandOpen(true)}
        onLogSessionClick={() => setIsQuickActionOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden pb-20 md:pb-4 max-w-full">
        {children}
      </main>

      {/* Advanced Dialogs & Overlays */}
      <CommandPalette
        isOpen={isCommandOpen}
        setIsOpen={setIsCommandOpen}
        onOpenQuickAction={() => setIsQuickActionOpen(true)}
      />

      <QuickActionModal
        isOpen={isQuickActionOpen}
        onClose={() => setIsQuickActionOpen(false)}
        onSuccess={() => {
          // Dispatch a custom event to notify panels to refresh their dynamic data
          window.dispatchEvent(new CustomEvent("activity-logged"));
        }}
      />


    </div>
  );
};
