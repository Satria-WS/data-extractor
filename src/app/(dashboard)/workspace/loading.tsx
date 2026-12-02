import { Skeleton } from "@/components/ui/skeleton";

export default function WorkspaceLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-6 w-64" />
      <Skeleton className="h-10 w-80 max-w-full" />
      <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <Skeleton className="h-[560px] w-full" />
        <Skeleton className="h-[420px] w-full" />
      </div>
    </div>
  );
}
