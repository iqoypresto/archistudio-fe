import { ArrowLeft, Settings } from "lucide-react";
import { managerNavigation } from "./manager-navigation";
import { Skeleton } from "@/shared/components/ui/skeleton";
import type { ManagerLoadingRoute } from "./manager-loading-route";
export function ManagerLoadingHeader({ route }: { route: ManagerLoadingRoute }) {
  if (route.record) return <header aria-hidden="true" className="manager-home-header manager-sheet-header manager-record-header manager-record-header-back-only manager-loading-header"><span className="manager-back-button manager-loading-back"><ArrowLeft /></span><div className="manager-record-header-title"><h1>Detail Laporan</h1></div><span /></header>;
  if (route.form) return <header aria-hidden="true" className="manager-report-form-header manager-sheet-header manager-loading-header"><div><h1>Buat Laporan</h1><Skeleton className="h-4 w-48" /></div></header>;
  return <header aria-hidden="true" className={`manager-home-header manager-sheet-header manager-loading-header ${route.home ? "" : "manager-page-header"} ${route.reports ? "manager-reports-header" : ""}`}>
    {!route.home && !route.centered && ((!route.hasPageHeader && !route.showNavigation) || route.financeArea) && <span className="manager-back-button manager-loading-back"><ArrowLeft /></span>}
    {route.home ? <><div className="manager-header-top"><div className="manager-home-greeting"><Skeleton className="size-11 shrink-0 rounded-full" /><div className="space-y-2"><Skeleton className="h-6 w-40" /><p>Site Manager</p></div></div><Settings className="size-6" /></div><div className="manager-home-date"><Skeleton className="h-4 w-52" /></div></>
      : route.centered ? <div className="manager-centered-title"><span className="manager-back-button manager-loading-back"><ArrowLeft /></span><h1>{route.title}</h1><span /></div>
      : <div className="manager-page-heading"><div className="manager-page-title-row"><h1>{route.title}</h1>{route.finance && <Skeleton className="h-11 w-32 shrink-0 rounded-xl" />}{route.reports && <Skeleton className="size-7 shrink-0 rounded-full" />}</div>{route.financeArea && <Skeleton className="mt-2 h-5 w-64" />}</div>}
    {route.spv && <div className="manager-spv-filters"><Skeleton className="h-11 w-full rounded-xl" /><Skeleton className="h-11 w-full rounded-xl" /></div>}
  </header>;
}
export function ManagerLoadingNavigation({ pathname }: { pathname: string }) {
  return <div aria-hidden="true" className="manager-bottom-navigation">{managerNavigation.map(({ href, label, icon: Icon }) =>
    <span key={href} aria-current={pathname === href ? "page" : undefined} className="manager-bottom-navigation-link flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 text-xs"><span className="manager-bottom-navigation-icon"><Icon className="size-5" /></span><span>{label}</span></span>)}</div>;
}
