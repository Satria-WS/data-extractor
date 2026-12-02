import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Braces,
  CheckCircle2,
  FileJson,
  History,
  Layers,
  ListChecks,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Logo } from "@/components/shared/logo";

export const metadata: Metadata = {
  title: "Deterministic data extraction",
};

const features = [
  {
    icon: Braces,
    title: "Strict JSON, not prose",
    description:
      "Gemini structured outputs are validated with Zod. One self-healing repair turn fixes malformed fields before anything is saved.",
  },
  {
    icon: ListChecks,
    title: "Actions, not just data",
    description:
      "Every extraction returns prioritized next steps with a rationale and suggested owner, plus a self-reported confidence score.",
  },
  {
    icon: History,
    title: "Observable by default",
    description:
      "Latency, token usage, status, and confidence are stored for every run. Reopen any record, copy the JSON, or export CSV.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/register">
                Get started
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden border-b">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--muted),transparent_60%)]"
          />
          <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-24">
            <div>
              <Badge variant="outline" className="gap-1.5">
                <Sparkles className="size-3.5" />
                Gemini structured outputs · Zod validation · TanStack Query
              </Badge>
              <h1 className="mt-5 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
                Turn messy documents into{" "}
                <span className="text-muted-foreground">
                  validated data and next actions.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
                Structura AI extracts invoices, meeting notes, technical specs,
                and custom templates into deterministic JSON — then tells you
                what to do next.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href="/register">
                    Start extracting
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/login">Sign in</Link>
                </Button>
              </div>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-emerald-500" />
                  No fabricated values
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5 text-emerald-500" />
                  User-scoped history
                </span>
                <span className="flex items-center gap-1.5">
                  <Zap className="size-3.5 text-emerald-500" />
                  Latency + token metrics
                </span>
              </div>
            </div>

            <Card className="overflow-hidden shadow-xl">
              <CardHeader className="border-b bg-muted/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileJson className="size-4" />
                    <CardTitle className="text-sm">Validated output</CardTitle>
                  </div>
                  <Badge variant="secondary">SUCCESS</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 p-5">
                <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-4 text-[11px] leading-relaxed text-zinc-100">
                  <code>{`{
  "vendorName": "Northstar Component Supply",
  "invoiceNumber": "NS-88421",
  "grandTotal": 979.66,
  "currency": "USD",
  "paymentTerms": "Net 30",
  "lineItems": [
    { "description": "M3 hex standoffs", "total": 105 },
    { "description": "6mm aluminum plate", "total": 462 }
  ],
  "recommendations": [
    {
      "priority": "HIGH",
      "action": "Schedule payment before April 13",
      "rationale": "Net 30 terms expire on the due date",
      "suggestedOwner": "Finance"
    }
  ],
  "confidenceScore": 0.96
}`}</code>
                </pre>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg border p-2">
                    <p className="font-semibold">842 ms</p>
                    <p className="text-muted-foreground">latency</p>
                  </div>
                  <div className="rounded-lg border p-2">
                    <p className="font-semibold">1,204</p>
                    <p className="text-muted-foreground">tokens</p>
                  </div>
                  <div className="rounded-lg border p-2">
                    <p className="font-semibold">96%</p>
                    <p className="text-muted-foreground">confidence</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-4 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title}>
                  <CardHeader>
                    <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
                      <Icon className="size-4" />
                    </div>
                    <CardTitle className="text-base">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-6 text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="border-y bg-muted/20">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
            <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
              <div>
                <Badge variant="outline">Three steps</Badge>
                <h2 className="mt-4 text-2xl font-semibold tracking-tight">
                  From raw text to an auditable record
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Built for invoices, meeting notes, specs, and custom schemas.
                </p>
              </div>
              <ol className="grid gap-3">
                {[
                  "Choose a preset or build a custom template.",
                  "Paste the source and run the extraction.",
                  "Inspect the table, copy JSON, export CSV, and act on priorities.",
                ].map((step, index) => (
                  <li
                    key={step}
                    className="flex items-start gap-3 rounded-lg border bg-background p-4"
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                      {index + 1}
                    </span>
                    <span className="text-sm">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2">
            <Logo compact />
            <span>Structura AI</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Layers className="size-3.5" />
              Presets + custom templates
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-3.5" />
              Server-side secrets
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
