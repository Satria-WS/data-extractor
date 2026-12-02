"use client";

import { useAvailableSchemasQuery } from "../hooks/use-available-schemas-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function SchemaSelector({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const schemasQuery = useAvailableSchemasQuery();

  return (
    <Select
      value={value}
      onValueChange={onChange}
      disabled={disabled || schemasQuery.isLoading}
    >
      <SelectTrigger className="w-full">
        <SelectValue
          placeholder={
            schemasQuery.isLoading ? "Loading templates…" : "Choose a template"
          }
        />
      </SelectTrigger>
      <SelectContent>
        {schemasQuery.data?.map((schema) => (
          <SelectItem key={schema.id} value={schema.slug}>
            {schema.name}
            {schema.isSystem ? " · preset" : " · custom"}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
