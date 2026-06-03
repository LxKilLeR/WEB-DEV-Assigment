"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Spotlight } from "@/components/ui/Spotlight";
import { fadeUp } from "@/lib/motion/fadeUpVariants";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { User, Mail, Save, ToggleLeft, ToggleRight, Sparkles, Bell, Shield } from "lucide-react";

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [streak, setStreak] = useState(0);
  const [xp, setXp] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Notification toggles
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyStreak, setNotifyStreak] = useState(true);

  useEffect(() => {
    fetch("/api/users/me")
      .then((res) => res.json())
      .then((resData) => {
        if (resData.data) {
          setName(resData.data.name || "");
          setEmail(resData.data.email || "");
          setStreak(resData.data.streak ?? 0);
          setXp(resData.data.xp_points ?? 0);
        }
      })
      .catch((err) => console.error("Error loading user profile:", err));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setIsSuccess(false);
    setErrorMsg("");

    try {
      const res = await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
        }),
      });

      const resData = await res.json();
      if (!res.ok || resData.error) {
        setErrorMsg(resData.error?.message || "Failed to update profile.");
      } else {
        setIsSuccess(true);
        // Dispatch custom event to tell header/hero to update user name
        window.dispatchEvent(new CustomEvent("activity-logged"));
      }
    } catch {
      setErrorMsg("A network error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 md:p-10 max-w-4xl mx-auto w-full min-h-screen overflow-x-hidden min-w-0">
      <SectionHeading
        title="Settings"
        description="Configure your learning profile and dashboard preferences."
      />

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
          }
        }}
        className="space-y-6"
      >
        {/* Profile Card */}
        <motion.div variants={fadeUp}>
          <Spotlight glowColor="rgba(99, 102, 241, 0.08)" className="border-white/5 bg-zinc-950/40 p-8">
            <div className="flex items-center gap-2.5 text-indigo-400 mb-6">
              <User size={16} />
              <h3 className="text-xs font-bold uppercase tracking-wider">Account Profile</h3>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="name-input" className="block text-[10px] font-bold text-foreground/50 mb-2 uppercase tracking-wider">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40" size={14} />
                    <input
                      id="name-input"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/10 transition-all placeholder:text-foreground/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-foreground/50 mb-2 uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/30" size={14} />
                    <input
                      type="email"
                      value={email}
                      disabled
                      className="w-full bg-white/[0.02] border border-white/5 rounded-xl pl-10 pr-4 py-2.5 text-xs text-foreground/40 focus:outline-none cursor-not-allowed select-none"
                    />
                  </div>
                </div>
              </div>

              {/* Readonly Statistics indicator */}
              <div className="grid grid-cols-2 gap-4 bg-white/[0.02] border border-white/5 p-4 rounded-xl text-center select-none">
                <div>
                  <span className="text-[10px] font-bold text-foreground/40 uppercase tracking-wider block mb-1">XP Points</span>
                  <span className="text-sm font-bold font-mono text-amber-400">{xp} XP</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-foreground/40 uppercase tracking-wider block mb-1">Current Streak</span>
                  <span className="text-sm font-bold font-mono text-orange-400">{streak} Days</span>
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 p-2.5 rounded-xl text-center">
                  {errorMsg}
                </p>
              )}

              {isSuccess && (
                <p className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl text-center flex items-center justify-center gap-1.5 font-semibold">
                  <Sparkles size={12} className="animate-pulse" /> Profile updated successfully!
                </p>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-fit flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer transition-all duration-300 shadow-lg shadow-indigo-500/20"
              >
                <Save size={12} />
                {isLoading ? "Saving changes..." : "Save Profile"}
              </button>
            </form>
          </Spotlight>
        </motion.div>

        {/* Notifications and preferences */}
        <motion.div variants={fadeUp}>
          <Spotlight glowColor="rgba(168, 85, 247, 0.08)" className="border-white/5 bg-zinc-950/40 p-8">
            <div className="flex items-center gap-2.5 text-purple-400 mb-6">
              <Bell size={16} />
              <h3 className="text-xs font-bold uppercase tracking-wider">Dashboard Settings</h3>
            </div>

            <div className="space-y-4">
              {/* Toggle 1 */}
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <div>
                  <h4 className="text-xs font-bold text-foreground">Email Summaries</h4>
                  <p className="text-[10px] text-foreground/45 mt-0.5">Receive weekly reports of completed hours.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setNotifyEmail(!notifyEmail)}
                  className="text-foreground/60 hover:text-foreground cursor-pointer"
                >
                  {notifyEmail ? <ToggleRight size={28} className="text-indigo-400" /> : <ToggleLeft size={28} />}
                </button>
              </div>

              {/* Toggle 2 */}
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <div>
                  <h4 className="text-xs font-bold text-foreground">Streak Reminders</h4>
                  <p className="text-[10px] text-foreground/45 mt-0.5">Get notified before streak countdown expires.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setNotifyStreak(!notifyStreak)}
                  className="text-foreground/60 hover:text-foreground cursor-pointer"
                >
                  {notifyStreak ? <ToggleRight size={28} className="text-indigo-400" /> : <ToggleLeft size={28} />}
                </button>
              </div>
            </div>
          </Spotlight>
        </motion.div>

        {/* Security / Connection status */}
        <motion.div variants={fadeUp}>
          <Spotlight glowColor="rgba(6, 182, 212, 0.08)" className="border-white/5 bg-zinc-950/40 p-8">
            <div className="flex items-center gap-2.5 text-cyan-400 mb-4">
              <Shield size={16} />
              <h3 className="text-xs font-bold uppercase tracking-wider">Workspace Health</h3>
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono leading-relaxed bg-white/[0.02] border border-white/5 p-3.5 rounded-xl select-none">
              <span className="text-foreground/40 font-semibold">Supabase SSL Connection</span>
              <span className="text-green-400 font-bold">Secure</span>
            </div>
          </Spotlight>
        </motion.div>
      </motion.div>
    </div>
  );
}
