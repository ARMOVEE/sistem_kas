import React from "react";

export interface DigitechLogoProps {
  className?: string;
  size?: number | string;
}

/**
 * Logo Vektor Geometris Resmi Digitech University
 * Berisi polygon pilar (#012061 / #2F5596) dan atap merah (#A40022 / #FE0002)
 */
export function DigitechLogo({ className = "", size = 36 }: DigitechLogoProps) {
  return (
    <svg
      viewBox="0 0 399 501"
      width={size}
      height={typeof size === "number" ? Math.round((size * 501) / 399) : undefined}
      className={`shrink-0 overflow-visible ${className}`.trim()}
      role="img"
      aria-label="Logo Digitech University"
    >
      <polygon fill="#012061" points="142,146 199.5,117 199.5,371 142,343" />
      <polygon fill="#2F5596" points="199.5,117 257,146 257,343 199.5,372" />
      <polygon fill="#012061" points="0,220 67,187 67,352 199.5,423 199.5,498 0,396" />
      <polygon fill="#2F5596" points="399,220 399,396 199.5,498 199.5,423 331,352 331,187" />
      <polygon fill="#A40022" points="199.5,2 0,104 0,181 199.5,78" />
      <polygon fill="#FE0002" points="199.5,2 399,104 399,181 199.5,78" />
    </svg>
  );
}

export default DigitechLogo;

