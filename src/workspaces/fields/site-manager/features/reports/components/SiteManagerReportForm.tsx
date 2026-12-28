"use client";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/core/auth/auth.store";
import { ManagerPageLoading } from "../../../shell/ManagerPageLoading";
import { managerLoadingRoute } from "../../../shell/manager-loading-route";
import { managerDraftKey } from "../lib/manager-report-draft";
import { useManagerReportForm, type ManagerReportFormProps } from "../hooks/use-manager-report-form";
import { ManagerReportFormView } from "./ManagerReportFormView";

export function SiteManagerReportForm(props: ManagerReportFormProps) {
  const userId = useAuthStore(s => s.user?.id ?? "");
  const { bfcacheId } = useRouter();
  if (!userId) return <ManagerPageLoading route={managerLoadingRoute("/fields/site-manager/reports/new")} />;
  return <ManagerReportFormInstance key={`${managerDraftKey(userId, props.type, props.areaId, props.weekStart)}:${bfcacheId}`} {...props} />;
}
function ManagerReportFormInstance(props: ManagerReportFormProps) {
  const model = useManagerReportForm(props);
  return <ManagerReportFormView model={model} />;
}
