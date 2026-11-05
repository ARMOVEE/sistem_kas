import { Loader } from "@/components/ui/Loader";

export default function RootLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <Loader label="Memuat halaman..." />
    </div>
  );
}

