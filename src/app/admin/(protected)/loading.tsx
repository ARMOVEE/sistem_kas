import { Loader } from "@/components/ui/Loader";

export default function AdminProtectedLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <Loader label="Memuat data bendahara..." />
    </div>
  );
}

