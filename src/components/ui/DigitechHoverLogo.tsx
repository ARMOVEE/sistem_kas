"use client";

import { useState, useCallback, useRef } from "react";

export interface DigitechHoverLogoProps {
  size?: number;
  showText?: boolean;
  textClassName?: string;
  className?: string;
}

/**
 * Komponen Logo Digitech University interaktif.
 * Tampil statis tanpa animasi secara default.
 * Animasi intro (pilar, badan, atap, dan kilatan cahaya) HANYA muncul
 * saat disentuh kursor (hover) atau di-tap pada layar sentuh.
 */
export function DigitechHoverLogo({
  size = 22,
  showText = true,
  textClassName = "",
  className = "",
}: DigitechHoverLogoProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const handleTriggerAnimation = useCallback(() => {
    // Bersihkan timer sebelumnya jika ada hover bertubi-tubi
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    // Reset dan mulai ulang animasi
    setIsAnimating(false);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsAnimating(true);
        // Durasi total animasi adalah ~1.5 detik
        timerRef.current = setTimeout(() => {
          setIsAnimating(false);
        }, 1500);
      });
    });
  }, []);

  return (
    <div
      onMouseEnter={handleTriggerAnimation}
      onTouchStart={handleTriggerAnimation}
      className={`hover-logo-group inline-flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer select-none group ${
        isAnimating ? "animating" : ""
      } ${className}`.trim()}
      title="Sentuh untuk melihat animasi logo Digitech University"
    >
      <svg
        viewBox="0 0 399 501"
        width={size}
        height={Math.round((size * 501) / 399)}
        className="shrink-0 overflow-visible"
        role="img"
        aria-label="Logo Digitech University"
      >
        <defs>
          <clipPath id="digitech-hover-clip">
            <polygon points="142,146 199.5,117 199.5,371 142,343" />
            <polygon points="199.5,117 257,146 257,343 199.5,372" />
            <polygon points="0,220 67,187 67,352 199.5,423 199.5,498 0,396" />
            <polygon points="399,220 399,396 199.5,498 199.5,423 331,352 331,187" />
            <polygon points="199.5,2 0,104 0,181 199.5,78" />
            <polygon points="199.5,2 399,104 399,181 199.5,78" />
          </clipPath>
          <linearGradient
            id="digitech-hover-sheen"
            x1="0"
            x2="1"
            y1="0"
            y2="0"
          >
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.6" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Pilar Tengah */}
        <polygon
          className="hover-p hover-pillar"
          fill="#012061"
          points="142,146 199.5,117 199.5,371 142,343"
        />
        <polygon
          className="hover-p hover-pillar hover-pillar-r"
          fill="#2F5596"
          points="199.5,117 257,146 257,343 199.5,372"
        />

        {/* Badan Kiri & Kanan */}
        <polygon
          className="hover-p hover-body-l"
          fill="#012061"
          points="0,220 67,187 67,352 199.5,423 199.5,498 0,396"
        />
        <polygon
          className="hover-p hover-body-r"
          fill="#2F5596"
          points="399,220 399,396 199.5,498 199.5,423 331,352 331,187"
        />

        {/* Atap Merah Kiri & Kanan */}
        <polygon
          className="hover-p hover-roof-l"
          fill="#A40022"
          points="199.5,2 0,104 0,181 199.5,78"
        />
        <polygon
          className="hover-p hover-roof-r"
          fill="#FE0002"
          points="199.5,2 399,104 399,181 199.5,78"
        />

        {/* Kilatan Cahaya (Hanya jalan saat disentuh kursor) */}
        <g clipPath="url(#digitech-hover-clip)" aria-hidden="true">
          <g style={{ transform: "skewX(-18deg)" }}>
            <rect
              className="hover-sheen"
              x="-220"
              y="-20"
              width="130"
              height="560"
              fill="url(#digitech-hover-sheen)"
            />
          </g>
        </g>
      </svg>

      {showText && (
        <span
          className={`text-xs md:text-sm font-semibold text-neutral-700 group-hover:text-brand-700 transition-colors ${textClassName}`.trim()}
        >
          Digitech University
        </span>
      )}
    </div>
  );
}

export default DigitechHoverLogo;

