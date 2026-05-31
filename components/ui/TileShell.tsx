import React from "react";
import { cn } from "@/lib/utils";

interface TileShellProps extends React.HTMLAttributes<HTMLDivElement> {
  withHover?: boolean;
  children: React.ReactNode;
}

export const TileShell = ({
  children,
  className,
  withHover = false,
  ...props
}: TileShellProps) => {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-6 relative overflow-hidden transition-all duration-300 shadow-[0_8px_32px_0_rgba(0,0,0,0.35),inset_0_1px_1px_rgba(255,255,255,0.05)]",
        withHover && "hover:border-indigo-500/30 hover:shadow-[0_0_30px_rgba(99,102,241,0.12),0_8px_32px_0_rgba(0,0,0,0.4)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
