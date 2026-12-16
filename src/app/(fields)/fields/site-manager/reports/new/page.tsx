import type { Metadata } from "next";
import { SiteManagerReportForm } from "@/workspaces/fields/site-manager/features/reports/components/SiteManagerReportForm";

export const metadata: Metadata = {
  title: "Laporan Baru",
};

export default async function NewSiteManagerReportPage({ searchParams }: {
  searchParams: Promise<{ type?: string; areaId?: string; weekStart?: string }>;
}) {
  const params = await searchParams;
  const type = params.type === "URGENT" ? "URGENT" : "WEEKLY";
  return <SiteManagerReportForm type={type} areaId={params.areaId} weekStart={params.weekStart} />;
}
