import type { Metadata } from "next";
import { OfficeReportListContent } from "@/workspaces/office/features/daily-reports/components/OfficeReportListContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Laporan Harian | ArchiStudio Office",
};

export default function OfficeReportsPage() {
  return <OfficeReportListContent />;
}
