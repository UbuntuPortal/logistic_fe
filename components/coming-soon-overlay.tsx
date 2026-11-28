import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComingSoonOverlayProps {
  title: string;
  description: string;
  icon: LucideIcon;
  colorScheme?: "blue" | "green" | "purple" | "orange";
  className?: string;
}

export function ComingSoonOverlay({
  title,
  description,
  icon: Icon,
  colorScheme = "blue",
  className,
}: ComingSoonOverlayProps) {
  const colors = {
    blue: {
      bg: "bg-blue-600",
      text: "text-blue-600",
      gradient: "from-blue-600",
      ring: "group-hover:ring-blue-500",
    },
    green: {
      bg: "bg-emerald-600",
      text: "text-emerald-600",
      gradient: "from-emerald-600",
      ring: "group-hover:ring-emerald-500",
    },
    purple: {
      bg: "bg-violet-600",
      text: "text-violet-600",
      gradient: "from-violet-600",
      ring: "group-hover:ring-violet-500",
    },
    orange: {
      bg: "bg-orange-600",
      text: "text-orange-600",
      gradient: "from-orange-600",
      ring: "group-hover:ring-orange-500",
    },
  };

  const scheme = colors[colorScheme];

  return (
    <div
      className={cn(
        "absolute inset-0 z-40 flex items-center justify-center p-4",
        className
      )}
    >
      {/* Backdrop with blur and subtle gradient */}
      <div
        className="absolute inset-0 bg-white/40 backdrop-blur-sm transition-all duration-700 dark:bg-slate-900/60"
        aria-hidden="true"
      />

      {/* Main Card */}
      <div className="relative z-50 w-full max-w-lg transform-gpu overflow-hidden rounded-3xl border border-white/20 bg-white/80 p-8 text-center shadow-2xl backdrop-blur-xl transition-all duration-500 hover:scale-[1.02] dark:border-white/10 dark:bg-slate-900/80 md:p-12">
        {/* Decorative background elements inside card */}
        <div className="absolute -left-16 -top-16 h-40 w-40 rounded-full bg-gradient-to-br from-white/40 to-transparent blur-2xl dark:from-white/10" />
        <div
          className={`absolute -bottom-16 -right-16 h-40 w-40 rounded-full bg-gradient-to-tl ${scheme.gradient}/20 to-transparent blur-3xl`}
        />

        {/* Icon Container */}
        <div className="group relative mb-8 flex items-center justify-center">
          <div className="relative">
            {/* Pulsing ring effect */}
            <div
              className={`absolute -inset-4 animate-[spin_8s_linear_infinite] rounded-full bg-gradient-to-r ${scheme.gradient}/20 to-transparent opacity-70 blur-sm`}
            />
            <div
              className={`absolute -inset-1 rounded-full bg-gradient-to-tr ${scheme.gradient}/30 to-white/50 opacity-40`}
            />

            <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-xl ring-1 ring-black/5 transition-all duration-500 dark:bg-slate-800 dark:ring-white/10">
              <Icon
                className={`h-10 w-10 ${scheme.text} transition-transform duration-700 group-hover:rotate-12 group-hover:scale-110`}
                strokeWidth={1.5}
              />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="relative space-y-4">
          <h2 className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-600 bg-clip-text text-3xl font-bold tracking-tight text-transparent dark:from-white dark:via-gray-100 dark:to-gray-400">
            {title}
          </h2>

          <p className="mx-auto max-w-sm text-base leading-relaxed text-gray-600 dark:text-gray-300">
            {description}
          </p>
        </div>

        {/* Loading Indicator */}
        <div className="mt-10 flex flex-col items-center justify-center gap-3">
          <div className="relative h-1.5 w-48 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-800">
            <div
              className={`absolute inset-y-0 left-0 w-1/3 animate-[shimmer_2s_infinite] rounded-full bg-gradient-to-r ${scheme.gradient} to-transparent`}
            />
          </div>
          <span className="text-xs font-medium uppercase tracking-widest text-gray-400 dark:text-gray-500">
            Coming Soon
          </span>
        </div>
      </div>
    </div>
  );
}
