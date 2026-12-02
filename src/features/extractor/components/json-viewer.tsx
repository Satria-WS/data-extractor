import { CopyButton } from "@/components/shared/copy-button";

export function JsonViewer({
  value,
  filename = "extraction",
}: {
  value: unknown;
  filename?: string;
}) {
  const json = JSON.stringify(value, null, 2);

  return (
    <div className="overflow-hidden rounded-xl border bg-muted/20">
      <div className="flex items-center justify-between gap-3 border-b bg-muted/40 px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-red-400" />
            <span className="size-2.5 rounded-full bg-amber-400" />
            <span className="size-2.5 rounded-full bg-emerald-400" />
          </span>
          <span className="text-xs font-medium text-muted-foreground">
            {filename}.json
          </span>
        </div>
        <CopyButton value={json} label="Copy JSON" />
      </div>
      <pre className="max-h-[560px] overflow-auto p-4 text-xs leading-relaxed">
        <code>{json}</code>
      </pre>
    </div>
  );
}
