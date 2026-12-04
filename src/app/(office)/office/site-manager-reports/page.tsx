import type { Metadata } from "next";
import { OfficeSiteManagerReportListView } from "@/components/office/report/OfficeSiteManagerReportViews";

export const instant = false;

export const metadata: Metadata = {
  title: "Laporan Site Manager | ArchiStudio Office",
};

export default function OfficeSiteManagerReportsPage() {
  return <OfficeSiteManagerReportListView />;
}
