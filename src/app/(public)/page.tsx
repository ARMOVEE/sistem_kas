import Link from "next/link";
import { StatusForm, PublicViewState } from "@/components/public/StatusForm";
import { LogoMark } from "@/components/ui/LogoMark";
import { checkStatus } from "./actions";
import { getAllStudents } from "@/lib/supabase/repository";
import { COPY } from "@/lib/copy";

export const dynamic = "force-dynamic";

interface PublicPageProps {
  searchParams?: Promise<{ state?: string }>;
}

const VALID_STATES: PublicViewState[] = [
  "home",
  "lunas",
  "menunggak",
  "not-found",
  "rate-limit",
];

export default async function PublicStatusPage({ searchParams }: PublicPageProps) {
  const [allStudents, resolvedParams] = await Promise.all([
    getAllStudents(),
    searchParams ? searchParams : Promise.resolve({ state: undefined }),
  ]);

  const studentOptions = allStudents
    .filter((s) => s.is_active)
    .map((s) => ({
      id: s.id,
      nim: s.nim,
      full_name: s.full_name,
    }));

  const rawState = resolvedParams?.state as PublicViewState | undefined;
  const initialState: PublicViewState =
    rawState && VALID_STATES.includes(rawState) ? rawState : "home";

  return (
    <div className="flex min-h-screen flex-col bg-neutral-25 text-neutral-900">
      {/* Header App Bar */}
      <header className="h-14 md:h-16 border-b border-neutral-200 bg-neutral-0">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-4 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-sm"
          >
            <LogoMark size={32} />
            <span className="text-base font-semibold text-neutral-900">
              {COPY.app.shortTitle}
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <span className="text-xs md:text-sm text-neutral-500">
              Digitech University
            </span>
            <Link
              href="/admin/login"
              className="text-xs md:text-sm font-medium text-brand-600 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-sm"
            >
              Bendahara
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col items-center justify-start md:justify-center px-4 py-8 sm:px-8 md:py-16">
        <StatusForm
          key={initialState}
          students={studentOptions}
          onCheckStatus={checkStatus}
          initialState={initialState}
        />
      </main>
    </div>
  );
}
