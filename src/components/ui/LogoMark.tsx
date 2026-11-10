import React from "react";
import Image from "next/image";

export interface LogoMarkProps {
  size?: number;
  className?: string;
}

/**
 * Komponen LogoMark menggunakan gambar logo resmi yang diberikan pengguna
 * disimpan di public/brand/logo-mark.png.
 */
export function LogoMark({ size = 36, className = "" }: LogoMarkProps) {
  return (
    <Image
      src="/brand/logo-mark.png"
      alt="Logo C3.25 Manajemen"
      width={size}
      height={size}
      priority
      style={{ width: "auto", height: "auto" }}
      className={`shrink-0 object-contain rounded-full ${className}`.trim()}
    />
  );
}

export default LogoMark;
