import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { FileSearch } from "lucide-react";

function humanizeKey(key: string) {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^./, (character) => character.toUpperCase());
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function formatCell(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function ObjectTable({
  title,
  rows,
}: {
  title: string;
  rows: Record<string, unknown>[];
}) {
  if (rows.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No items were found.</p>
        </CardContent>
      </Card>
    );
  }

  const columns = Array.from(
    new Set(rows.flatMap((row) => Object.keys(row))),
  ).slice(0, 10);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column}>{humanizeKey(column)}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, rowIndex) => (
              <TableRow key={rowIndex}>
                {columns.map((column) => (
                  <TableCell key={column} className="max-w-72 align-top">
                    {formatCell(row[column])}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function StructuredTable({
  data,
}: {
  data: Record<string, unknown>;
}) {
  const entries = Object.entries(data).filter(
    ([key]) => key !== "recommendations" && key !== "confidenceScore",
  );

  if (entries.length === 0) {
    return (
      <EmptyState
        icon={<FileSearch className="size-5" />}
        title="No structured fields"
        description="This record did not contain any extracted fields."
      />
    );
  }

  const scalarEntries = entries.filter(
    ([, value]) => value === null || typeof value !== "object",
  );
  const complexEntries = entries.filter(
    ([, value]) => value !== null && typeof value === "object",
  );

  return (
    <div className="space-y-4">
      {scalarEntries.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {scalarEntries.map(([key, value]) => (
                <div key={key} className="min-w-0">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {humanizeKey(key)}
                  </dt>
                  <dd className="mt-1 break-words text-sm">
                    {formatCell(value)}
                  </dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      ) : null}

      {complexEntries.map(([key, value]) => {
        const title = humanizeKey(key);

        if (Array.isArray(value)) {
          const objectRows = value.filter(isRecord);
          const scalarValues = value.filter(
            (item) => item === null || typeof item !== "object",
          );

          if (objectRows.length === value.length && value.length > 0) {
            return <ObjectTable key={key} title={title} rows={objectRows} />;
          }

          return (
            <Card key={key}>
              <CardHeader>
                <CardTitle className="text-base">{title}</CardTitle>
              </CardHeader>
              <CardContent>
                {scalarValues.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {scalarValues.map((item, index) => (
                      <Badge
                        key={`${key}-${index}`}
                        variant="secondary"
                        className="font-normal"
                      >
                        {formatCell(item)}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No items were found.
                  </p>
                )}
              </CardContent>
            </Card>
          );
        }

        return (
          <Card key={key}>
            <CardHeader>
              <CardTitle className="text-base">{title}</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="overflow-x-auto rounded-md bg-muted/50 p-3 text-xs">
                {JSON.stringify(value, null, 2)}
              </pre>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
