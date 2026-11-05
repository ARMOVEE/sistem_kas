import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  variant?: "default" | "sm" | "inset";
}

export function Card({
  children,
  className = "",
  variant = "default",
  ...props
}: CardProps) {
  const baseClass =
    variant === "sm"
      ? "neu-card-sm"
      : variant === "inset"
        ? "neu-inset"
        : "neu-card";

  return (
    <div className={`${baseClass} ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export default Card;
