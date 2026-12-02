"use client";

import Link from "next/link";
import { AlertCircle, ArrowLeft, FileText, History } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { useRecordQuery } from "../hooks/use-record-query";
import { ExtractionOutput } from "./extraction-output";

export function RecordDetailView({ recordId }: { recordId: string }) {
  const recordQuery = useRecordQuery(recordId);

  if (recordQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-5 w-96 max-w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (recordQuery.isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertDescription>{recordQuery.error.message}</AlertDescription>
      </Alert>
    );
  }

  if (!recordQuery.data) {
    return (
      <EmptyState
        icon={<History className="size-5" />}
        title="Record not found"
        description="This extraction may have been deleted, or it belongs to another account."
        action={
          <Button asChild>
            <Link href="/history">Back to history</Link>
          </Button>
        }
      />
    );
  }

  const record = recordQuery.data;

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href="/history">
          <ArrowLeft className="size-4" />
          Back to history
        </Link>
      </Button>

      {record.rawInput ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="size-4" />
              Raw source
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-md bg-muted/40 p-4 text-xs leading-relaxed">
              {record.rawInput}
            </pre>
          </CardContent>
        </Card>
      ) : null}

      <ExtractionOutput record={record} />
    </div>
  );
}
