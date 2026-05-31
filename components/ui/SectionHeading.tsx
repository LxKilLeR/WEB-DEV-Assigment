import React from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
}

export const SectionHeading = ({
  title,
  description,
  className,
  ...props
}: SectionHeadingProps) => {
  return (
    <div className={cn("mb-8 space-y-1", className)} {...props}>
      <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="text-sm text-foreground/50 md:text-base">
          {description}
        </p>
      )}
    </div>
  );
};
