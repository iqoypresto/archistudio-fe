"use client";
import { Download } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useSiteManagerPdf } from "@/shared/hooks/use-site-manager-pdf";
export function SiteManagerPdfButton({ reportId, surface, label = "Unduh PDF" }: { reportId: string; surface: "fields/site-manager" | "office"; label?: string }) {
  const pdf = useSiteManagerPdf(reportId, surface);
  return <Button type="button" variant="outline" aria-label="Unduh laporan sebagai PDF" disabled={pdf.pending} onClick={() => void pdf.download()}><Download aria-hidden />{pdf.pending ? "Menyiapkan PDF…" : label}</Button>;
}
