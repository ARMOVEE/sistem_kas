import { Skeleton } from "@/components/ui/Skeleton";

export default function RootLoading() {
  return (
    <div
      role="status"
      aria-label="Memuat halaman..."
      className="mx-auto flex min-h-screen w-full max-w-[1120px] flex-col gap-5 bg-neutral-25 p-6"
    >
      <Skeleton className="h-8 w-48 rounded-md" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Skeleton className="h-24 w-full rounded-lg" />
        <Skeleton className="h-24 w-full rounded-lg" />
        <Skeleton className="h-24 w-full rounded-lg" />
        <Skeleton className="h-24 w-full rounded-lg" />
      </div>
      <Skeleton className="h-64 w-full rounded-lg" />
    </div>
  );
}
