import React from "react";

interface LogoMarkProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  className?: string;
}

/**
 * Komponen LogoMark sesuai komponen FigCraft (D2 & D3/D4):
 * Kotak navy brand.600 (#012061) 32x32 px dengan sudut radius.sm (6px)
 * dan aksen titik merah identitas red.500 (#FE0002) di tengah.
 */
export function LogoMark({ size = 32, className = "", ...props }: LogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`.trim()}
      aria-label="Lambang Kas Kelas Digitech University"
      {...props}
    >
      <rect width="32" height="32" rx="6" fill="#012061" />
      <circle cx="16" cy="16" r="4" fill="#FE0002" />
    </svg>
  );
}

export default LogoMark;
