"use client";

import { useState } from "react";
import { AlertCircle, Loader2, Plus, Trash2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCreateSchema } from "../hooks/use-create-schema";
import type {
  TemplateField,
  TemplateFieldType,
} from "../types/template.types";

const fieldTypes: { value: TemplateFieldType; label: string }[] = [
  { value: "string", label: "Text" },
  { value: "number", label: "Number" },
  { value: "boolean", label: "Boolean" },
  { value: "date", label: "Date string" },
  { value: "string_array", label: "List of text" },
];

function newField(): TemplateField {
  return {
    key: "",
    label: "",
    description: "",
    type: "string",
    required: true,
  };
}

export function CustomSchemaModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [fields, setFields] = useState<TemplateField[]>([newField()]);
  const createSchema = useCreateSchema();

  function updateField(
    index: number,
    patch: Partial<TemplateField>,
  ) {
    setFields((current) =>
      current.map((field, fieldIndex) =>
        fieldIndex === index ? { ...field, ...patch } : field,
      ),
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    createSchema.mutate(
      { name, description, fields },
      {
        onSuccess: () => {
          setName("");
          setDescription("");
          setFields([newField()]);
          onOpenChange(false);
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create custom template</DialogTitle>
          <DialogDescription>
            Define up to 20 fields. The generated JSON Schema is also extended
            with prioritized recommendations and a confidence score.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-5">
          {createSchema.isError ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>
                {createSchema.error.message}
              </AlertDescription>
            </Alert>
          ) : null}

          <div className="grid gap-2">
            <Label htmlFor="template-name">Template name</Label>
            <Input
              id="template-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Vendor security questionnaire"
              required
              maxLength={80}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="template-description">Description</Label>
            <Textarea
              id="template-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What this template extracts and when to use it."
              required
              maxLength={300}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Fields</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setFields((current) => [...current, newField()])
                }
                disabled={fields.length >= 20}
              >
                <Plus className="size-4" />
                Add field
              </Button>
            </div>

            {fields.map((field, index) => (
              <div
                key={index}
                className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[1fr_1fr_150px_auto]"
              >
                <div className="grid gap-1">
                  <Label className="text-xs" htmlFor={`field-key-${index}`}>
                    Key
                  </Label>
                  <Input
                    id={`field-key-${index}`}
                    value={field.key}
                    onChange={(event) =>
                      updateField(index, { key: event.target.value })
                    }
                    placeholder="vendorName"
                    required
                  />
                </div>
                <div className="grid gap-1">
                  <Label className="text-xs" htmlFor={`field-label-${index}`}>
                    Label
                  </Label>
                  <Input
                    id={`field-label-${index}`}
                    value={field.label}
                    onChange={(event) =>
                      updateField(index, { label: event.target.value })
                    }
                    placeholder="Vendor name"
                    required
                  />
                </div>
                <div className="grid gap-1">
                  <Label className="text-xs">Type</Label>
                  <Select
                    value={field.type}
                    onValueChange={(value) =>
                      updateField(index, {
                        type: value as TemplateFieldType,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {fieldTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end justify-between gap-2">
                  <label className="flex items-center gap-2 pb-2 text-xs">
                    <input
                      type="checkbox"
                      className="size-4 rounded border-input"
                      checked={field.required}
                      onChange={(event) =>
                        updateField(index, {
                          required: event.target.checked,
                        })
                      }
                    />
                    Required
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() =>
                      setFields((current) =>
                        current.length === 1
                          ? [newField()]
                          : current.filter(
                              (_, fieldIndex) => fieldIndex !== index,
                            ),
                      )
                    }
                    aria-label="Remove field"
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createSchema.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createSchema.isPending}>
              {createSchema.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
              Create template
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
