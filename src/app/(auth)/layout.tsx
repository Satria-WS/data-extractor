import type { Metadata } from "next";
import { Logo } from "@/components/shared/logo";

export const metadata: Metadata = {
  title: "Account",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="relative flex min-h-svh flex-1 items-center justify-center overflow-hidden bg-muted/30 px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:48px_48px] opacity-40"
      />
      <div className="relative flex w-full max-w-md flex-col items-center gap-6">
        <Logo />
        {children}
        <p className="text-center text-xs text-muted-foreground">
          Structura AI · Deterministic extraction with Gemini structured outputs
          and Zod validation.
        </p>
      </div>
    </main>
  );
}
