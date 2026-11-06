import Link from "next/link";
import { LogoMark } from "@/components/ui/LogoMark";
import { ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-neutral-25 px-4 text-center">
      <div className="w-full max-w-md rounded-lg border border-neutral-200 bg-neutral-0 p-7">
        <div className="flex items-center justify-center gap-2.5">
          <LogoMark size={36} />
          <span className="text-base font-semibold tracking-tight text-neutral-900">
            Kas Kelas
          </span>
        </div>
        <h1 className="mt-5 text-xl font-semibold tracking-tight text-neutral-900">
          404: Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Halaman yang Anda cari tidak tersedia atau telah dipindahkan.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-md bg-brand-600 px-4 text-sm font-semibold text-neutral-0 transition-colors hover:bg-brand-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke beranda</span>
        </Link>
      </div>
    </main>
  );
}
