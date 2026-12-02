import type { Metadata } from "next";
import { SchemasManager } from "@/features/templates/components/schemas-manager";

export const metadata: Metadata = {
  title: "Templates",
};

export default function SchemasPage() {
  return <SchemasManager />;
}
