import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  variant?: "default" | "sm" | "inset";
  hoverable?: boolean;
}

export function Card({
  children,
  className = "",
  variant = "default",
  hoverable = false,
  ...props
}: CardProps) {
  const baseClass =
    variant === "sm"
      ? "neu-card-sm"
      : variant === "inset"
        ? "neu-inset"
        : "neu-card";

  const hoverClass = hoverable ? "neu-card-hover" : "";

  return (
    <div
      className={`${baseClass} ${hoverClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
