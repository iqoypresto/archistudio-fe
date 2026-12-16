"use client";

import { Download } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useSiteManagerPdf } from "@/shared/hooks/use-site-manager-pdf";
import { cn } from "@/shared/lib/cn";

export function SiteManagerPdfButton({
  reportId,
  surface,
  label = "Unduh PDF",
  className,
}: {
  reportId: string;
  surface: "fields/site-manager" | "office";
  label?: string;
  className?: string;
}) {
  const pdf = useSiteManagerPdf(reportId, surface);
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={pdf.pending}
      onClick={() => void pdf.download()}
      className={cn("h-11 gap-1.5 text-xs sm:h-9", className)}
    >
      <Download className="size-3.5" aria-hidden="true" />
      <span>{pdf.pending ? "Menyiapkan PDF…" : label}</span>
    </Button>
  );
}
