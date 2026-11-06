import React from "react";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

/**
 * Skeleton loading placeholder according to DESAIN.md bab 6:
 * - Neutral.100 background.
 * - Soft pulse animation respecting prefers-reduced-motion.
 */
export function Skeleton({ className = "", ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-neutral-100 ${className}`.trim()}
      {...props}
    />
  );
}

export default Skeleton;

