"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { X, Send, Sparkles, BrainCircuit, Bot, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  text: string;
  sender: "ai" | "user";
};

const SUGGESTIONS = [
  "How can I maintain my streak?",
  "What is my next recommended lesson?",
  "Suggest a learning schedule.",
];

export const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! I am your LearnOS AI Assistant. Ask me anything about your courses, productivity patterns, or study streak!",
      sender: "ai",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const accumulatedRef = useRef("");

  // Subscribe to global event to trigger assistant
  useEffect(() => {
    const handleTrigger = () => setIsOpen(true);
    window.addEventListener("trigger-ai-assistant", handleTrigger);
    return () => window.removeEventListener("trigger-ai-assistant", handleTrigger);
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Scroll to bottom when chat opens
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "40px";
    const scrollHeight = textarea.scrollHeight;
    if (scrollHeight > 40) {
      textarea.style.height = `${Math.min(scrollHeight, 96)}px`;
    }
  }, [inputValue]);

  const handleSend = useCallback(async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text,
      sender: "user",
    };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputValue("");
    setIsTyping(true);

    const aiMsgId = (Date.now() + 1).toString();
    const aiPlaceholder: Message = { id: aiMsgId, text: "", sender: "ai" };
    setMessages((prev) => [...prev, aiPlaceholder]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to establish chat session.");
      }

      if (!response.body) throw new Error("No stream content received.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      accumulatedRef.current = "";

      setIsTyping(false);

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        accumulatedRef.current += decoder.decode(value);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === aiMsgId ? { ...msg, text: accumulatedRef.current } : msg
          )
        );
      }
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      console.error("[AI Chat Streaming Error]", err);
      const errorMessage =
        err.message ||
        "Unable to generate response. Please check if GEMINI_API_KEY is configured.";
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === aiMsgId
            ? { ...msg, text: `⚠️ **System Error**: ${errorMessage}` }
            : msg
        )
      );
      setIsTyping(false);
    }
  }, [messages]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(inputValue);
    }
  };

  const renderMessageText = (text: string) => {
    const f = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(
        /`(.*?)`/g,
        '<code class="bg-white/10 px-1 py-0.5 rounded font-mono text-[10px] text-cyan-300">$1</code>'
      )
      .replace(
        /^\s*-\s+(.*?)$/gm,
        '<li class="ml-4 list-disc mt-1 text-foreground/80">$1</li>'
      );

    return (
      <div
        className="space-y-1.5 break-words text-xs text-foreground/90 leading-relaxed font-sans whitespace-pre-wrap"
        dangerouslySetInnerHTML={{ __html: f }}
      />
    );
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            key="ai-trigger"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.08 }}
            onClick={() => setIsOpen(true)}
            style={{ position: "fixed", bottom: 24, right: 24, zIndex: 50 }}
            className="w-14 h-14 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-cyan-500 flex items-center justify-center text-white shadow-xl shadow-indigo-500/20 cursor-pointer overflow-hidden glow-accent"
          >
            <div className="absolute inset-0 bg-holo opacity-40 hover:opacity-60 transition-opacity" />
            <BrainCircuit size={22} className="relative z-10 animate-pulse text-white" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="ai-modal"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{
              position: "fixed",
              bottom: 24,
              right: 24,
              zIndex: 99999,
              width: "calc(min(384px, 100vw - 48px))",
              maxHeight: "85vh",
            }}
            className="rounded-2xl border border-white/10 bg-zinc-950/90 backdrop-blur-3xl shadow-2xl flex flex-col overflow-visible"
          >
            {/* Ambient glows */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="flex flex-shrink-0 items-center justify-between p-4 border-b border-white/5 bg-white/[0.01] relative z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 flex-shrink-0">
                  <Bot size={16} className="animate-pulse" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    LearnOS AI Assistant
                    <Sparkles className="text-amber-400 animate-pulse" size={12} />
                  </h4>
                  <span className="text-[9px] text-green-400 font-semibold uppercase tracking-wider">
                    Connected
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-foreground/50 hover:text-foreground hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X size={12} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 relative z-10 scrollbar-none scroll-smooth">
              {messages.map((msg) => {
                const isAI = msg.sender === "ai";
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className={cn(
                      "w-full flex items-start gap-3",
                      isAI ? "justify-start" : "justify-end"
                    )}
                  >
                    {isAI ? (
                      <>
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center border text-xs flex-shrink-0 bg-white/5 border-white/10 text-indigo-400">
                          <Bot size={12} />
                        </div>
                        <div className="p-3 rounded-2xl rounded-tl-none leading-relaxed border shadow-md bg-white/[0.02] border-white/5 max-w-[75%] break-words overflow-hidden whitespace-pre-wrap">
                          {renderMessageText(msg.text)}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="p-3 rounded-2xl rounded-tr-none leading-relaxed border shadow-md bg-indigo-500/15 border-indigo-500/35 text-foreground max-w-[75%] break-words overflow-hidden whitespace-pre-wrap">
                          {renderMessageText(msg.text)}
                        </div>
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center border text-xs flex-shrink-0 bg-indigo-500/10 border-indigo-500/20 text-cyan-400">
                          <User size={12} />
                        </div>
                      </>
                    )}
                  </motion.div>
                );
              })}

              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="w-full flex justify-start items-start gap-3"
                >
                  <div className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-indigo-400 text-xs flex-shrink-0">
                    <Bot size={12} />
                  </div>
                  <div className="p-3 bg-white/[0.02] border border-white/5 rounded-2xl rounded-tl-none flex gap-1.5 items-center max-w-[75%]">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </motion.div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Suggestions */}
            {messages.length === 1 && (
              <div className="p-3.5 space-y-2 relative z-10 border-t border-white/5 bg-white/[0.01] flex-shrink-0">
                <p className="text-[9px] text-foreground/35 font-bold uppercase tracking-wider mb-1 px-1">
                  Suggested Questions
                </p>
                <div className="flex flex-col gap-1.5">
                  {SUGGESTIONS.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(s)}
                      className="text-left px-3.5 py-2 rounded-xl bg-white/5 border border-white/5 text-[11px] text-foreground/60 hover:text-indigo-400 hover:border-indigo-500/20 hover:bg-white/[0.08] transition-all cursor-pointer"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(inputValue);
              }}
              className="p-3 border-t border-white/5 bg-zinc-950 relative z-10 flex gap-2 flex-shrink-0"
            >
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask AI mentor... (Enter to send, Shift+Enter for newline)"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-foreground focus:outline-none focus:border-indigo-500/35 transition-colors placeholder:text-foreground/30 resize-none h-10 max-h-24 overflow-y-auto leading-relaxed scrollbar-none"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping}
                className="w-10 h-10 rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center flex-shrink-0 transition-colors shadow-lg shadow-indigo-500/25 cursor-pointer glow-accent"
              >
                <Send size={12} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
