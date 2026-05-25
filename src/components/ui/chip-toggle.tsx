"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface ChipToggleProps {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}

export function ChipToggle({ active, onClick, children, className }: ChipToggleProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-sm transition-colors",
        active
          ? "border-primary bg-primary/10 text-primary"
          : "border-input hover:bg-accent",
        className
      )}
      aria-pressed={active}
    >
      {children}
    </button>
  );
}
