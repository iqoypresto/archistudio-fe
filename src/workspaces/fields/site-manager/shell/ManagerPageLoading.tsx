import { ManagerUrgentBanner } from "../features/reports/components/ManagerUrgentBanner";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { ManagerLoadingContent } from "./ManagerLoadingContent";
import { ManagerLoadingHeader } from "./ManagerLoadingHeader";
import type { ManagerLoadingRoute } from "./manager-loading-route";
/** Used inside the workspace: pages that own a header include it; shell-owned headers are never repeated. */
export function ManagerPageLoading({ route }: { route: ManagerLoadingRoute }) {
  if (route.finance) return <div className={`manager-finance-page ${route.financeArea ? "manager-finance-area-page" : ""}`}><ManagerLoadingHeader route={route} /><div className="manager-finance-content manager-content-sheet">
    {!route.financeArea && <><ManagerLoadingContent variant="control" announce={false} /><ManagerLoadingContent variant="control" announce={false} /><ManagerLoadingContent variant="control" announce={false} /></>}
    <ManagerLoadingContent variant={route.financeTransactions && !route.financeArea ? "transactions" : "finance"} />
  </div></div>;
  if (route.spv) return <div className="manager-supervisor-reports"><ManagerLoadingHeader route={route} /><div className="manager-spv-content manager-content-sheet"><ManagerLoadingContent variant="cards" /></div></div>;
  if (route.record) return <article className="manager-report-record"><ManagerLoadingHeader route={route} /><div className="manager-record-content manager-content-sheet"><ManagerLoadingContent variant="detail" /></div></article>;
  if (route.form) return <div className="manager-single-report-form"><ManagerLoadingHeader route={route} /><div className="manager-form-content manager-content-sheet"><ManagerLoadingContent variant="form" /></div></div>;
  if (route.reports) return <div className="manager-report-hub manager-loading-stack"><ManagerLoadingContent variant="control" announce={false} />
    {route.history ? <div className="manager-loading-stack"><ManagerLoadingContent variant="control" announce={false} /><ManagerLoadingContent variant="cards" /></div>
      : <div className="manager-obligations"><ManagerUrgentBanner preview /><div className="manager-obligation-toolbar"><h2>Daftar Kewajiban</h2><Skeleton className="h-11 w-28 rounded-xl" /></div><ManagerLoadingContent variant="cards" /></div>}
  </div>;
  if (route.variant === "files") return <section className="space-y-4"><h2 className="text-lg font-semibold">{route.title === "Drawing" ? "Drawing aktif" : "Dokumen Comms"}</h2>{route.title === "Comms" && <Skeleton className="h-12 w-full rounded-xl" />}<ManagerLoadingContent variant="control" announce={false} /><ManagerLoadingContent variant="files" /></section>;
  return <ManagerLoadingContent variant={route.variant} />;
}
