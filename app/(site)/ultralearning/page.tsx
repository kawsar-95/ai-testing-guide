import type { Metadata } from "next";
import { UltralearningPage } from "@/components/pages/UltralearningPage";
import { ULTRALEARNING_UI } from "@/lib/ultralearning/ui";

export const metadata: Metadata = {
  title: ULTRALEARNING_UI.siteTitle,
  description: ULTRALEARNING_UI.description,
};

export default function Page() {
  return <UltralearningPage />;
}
