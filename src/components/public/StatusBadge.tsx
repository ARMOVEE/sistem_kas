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
        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1.5 text-sm font-bold text-emerald-800 ring-1 ring-inset ring-emerald-600/30"
      >
        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
        LUNAS
      </span>
    );
  }

  return (
    <span
      role="status"
      aria-label="Status pembayaran: Menunggak"
      className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3.5 py-1.5 text-sm font-bold text-rose-800 ring-1 ring-inset ring-rose-600/30"
    >
      <AlertCircle className="h-4 w-4 text-rose-600" aria-hidden="true" />
      MENUNGGAK
    </span>
  );
}

