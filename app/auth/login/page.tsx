"use client";

import { useActionState } from "react";
import { signIn, signUp, signInWithGoogle, AuthFormState } from "@/app/actions/auth";
import { cn } from "@/lib/utils";
import { GraduationCap, Mail, Lock, User, Globe2, Sparkles } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CanvasParticles } from "@/components/ui/CanvasParticles";

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [signInState, signInAction, signInPending] = useActionState<AuthFormState, FormData>(signIn, null);
  const [signUpState, signUpAction, signUpPending] = useActionState<AuthFormState, FormData>(signUp, null);

  const state = mode === "signin" ? signInState : signUpState;
  const action = mode === "signin" ? signInAction : signUpAction;
  const pending = mode === "signin" ? signInPending : signUpPending;

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 relative overflow-hidden select-none">
      {/* Visual Grain Texture */}
      <div 
        className="fixed inset-0 pointer-events-none z-50 opacity-[0.015]"
        style={{
          backgroundImage: `url('data:image/svg+xml,%3Csvg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noiseFilter"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100%25" height="100%25" filter="url(%23noiseFilter)"/%3E%3C/svg%3E')`,
        }}
      />

      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[550px] h-[350px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none animate-float" />
      <div className="absolute bottom-10 left-1/3 w-[300px] h-[300px] bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" style={{ animationDelay: "3s" }} />

      {/* Floating starry sky dust */}
      <CanvasParticles quantity={45} staticity={40} ease={50} />

      <div className="w-full max-w-md relative z-10">
        {/* Animated Brand Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 350, damping: 20 }}
          className="flex flex-col items-center mb-8 gap-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-cyan-500 flex items-center justify-center shadow-xl shadow-indigo-500/25 relative group overflow-hidden glow-accent">
            <div className="absolute inset-0 bg-holo opacity-40 group-hover:opacity-75 transition-opacity" />
            <GraduationCap className="text-white relative z-10" size={22} />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-1.5 justify-center">
              LearnOS <Sparkles className="text-indigo-400" size={16} />
            </h1>
            <p className="text-[11px] font-bold text-foreground/45 uppercase tracking-widest mt-1">Your AI-powered workspace</p>
          </div>
        </motion.div>

        {/* Card Form */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
          className="rounded-2xl border border-white/10 bg-zinc-950/60 backdrop-blur-2xl p-8 shadow-2xl relative"
        >
          {/* Tab switcher */}
          <div className="flex rounded-xl bg-white/5 p-1 mb-6 relative select-none">
            {(["signin", "signup"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                id={`auth-tab-${tab}`}
                onClick={() => setMode(tab)}
                className={cn(
                  "flex-1 py-2 text-xs font-semibold rounded-lg transition-all relative z-10 cursor-pointer",
                  mode === tab ? "text-indigo-400 font-bold" : "text-foreground/50 hover:text-foreground"
                )}
              >
                {tab === "signin" ? "Sign In" : "Sign Up"}
                {/* Active slider highlight */}
                {mode === tab && (
                  <motion.div
                    layoutId="authTabIndicator"
                    className="absolute inset-0 bg-zinc-950 border border-white/5 rounded-lg -z-10 shadow-sm"
                    transition={{ type: "spring", stiffness: 350, damping: 22 }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* Google OAuth Form */}
          <form action={signInWithGoogle}>
            <button
              id="btn-google-oauth"
              type="submit"
              className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all text-xs font-semibold text-foreground mb-5 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              <Globe2 size={14} />
              Continue with Google
            </button>
          </form>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-[10px] text-foreground/35 uppercase font-bold tracking-wider">or</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>

          {/* Email form container with animations on tab swap */}
          <form action={action} className="space-y-4">
            <AnimatePresence mode="wait">
              {mode === "signup" && (
                <motion.div
                  key="signup-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-1.5"
                >
                  <label htmlFor="name" className="block text-[10px] font-bold text-foreground/60 uppercase tracking-wider">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40" size={14} />
                    <input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Raj Yadav"
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-foreground placeholder:text-foreground/25 focus:outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/10 transition-all"
                    />
                  </div>
                  {state?.errors?.name && (
                    <p className="text-[10px] text-red-400 mt-1">{state.errors.name[0]}</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-[10px] font-bold text-foreground/60 uppercase tracking-wider">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40" size={14} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-foreground placeholder:text-foreground/25 focus:outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/10 transition-all"
                />
              </div>
              {state?.errors?.email && (
                <p className="text-[10px] text-red-400 mt-1">{state.errors.email[0]}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-[10px] font-bold text-foreground/60 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40" size={14} />
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-foreground placeholder:text-foreground/25 focus:outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/10 transition-all"
                />
              </div>
              {state?.errors?.password && (
                <p className="text-[10px] text-red-400 mt-1">{state.errors.password[0]}</p>
              )}
            </div>

            {state?.message && (
              <p className={cn(
                "text-[11px] leading-relaxed p-3 rounded-xl border font-semibold text-center mt-2",
                state.message.includes("Check your email")
                  ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                  : "text-red-400 bg-red-500/10 border-red-500/20"
              )}>
                {state.message}
              </p>
            )}

            <button
              id="btn-auth-submit"
              type="submit"
              disabled={pending}
              className="w-full bg-indigo-500 hover:bg-indigo-400 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-xl text-xs uppercase tracking-wider transition-colors shadow-lg shadow-indigo-500/20 mt-4 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              {pending
                ? mode === "signin" ? "Signing in…" : "Creating account…"
                : mode === "signin" ? "Sign In" : "Create Account"}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
