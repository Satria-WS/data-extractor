import { ArrowUpRight, Circle, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Recommendation } from "../schemas/recommendation-schema";

const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 } as const;

const priorityStyles = {
  HIGH: "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300",
  MEDIUM:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300",
  LOW: "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/60 dark:bg-sky-950/30 dark:text-sky-300",
} as const;

export function ActionRecommendations({
  recommendations,
}: {
  recommendations: Recommendation[];
}) {
  const sorted = [...recommendations].sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority],
  );

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <ArrowUpRight className="size-4" />
          Recommended next actions
        </CardTitle>
        <Badge variant="outline">{sorted.length}</Badge>
      </CardHeader>
      <CardContent>
        {sorted.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No follow-up actions were recommended.
          </p>
        ) : (
          <ol className="space-y-3">
            {sorted.map((recommendation, index) => (
              <li
                key={`${recommendation.priority}-${index}`}
                className="rounded-lg border p-4"
              >
                <div className="flex flex-wrap items-start gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                      priorityStyles[recommendation.priority],
                    )}
                  >
                    {recommendation.priority}
                  </span>
                  <p className="min-w-0 flex-1 text-sm font-medium">
                    {recommendation.action}
                  </p>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {recommendation.rationale}
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                  {recommendation.suggestedOwner ? (
                    <>
                      <User className="size-3.5" />
                      {recommendation.suggestedOwner}
                    </>
                  ) : (
                    <>
                      <Circle className="size-3" />
                      Unassigned
                    </>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
