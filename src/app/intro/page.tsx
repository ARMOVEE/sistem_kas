"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";

export default function IntroViewerPage() {
  const [isPlaying, setIsPlaying] = useState(false);

  const playAnimation = useCallback(() => {
    setIsPlaying(false);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsPlaying(true);
      });
    });
  }, []);

  useEffect(() => {
    playAnimation();
  }, [playAnimation]);

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-[#F7F9FC] dark:bg-[#0B1426] text-[#012061] dark:text-[#F2F5FA] p-6 select-none overflow-hidden">
      {/* Link Kembali di pojok kiri atas */}
      <div className="fixed top-5 left-5 z-20">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white/90 dark:bg-neutral-800/90 text-neutral-700 dark:text-neutral-200 hover:text-brand-600 dark:hover:text-white shadow-xs transition-colors"
        >
          <span>← Kembali ke Beranda</span>
        </Link>
      </div>

      {/* Panggung Animasi */}
      <main
        className={`flex flex-col items-center justify-center gap-7 text-center ${
          isPlaying ? "intro-play" : ""
        }`}
      >
        <div className="rounded-3xl p-7 grid place-items-center bg-transparent dark:bg-white/5">
          <svg
            viewBox="0 0 399 501"
            className="w-32 sm:w-40 md:w-48 h-auto block overflow-visible"
            role="img"
            aria-label="Logo Digitech University"
          >
            <defs>
              <clipPath id="page-intro-clip">
                <polygon points="142,146 199.5,117 199.5,371 142,343" />
                <polygon points="199.5,117 257,146 257,343 199.5,372" />
                <polygon points="0,220 67,187 67,352 199.5,423 199.5,498 0,396" />
                <polygon points="399,220 399,396 199.5,498 199.5,423 331,352 331,187" />
                <polygon points="199.5,2 0,104 0,181 199.5,78" />
                <polygon points="199.5,2 399,104 399,181 199.5,78" />
              </clipPath>
              <linearGradient
                id="page-intro-sheen"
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

            {/* Pilar */}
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

            {/* Badan */}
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

            {/* Atap */}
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

            {/* Sheen */}
            <g clipPath="url(#page-intro-clip)" aria-hidden="true">
              <g style={{ transform: "skewX(-18deg)" }}>
                <rect
                  className="intro-sheen"
                  x="-220"
                  y="-20"
                  width="130"
                  height="560"
                  fill="url(#page-intro-sheen)"
                />
              </g>
            </g>
          </svg>
        </div>

        <div className="flex flex-col items-center">
          <h1 className="intro-word text-3xl sm:text-4xl font-bold tracking-tight text-[#012061] dark:text-[#F2F5FA] leading-tight m-0">
            Kas Kelas
          </h1>
          <p className="intro-sub text-sm sm:text-base font-medium text-[#667085] dark:text-[#9AA6BC] mt-2 mb-0">
            Digitech University
          </p>
        </div>
      </main>

      {/* Kontrol Tombol Ulangi di bagian bawah layar */}
      <div className="fixed bottom-6 left-0 right-0 z-20 flex items-center justify-center gap-3 px-4">
        <button
          id="replay"
          type="button"
          onClick={playAnimation}
          className="h-11 px-6 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-[#012061] dark:text-white font-semibold text-sm shadow-xs hover:border-[#858FA3] focus-visible:outline-2 focus-visible:outline-[#2F5596] focus-visible:outline-offset-2 transition-colors cursor-pointer"
        >
          Ulangi animasi
        </button>
      </div>
    </div>
  );
}
