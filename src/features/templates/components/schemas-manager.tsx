"use client";

import { useState } from "react";
import {
  AlertCircle,
  Layers,
  Lock,
  Plus,
  Trash2,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { useDeleteSchema } from "../hooks/use-delete-schema";
import { useSchemasQuery } from "../hooks/use-schemas-query";
import type { ExtractionTemplateDto } from "../types/template.types";
import { CustomSchemaModal } from "./custom-schema-modal";

function countFields(schema: unknown) {
  if (!schema || typeof schema !== "object") return 0;
  const properties = (schema as { properties?: Record<string, unknown> })
    .properties;
  if (!properties) return 0;

  return Object.keys(properties).filter(
    (key) => key !== "recommendations" && key !== "confidenceScore",
  ).length;
}

function TemplateCard({
  schema,
  onDelete,
  deleting,
}: {
  schema: ExtractionTemplateDto;
  onDelete: (schema: ExtractionTemplateDto) => void;
  deleting: boolean;
}) {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-base">{schema.name}</CardTitle>
          <Badge variant={schema.isSystem ? "secondary" : "outline"}>
            {schema.isSystem ? "Preset" : "Custom"}
          </Badge>
        </div>
        <CardDescription>{schema.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto flex items-center justify-between gap-3">
        <div className="text-xs text-muted-foreground">
          {countFields(schema.jsonSchema)} field
          {countFields(schema.jsonSchema) === 1 ? "" : "s"} ·{" "}
          {schema.category}
        </div>
        {schema.isSystem ? (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Lock className="size-3.5" />
            Read-only
          </span>
        ) : (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onDelete(schema)}
            disabled={deleting}
            aria-label={`Delete ${schema.name}`}
          >
            <Trash2 className="size-4 text-destructive" />
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export function SchemasManager() {
  const schemasQuery = useSchemasQuery();
  const deleteSchema = useDeleteSchema();
  const [modalOpen, setModalOpen] = useState(false);

  function handleDelete(schema: ExtractionTemplateDto) {
    const confirmed = window.confirm(
      `Delete "${schema.name}"? Templates referenced by saved history cannot be deleted.`,
    );

    if (confirmed) {
      deleteSchema.mutate(schema.id);
    }
  }

  const presets = schemasQuery.data?.filter((schema) => schema.isSystem) ?? [];
  const custom = schemasQuery.data?.filter((schema) => !schema.isSystem) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Extraction templates
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Use the three built-in presets or define a constrained custom
            template. Every template enforces the same recommendations and
            confidence envelope.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="size-4" />
          New template
        </Button>
      </div>

      {schemasQuery.isError ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{schemasQuery.error.message}</AlertDescription>
        </Alert>
      ) : null}

      {schemasQuery.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-44 w-full" />
          ))}
        </div>
      ) : (
        <>
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Built-in presets
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {presets.map((schema) => (
                <TemplateCard
                  key={schema.id}
                  schema={schema}
                  onDelete={handleDelete}
                  deleting={deleteSchema.isPending}
                />
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Plus className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Your custom templates
              </h2>
            </div>
            {custom.length === 0 ? (
              <EmptyState
                icon={<Layers className="size-5" />}
                title="No custom templates yet"
                description="Create a template with the field builder. Custom templates are private to your account."
                action={
                  <Button onClick={() => setModalOpen(true)}>
                    <Plus className="size-4" />
                    Create template
                  </Button>
                }
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {custom.map((schema) => (
                  <TemplateCard
                    key={schema.id}
                    schema={schema}
                    onDelete={handleDelete}
                    deleting={deleteSchema.isPending}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <CustomSchemaModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
}
