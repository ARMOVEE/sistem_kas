import { CheckCircle2, AlertCircle } from "lucide-react";

interface StatusBadgeProps {
  status: "LUNAS" | "MENUNGGAK";
}

export function StatusBadge({ status }: StatusBadgeProps) {
  if (status === "LUNAS") {
    return (
      <span
        role="status"
        aria-label="Status pembayaran: Lunas"
        className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-1.5 text-xs font-extrabold tracking-wider text-emerald-700 shadow-md ring-1 ring-emerald-500/30"
      >
        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
        STATUS: LUNAS
      </span>
    );
  }

  return (
    <span
      role="status"
      aria-label="Status pembayaran: Menunggak"
      className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-1.5 text-xs font-extrabold tracking-wider text-rose-700 shadow-md ring-1 ring-rose-500/30"
    >
      <span className="h-2 w-2 animate-ping rounded-full bg-rose-500" />
      <AlertCircle className="h-4 w-4 text-rose-600" aria-hidden="true" />
      MENUNGGAK
    </span>
  );
}
