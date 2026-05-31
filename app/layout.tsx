import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Sidebar } from "@/components/ui/Sidebar";
import { ClientLayoutShell } from "@/components/layout/ClientLayoutShell";
import { AIAssistant } from "@/components/dashboard/AIAssistant";
import "./globals.css";

import { headers } from "next/headers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LearnOS — Premium Student Workspace",
  description: "Next-generation learning dashboard and AI productivity environment.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const isAuthenticated = headersList.get("x-user-authenticated") === "true";
  const pathname = headersList.get("x-pathname") || "";
  const isAuthRoute = pathname.startsWith("/auth/");

  const showDashboardLayout = isAuthenticated && !isAuthRoute;

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      {showDashboardLayout ? (
        <body className="h-screen overflow-hidden flex bg-background text-foreground selection:bg-indigo-500/30">
          <Sidebar />
          <ClientLayoutShell>
            {children}
          </ClientLayoutShell>
          <AIAssistant />
        </body>
      ) : (
        <body className="h-screen overflow-hidden bg-background text-foreground selection:bg-indigo-500/30">
          {children}
        </body>
      )}
    </html>
  );
}
