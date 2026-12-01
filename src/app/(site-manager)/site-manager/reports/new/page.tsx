import { SiteManagerReportForm } from "@/components/site-manager/report/SiteManagerReportForm";

export default async function NewSiteManagerReportPage({ searchParams }: {
  searchParams: Promise<{ type?: string; areaId?: string; weekStart?: string }>;
}) {
  const params = await searchParams;
  const type = params.type === "URGENT" ? "URGENT" : "WEEKLY";
  return <SiteManagerReportForm type={type} areaId={params.areaId} weekStart={params.weekStart} />;
}
