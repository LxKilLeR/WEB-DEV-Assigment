"use client";

import React from "react";

export const WebGLShader = () => {
  return (
    <div
      className="fixed inset-0 -z-20 w-screen h-screen overflow-hidden pointer-events-none bg-[#050505] select-none"
      style={{ isolation: "isolate" }}
      aria-hidden="true"
    >
      {/* Film grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.015] mix-blend-overlay pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />

      {/* GPU Accelerated Ambient Light Beams */}
      <div className="absolute inset-0 w-full h-full opacity-60">
        
        {/* Main Beam (Bright white/silver, top right to bottom left) */}
        <div 
          className="absolute w-[180%] h-[300px] md:h-[450px] bg-gradient-to-r from-transparent via-white/20 to-transparent -top-20 -left-1/3 rotate-[12deg] blur-[60px] md:blur-[100px]"
          style={{
            willChange: "transform",
            transform: "translate3d(0,0,0)",
            animation: "beamFloat1 16s infinite ease-in-out",
          }}
        />

        {/* Secondary Beam (Softer silver, mid screen) */}
        <div 
          className="absolute w-[150%] h-[200px] md:h-[300px] bg-gradient-to-r from-transparent via-[#d8dce8]/15 to-transparent top-1/4 -right-1/4 -rotate-[8deg] blur-[80px] md:blur-[120px]"
          style={{
            willChange: "transform",
            transform: "translate3d(0,0,0)",
            animation: "beamFloat2 20s infinite ease-in-out",
          }}
        />

        {/* Tertiary Beam (Faint silver, bottom area) */}
        <div 
          className="absolute w-[160%] h-[150px] md:h-[250px] bg-gradient-to-r from-transparent via-[#b8bcc8]/10 to-transparent bottom-10 -left-1/4 rotate-[5deg] blur-[70px] md:blur-[110px]"
          style={{
            willChange: "transform",
            transform: "translate3d(0,0,0)",
            animation: "beamFloat3 24s infinite ease-in-out",
          }}
        />
        
        {/* Soft atmospheric glow at convergence */}
        <div 
          className="absolute top-1/3 left-1/4 w-[500px] h-[500px] rounded-full bg-indigo-500/5 blur-[120px]"
          style={{
            willChange: "transform",
            transform: "translate3d(0,0,0)",
            animation: "convergencePulse 12s infinite ease-in-out",
          }}
        />
      </div>

      {/* GPU Keyframe animations styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes beamFloat1 {
          0%, 100% { transform: translate3d(-5%, -5%, 0) rotate(12deg) scale(0.95); }
          50% { transform: translate3d(5%, 5%, 0) rotate(14deg) scale(1.05); }
        }
        @keyframes beamFloat2 {
          0%, 100% { transform: translate3d(3%, 5%, 0) -rotate(8deg) scale(1.02); }
          50% { transform: translate3d(-3%, -5%, 0) -rotate(6deg) scale(0.98); }
        }
        @keyframes beamFloat3 {
          0%, 100% { transform: translate3d(-2%, 2%, 0) rotate(5deg) scale(0.97); }
          50% { transform: translate3d(2%, -2%, 0) rotate(3deg) scale(1.03); }
        }
        @keyframes convergencePulse {
          0%, 100% { transform: translate3d(0,0,0) scale(1); opacity: 0.8; }
          50% { transform: translate3d(30px, -20px, 0) scale(1.15); opacity: 1; }
        }
      `}} />
    </div>
  );
};
