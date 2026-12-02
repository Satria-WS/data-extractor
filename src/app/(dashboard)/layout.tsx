import { Suspense } from "react";
import { Logo } from "@/components/shared/logo";
import { DashboardSkeleton } from "@/components/shared/dashboard-skeleton";
import { SidebarNav } from "@/components/shared/sidebar-nav";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { requireSession } from "@/lib/auth";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}

async function DashboardShell({ children }: { children: React.ReactNode }) {
  const session = await requireSession();

  return (
    <div className="flex min-h-svh flex-1 bg-background">
      <aside className="hidden w-64 shrink-0 flex-col border-r bg-sidebar px-4 py-5 lg:flex">
        <Logo className="px-2" />
        <div className="mt-8">
          <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Workspace
          </p>
          <SidebarNav />
        </div>
        <div className="mt-auto rounded-lg border bg-background/60 p-3 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">Deterministic output</p>
          <p className="mt-1 leading-relaxed">
            Gemini structured outputs plus Zod validation and one automatic
            repair turn.
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b px-4 lg:px-6">
          <div className="lg:hidden">
            <Logo compact />
          </div>
          <div className="min-w-0 flex-1 overflow-x-auto lg:hidden">
            <SidebarNav horizontal />
          </div>
          <div className="ml-auto flex min-w-0 items-center gap-2">
            <span
              className="hidden max-w-56 truncate text-sm text-muted-foreground sm:block"
              title={session.user.email}
            >
              {session.user.email}
            </span>
            <LogoutButton />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
