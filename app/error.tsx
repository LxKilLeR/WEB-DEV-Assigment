"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * error.tsx — Next.js error boundary for the dashboard route.
 * Must be a Client Component.
 */
export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center">
        <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle size={24} className="text-red-400" />
        </div>

        <h2 className="text-xl font-semibold text-foreground mb-2">
          Something went wrong
        </h2>
        <p className="text-sm text-foreground/50 mb-6 leading-relaxed">
          {error.message || "An unexpected error occurred loading your dashboard."}
        </p>

        {error.digest && (
          <p className="text-xs font-mono text-foreground/30 mb-6">
            Error ID: {error.digest}
          </p>
        )}

        <button
          id="btn-error-retry"
          onClick={reset}
          className="inline-flex items-center gap-2 bg-indigo-500 hover:bg-indigo-400 text-white font-medium py-2.5 px-5 rounded-xl text-sm transition-colors"
        >
          <RefreshCw size={14} />
          Try again
        </button>
      </div>
    </div>
  );
}
