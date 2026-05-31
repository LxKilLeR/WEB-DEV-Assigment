"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export const WebGLShader = () => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  /* ══════════════════════════════════════════════════
     3 WHITE CURVES — originate RIGHT, flow to LEFT
     Converge/merge near center-left
  ══════════════════════════════════════════════════ */

  // ── MAIN BEAM — brightest white, enters upper-right ──
  const m1A = "M 1560 360 C 1320 380, 1060 440, 820 490 C 580 540, 380 510, 160 520 C 30 525, -50 528, -120 530";
  const m1B = "M 1560 370 C 1300 390, 1040 450, 800 500 C 560 550, 400 500, 170 512 C 40 516, -40 520, -120 522";
  const m1C = "M 1560 350 C 1340 370, 1080 430, 840 480 C 600 530, 360 520, 150 528 C 20 534, -60 536, -120 538";

  // ── SECONDARY — softer, enters mid-right, curves below main ──
  const s2A = "M 1580 440 C 1340 470, 1100 530, 860 530 C 620 530, 430 555, 210 540 C 70 530, -30 530, -100 530";
  const s2B = "M 1580 450 C 1320 480, 1080 540, 840 540 C 600 540, 450 545, 220 532 C 80 522, -20 524, -100 524";
  const s2C = "M 1580 430 C 1360 460, 1120 520, 880 520 C 640 520, 410 565, 200 548 C 60 538, -40 536, -100 536";

  // ── TERTIARY — subtlest, enters lower-right, joins near left ──
  const t3A = "M 1600 530 C 1360 545, 1120 590, 880 575 C 640 560, 440 565, 230 548 C 90 536, -20 534, -80 534";
  const t3B = "M 1600 540 C 1340 555, 1100 600, 860 585 C 620 570, 460 555, 240 540 C 100 528, -10 528, -80 528";
  const t3C = "M 1600 520 C 1380 535, 1140 580, 900 565 C 660 550, 420 575, 220 556 C 80 544, -30 540, -80 540";

  if (!isMounted) {
    return (
      <div
        className="fixed inset-0 -z-20 w-screen h-screen pointer-events-none"
        style={{ backgroundColor: "#050505" }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className="fixed inset-0 -z-20 w-screen h-screen overflow-hidden pointer-events-none"
      style={{ backgroundColor: "#050505", isolation: "isolate" }}
      aria-hidden="true"
    >
      {/* ─── LAYER 1 — Pure black ─── */}
      <div className="absolute inset-0" style={{ backgroundColor: "#050505" }} />

      {/* ─── LAYER 2 — Film grain ─── */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />

      {/* ─── LAYER 3 — 3 cinematic white curves (boosted) ─── */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
      >
        <defs>
          {/* ── MAIN WHITE gradient ── */}
          <motion.linearGradient
            id="g-main"
            x1="200%"
            y1="0%"
            x2="100%"
            y2="0%"
            animate={{
              x1: ["200%", "0%"],
              x2: ["100%", "-100%"]
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "linear"
            }}
          >
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="6%" stopColor="#ffffff" stopOpacity="0.2" />
            <stop offset="20%" stopColor="#f8faff" stopOpacity="0.7" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="70%" stopColor="#f0f2ff" stopOpacity="0.65" />
            <stop offset="90%" stopColor="#ffffff" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </motion.linearGradient>

          {/* ── SECONDARY silver gradient ── */}
          <motion.linearGradient
            id="g-sec"
            x1="200%"
            y1="0%"
            x2="100%"
            y2="0%"
            animate={{
              x1: ["200%", "0%"],
              x2: ["100%", "-100%"]
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "linear"
            }}
          >
            <stop offset="0%" stopColor="#e0e4ef" stopOpacity="0" />
            <stop offset="8%" stopColor="#e0e4ef" stopOpacity="0.15" />
            <stop offset="25%" stopColor="#d8dce8" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#ebeef5" stopOpacity="0.8" />
            <stop offset="75%" stopColor="#d8dce8" stopOpacity="0.5" />
            <stop offset="92%" stopColor="#c8ccda" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#c8ccda" stopOpacity="0" />
          </motion.linearGradient>

          {/* ── TERTIARY faint silver gradient ── */}
          <motion.linearGradient
            id="g-ter"
            x1="200%"
            y1="0%"
            x2="100%"
            y2="0%"
            animate={{
              x1: ["200%", "0%"],
              x2: ["100%", "-100%"]
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "linear"
            }}
          >
            <stop offset="0%" stopColor="#c0c4d0" stopOpacity="0" />
            <stop offset="10%" stopColor="#c0c4d0" stopOpacity="0.1" />
            <stop offset="30%" stopColor="#b8bcc8" stopOpacity="0.4" />
            <stop offset="55%" stopColor="#d0d4e0" stopOpacity="0.65" />
            <stop offset="78%" stopColor="#b8bcc8" stopOpacity="0.35" />
            <stop offset="94%" stopColor="#a8acb8" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#a8acb8" stopOpacity="0" />
          </motion.linearGradient>

          {/* ── Blur filters (scaled up for volumetric bloom) ── */}
          <filter id="ultra" x="-18%" y="-100%" width="136%" height="300%">
            <feGaussianBlur stdDeviation="38" />
          </filter>
          <filter id="bloom" x="-12%" y="-75%" width="124%" height="250%">
            <feGaussianBlur stdDeviation="20" />
          </filter>
          <filter id="core" x="-6%" y="-40%" width="112%" height="180%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {/* ═══════════════════════════════════════
            MAIN BEAM — white, dominant
            Core: 7px | Bloom: 36px | Ultra: 60px
        ═══════════════════════════════════════ */}
        {/* Ultra-wide volumetric halo */}
        <motion.path
          d={m1A}
          animate={{
            d: [m1A, m1B, m1C, m1A],
            x: [30, -50, 30],
            y: [-10, 10, -10],
          }}
          transition={{
            d: { duration: 8, repeat: Infinity, ease: "easeInOut" },
            x: { duration: 8, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 11, repeat: Infinity, ease: "easeInOut" },
          }}
          fill="none"
          stroke="url(#g-main)"
          strokeWidth="120"
          strokeLinecap="round"
          filter="url(#ultra)"
          opacity="0.15"
        />
        {/* Bloom glow */}
        <motion.path
          d={m1A}
          animate={{
            d: [m1A, m1B, m1C, m1A],
            x: [30, -50, 30],
            y: [-10, 10, -10],
          }}
          transition={{
            d: { duration: 8, repeat: Infinity, ease: "easeInOut" },
            x: { duration: 8, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 11, repeat: Infinity, ease: "easeInOut" },
          }}
          fill="none"
          stroke="url(#g-main)"
          strokeWidth="72"
          strokeLinecap="round"
          filter="url(#bloom)"
          opacity="0.34"
        />
        {/* Bright thick core */}
        <motion.path
          d={m1A}
          animate={{
            d: [m1A, m1B, m1C, m1A],
            x: [30, -50, 30],
            y: [-10, 10, -10],
          }}
          transition={{
            d: { duration: 8, repeat: Infinity, ease: "easeInOut" },
            x: { duration: 8, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 11, repeat: Infinity, ease: "easeInOut" },
          }}
          fill="none"
          stroke="url(#g-main)"
          strokeWidth="14"
          strokeLinecap="round"
          filter="url(#core)"
          opacity="0.78"
        />

        {/* ═══════════════════════════════════════
            SECONDARY — silver, softer
            Core: 5px | Bloom: 30px | Ultra: 50px
        ═══════════════════════════════════════ */}
        {/* Ultra-wide volumetric halo */}
        <motion.path
          d={s2A}
          animate={{
            d: [s2A, s2B, s2C, s2A],
            x: [40, -40, 40],
            y: [12, -12, 12],
          }}
          transition={{
            d: { duration: 10, repeat: Infinity, ease: "easeInOut" },
            x: { duration: 10, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 14, repeat: Infinity, ease: "easeInOut" },
          }}
          fill="none"
          stroke="url(#g-sec)"
          strokeWidth="100"
          strokeLinecap="round"
          filter="url(#ultra)"
          opacity="0.12"
        />
        {/* Bloom glow */}
        <motion.path
          d={s2A}
          animate={{
            d: [s2A, s2B, s2C, s2A],
            x: [40, -40, 40],
            y: [12, -12, 12],
          }}
          transition={{
            d: { duration: 10, repeat: Infinity, ease: "easeInOut" },
            x: { duration: 10, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 14, repeat: Infinity, ease: "easeInOut" },
          }}
          fill="none"
          stroke="url(#g-sec)"
          strokeWidth="60"
          strokeLinecap="round"
          filter="url(#bloom)"
          opacity="0.27"
        />
        {/* Core */}
        <motion.path
          d={s2A}
          animate={{
            d: [s2A, s2B, s2C, s2A],
            x: [40, -40, 40],
            y: [12, -12, 12],
          }}
          transition={{
            d: { duration: 10, repeat: Infinity, ease: "easeInOut" },
            x: { duration: 10, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 14, repeat: Infinity, ease: "easeInOut" },
          }}
          fill="none"
          stroke="url(#g-sec)"
          strokeWidth="10"
          strokeLinecap="round"
          filter="url(#core)"
          opacity="0.62"
        />

        {/* ═══════════════════════════════════════
            TERTIARY — faint silver whisper
            Core: 4px | Bloom: 24px | Ultra: 42px
        ═══════════════════════════════════════ */}
        {/* Ultra-wide volumetric halo */}
        <motion.path
          d={t3A}
          animate={{
            d: [t3A, t3B, t3C, t3A],
            x: [20, -60, 20],
            y: [-15, 15, -15],
          }}
          transition={{
            d: { duration: 12, repeat: Infinity, ease: "easeInOut" },
            x: { duration: 12, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 16, repeat: Infinity, ease: "easeInOut" },
          }}
          fill="none"
          stroke="url(#g-ter)"
          strokeWidth="84"
          strokeLinecap="round"
          filter="url(#ultra)"
          opacity="0.09"
        />
        {/* Bloom glow */}
        <motion.path
          d={t3A}
          animate={{
            d: [t3A, t3B, t3C, t3A],
            x: [20, -60, 20],
            y: [-15, 15, -15],
          }}
          transition={{
            d: { duration: 12, repeat: Infinity, ease: "easeInOut" },
            x: { duration: 12, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 16, repeat: Infinity, ease: "easeInOut" },
          }}
          fill="none"
          stroke="url(#g-ter)"
          strokeWidth="48"
          strokeLinecap="round"
          filter="url(#bloom)"
          opacity="0.22"
        />
        {/* Core */}
        <motion.path
          d={t3A}
          animate={{
            d: [t3A, t3B, t3C, t3A],
            x: [20, -60, 20],
            y: [-15, 15, -15],
          }}
          transition={{
            d: { duration: 12, repeat: Infinity, ease: "easeInOut" },
            x: { duration: 12, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 16, repeat: Infinity, ease: "easeInOut" },
          }}
          fill="none"
          stroke="url(#g-ter)"
          strokeWidth="8"
          strokeLinecap="round"
          filter="url(#core)"
          opacity="0.52"
        />
      </svg>

      {/* ─── LAYER 4 — Soft atmospheric haze at convergence ─── */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          background:
            "radial-gradient(ellipse 40% 25% at 32% 57%, rgba(200, 210, 240, 0.4), transparent 100%)",
        }}
      />
    </div>
  );
};
