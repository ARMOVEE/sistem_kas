import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  variant?: "default" | "elevated" | "subtle" | "sm" | "inset";
  padding?: "none" | "sm" | "md" | "lg";
}

/**
 * Komponen Card minimalis sesuai DESAIN.md bab 4 & bab 6.
 * Tanpa gradien dekoratif atau bayangan berlebihan.
 * Default: latar neutral.0, border 1px neutral.200, radius 16px (rounded-lg).
 */
export function Card({
  children,
  className = "",
  variant = "default",
  padding = "md",
  ...props
}: CardProps) {
  const variantClasses = {
    default: "bg-neutral-0 border border-neutral-200 shadow-none",
    elevated: "bg-neutral-0 border border-neutral-200 shadow-elevated",
    subtle: "bg-neutral-25 border border-neutral-200 shadow-none",
    sm: "bg-neutral-0 border border-neutral-200 shadow-none",
    inset: "bg-neutral-25 border border-neutral-200 shadow-none",
  }[variant];

  const paddingClasses = {
    none: "p-0",
    sm: "p-3 md:p-4",
    md: "p-4 md:p-6",
    lg: "p-6 md:p-8",
  }[padding];

  return (
    <div
      className={`rounded-lg transition-colors ${variantClasses} ${paddingClasses} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
