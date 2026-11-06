import React from "react";

interface LogoMarkProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  className?: string;
}

/**
 * Komponen Lambang Resmi Digitech University.
 * Berdasarkan DESAIN.md bab 2 (Warna Hex & Aturan Dua Warna):
 * - Atap kiri: red.700 (#A40022)
 * - Atap kanan: red.500 (#FE0002)
 * - Pilar & badan kiri: brand.600 (#012061)
 * - Sisi badan kanan: brand.500 (#2F5596)
 */
export function LogoMark({ size = 32, className = "", ...props }: LogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-label="Lambang Digitech University"
      {...props}
    >
      {/* Atap Heksagon Kiri (Red 700) */}
      <path
        d="M50 8L12 32L50 56V8Z"
        fill="#A40022"
      />
      {/* Atap Heksagon Kanan (Red 500) */}
      <path
        d="M50 8L88 32L50 56V8Z"
        fill="#FE0002"
      />
      {/* Badan / Pilar Kiri (Brand 600 - Biru Tua) */}
      <path
        d="M12 38V82L50 106V58L12 38Z"
        fill="#012061"
      />
      {/* Badan / Pilar Kanan (Brand 500 - Biru Terang) */}
      <path
        d="M88 38V82L50 106V58L88 38Z"
        fill="#2F5596"
      />
      {/* Detail Segitiga / Struktur Pusat */}
      <path
        d="M50 58L28 72V92L50 80L72 92V72L50 58Z"
        fill="#FFFFFF"
        opacity="0.9"
      />
      <path
        d="M50 63L36 72L50 81L64 72L50 63Z"
        fill="#012061"
      />
    </svg>
  );
}

export default LogoMark;
