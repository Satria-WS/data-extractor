"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  History,
  Trash2,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import {
  formatCompactNumber,
  formatDate,
  formatLatency,
  formatPercent,
} from "@/lib/utils";
import { useDeleteRecord } from "../hooks/use-delete-record";
import { useRecordsQuery } from "../hooks/use-records-query";
import type { ExtractionStatus } from "../types/extractor.types";

const pageSize = 10;

export function HistoryView() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<ExtractionStatus | "ALL">("ALL");
  const recordsQuery = useRecordsQuery({
    page,
    pageSize,
    status: status === "ALL" ? undefined : status,
  });
  const deleteRecord = useDeleteRecord();

  function handleDelete(recordId: string, title: string) {
    const confirmed = window.confirm(
      `Delete "${title}"? This cannot be undone.`,
    );

    if (confirmed) {
      deleteRecord.mutate(recordId);
    }
  }

  const data = recordsQuery.data;
  const totalPages = data?.totalPages ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Extraction history
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Audit past runs, inspect confidence and token cost, and reopen any
            validated result.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={status}
            onValueChange={(value) => {
              setStatus(value as ExtractionStatus | "ALL");
              setPage(1);
            }}
          >
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              <SelectItem value="SUCCESS">Success</SelectItem>
              <SelectItem value="FAILED">Failed</SelectItem>
            </SelectContent>
          </Select>
          <Button asChild>
            <Link href="/workspace">
              New extraction
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>

      {recordsQuery.isError ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{recordsQuery.error.message}</AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">
            {data ? `${data.total} record${data.total === 1 ? "" : "s"}` : "Records"}
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {recordsQuery.isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : !data || data.items.length === 0 ? (
            <EmptyState
              icon={<History className="size-5" />}
              title="No extractions yet"
              description="Run your first extraction from the workspace. Successful and failed attempts both appear here for observability."
              action={
                <Button asChild>
                  <Link href="/workspace">Open workspace</Link>
                </Button>
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Extraction</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Confidence</TableHead>
                  <TableHead>Latency</TableHead>
                  <TableHead>Tokens</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="max-w-72">
                      <Link
                        href={`/history/${record.id}`}
                        className="block truncate font-medium hover:underline"
                      >
                        {record.title}
                      </Link>
                      <span className="text-xs text-muted-foreground">
                        {record.schema.name}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          record.status === "SUCCESS"
                            ? "secondary"
                            : "destructive"
                        }
                      >
                        {record.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {formatPercent(record.confidenceScore)}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {formatLatency(record.latencyMs)}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {formatCompactNumber(record.tokenUsage?.totalTokens)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatDate(record.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/history/${record.id}`}>View</Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() =>
                            handleDelete(record.id, record.title)
                          }
                          disabled={deleteRecord.isPending}
                          aria-label={`Delete ${record.title}`}
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {data && data.total > 0 ? (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Page {data.page} of {Math.max(1, totalPages)} · {data.total} total
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={data.page <= 1}
            >
              <ChevronLeft className="size-4" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
              disabled={data.page >= totalPages}
            >
              Next
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
