import type { Metadata } from "next";
import { ExtractionWorkbench } from "@/features/extractor/components/extraction-workbench";

export const metadata: Metadata = {
  title: "Workspace",
};

export default function WorkspacePage() {
  return <ExtractionWorkbench />;
}
