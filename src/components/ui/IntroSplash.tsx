"use client";

import { useEffect, useState, useCallback } from "react";

/**
 * Event name untuk memicu pemutaran ulang intro dari mana saja
 */
export const INTRO_REPLAY_EVENT = "play-digitech-intro";

/**
 * Fungsi helper untuk memutar ulang animasi intro logo secara langsung tanpa reload
 */
export function replayDigitechIntro() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(INTRO_REPLAY_EVENT));
  }
}

/**
 * Komponen intro splash screen animasi logo Digitech University.
 * Muncul saat web dimuat atau saat diputar ulang melalui tombol/fungsi.
 */
export function IntroSplash() {
  const [mounted, setMounted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const startAnimation = useCallback(() => {
    setIsDone(false);
    setIsFadingOut(false);
    setIsPlaying(false);

    // Force reflow agar animasi CSS dapat dimulai ulang dari awal
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsPlaying(true);
      });
    });
  }, []);

  const dismiss = useCallback(() => {
    setIsFadingOut(true);
    const unmountTimer = setTimeout(() => {
      setIsDone(true);
      setIsPlaying(false);
    }, 500);
    return () => clearTimeout(unmountTimer);
  }, []);

  // Pasang listener pemutaran ulang dan jalankan animasi pertama kali saat dimuat
  useEffect(() => {
    setMounted(true);

    const handleReplay = () => {
      startAnimation();
    };

    window.addEventListener(INTRO_REPLAY_EVENT, handleReplay);
    (window as unknown as { replayDigitechIntro?: () => void }).replayDigitechIntro = handleReplay;

    // Putar animasi saat pertama kali web dimuat
    startAnimation();

    return () => {
      window.removeEventListener(INTRO_REPLAY_EVENT, handleReplay);
    };
  }, [startAnimation]);

  // Kelola timer auto-dismiss dan tombol Escape
  useEffect(() => {
    if (!isPlaying || isFadingOut || isDone) return;

    // Aksesibilitas prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      const timer = setTimeout(() => {
        dismiss();
      }, 700);
      return () => clearTimeout(timer);
    }

    // Auto dismiss setelah animasi selesai (~2.9 detik)
    const fadeTimer = setTimeout(() => {
      dismiss();
    }, 2900);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dismiss();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(fadeTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPlaying, isFadingOut, isDone, dismiss]);

  if (!mounted || isDone) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Animasi Pembuka Logo Digitech University"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F7F9FC] dark:bg-[#0B1426] select-none transition-all duration-500 ease-out ${
        isFadingOut
          ? "opacity-0 scale-[1.02] pointer-events-none"
          : "opacity-100 scale-100 pointer-events-auto"
      }`}
    >
      {/* Tombol aksi: Ulangi animasi dan Lewati */}
      <div className="absolute top-5 right-5 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={startAnimation}
          aria-label="Ulangi animasi"
          className="text-xs font-semibold px-3 py-1.5 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white/90 dark:bg-neutral-800/90 text-neutral-700 dark:text-neutral-200 hover:text-neutral-900 dark:hover:text-white shadow-xs hover:border-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 transition-colors cursor-pointer"
        >
          Ulangi animasi
        </button>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Lewati intro"
          className="text-xs font-semibold px-3.5 py-1.5 rounded-full border border-brand-600 bg-brand-600 text-white hover:bg-brand-700 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 transition-colors cursor-pointer"
        >
          Lewati
        </button>
      </div>

      {/* Panggung Animasi Utama */}
      <div
        className={`flex flex-col items-center justify-center gap-7 px-6 text-center ${
          isPlaying ? "intro-play" : ""
        }`}
      >
        {/* Tile & SVG Logo Digitech */}
        <div className="rounded-3xl p-6 sm:p-7 grid place-items-center bg-transparent dark:bg-white/5">
          <svg
            viewBox="0 0 399 501"
            className="w-28 sm:w-36 md:w-44 h-auto block overflow-visible"
            role="img"
            aria-label="Logo Digitech University"
          >
            <defs>
              <clipPath id="digitech-intro-clip">
                <polygon points="142,146 199.5,117 199.5,371 142,343" />
                <polygon points="199.5,117 257,146 257,343 199.5,372" />
                <polygon points="0,220 67,187 67,352 199.5,423 199.5,498 0,396" />
                <polygon points="399,220 399,396 199.5,498 199.5,423 331,352 331,187" />
                <polygon points="199.5,2 0,104 0,181 199.5,78" />
                <polygon points="199.5,2 399,104 399,181 199.5,78" />
              </clipPath>
              <linearGradient
                id="digitech-intro-sheen"
                x1="0"
                x2="1"
                y1="0"
                y2="0"
              >
                <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.55" />
                <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Pilar Tengah */}
            <polygon
              className="intro-p intro-pillar"
              fill="#012061"
              points="142,146 199.5,117 199.5,371 142,343"
            />
            <polygon
              className="intro-p intro-pillar intro-pillar-r"
              fill="#2F5596"
              points="199.5,117 257,146 257,343 199.5,372"
            />

            {/* Badan Kiri & Kanan */}
            <polygon
              className="intro-p intro-body-l"
              fill="#012061"
              points="0,220 67,187 67,352 199.5,423 199.5,498 0,396"
            />
            <polygon
              className="intro-p intro-body-r"
              fill="#2F5596"
              points="399,220 399,396 199.5,498 199.5,423 331,352 331,187"
            />

            {/* Atap Merah Kiri & Kanan */}
            <polygon
              className="intro-p intro-roof-l"
              fill="#A40022"
              points="199.5,2 0,104 0,181 199.5,78"
            />
            <polygon
              className="intro-p intro-roof-r"
              fill="#FE0002"
              points="199.5,2 399,104 399,181 199.5,78"
            />

            {/* Kilatan Cahaya Sheen */}
            <g clipPath="url(#digitech-intro-clip)" aria-hidden="true">
              <g style={{ transform: "skewX(-18deg)" }}>
                <rect
                  className="intro-sheen"
                  x="-220"
                  y="-20"
                  width="130"
                  height="560"
                  fill="url(#digitech-intro-sheen)"
                />
              </g>
            </g>
          </svg>
        </div>

        {/* Brand Text */}
        <div className="flex flex-col items-center">
          <h1 className="intro-word text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#012061] dark:text-[#F2F5FA] leading-tight m-0">
            Kas Kelas
          </h1>
          <p className="intro-sub text-sm sm:text-base font-medium text-[#667085] dark:text-[#9AA6BC] mt-2 mb-0">
            Digitech University
          </p>
        </div>
      </div>
    </div>
  );
}

export default IntroSplash;
