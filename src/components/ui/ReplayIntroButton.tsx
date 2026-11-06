"use client";

import { replayDigitechIntro } from "./IntroSplash";

export interface ReplayIntroButtonProps {
  className?: string;
  variant?: "pill" | "text" | "icon";
}

export function ReplayIntroButton({
  className = "",
  variant = "pill",
}: ReplayIntroButtonProps) {
  if (variant === "text") {
    return (
      <button
        type="button"
        onClick={() => replayDigitechIntro()}
        title="Putar animasi intro logo"
        className={`text-xs md:text-sm font-medium text-neutral-500 hover:text-brand-600 transition-colors cursor-pointer ${className}`.trim()}
      >
        Intro Logo
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => replayDigitechIntro()}
      title="Putar animasi intro logo Digitech"
      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border border-neutral-200 dark:border-neutral-700 bg-white/80 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300 hover:text-brand-600 hover:border-brand-300 transition-all cursor-pointer shadow-2xs ${className}`.trim()}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
      <span>Intro Logo</span>
    </button>
  );
}

export default ReplayIntroButton;
