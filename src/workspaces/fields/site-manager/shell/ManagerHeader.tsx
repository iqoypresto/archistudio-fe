"use client";
import { useAuthStore } from "@/core/auth/auth.store";
import { managerIdentity } from "../features/home/lib/manager-home-display";
import { ManagerAccountDrawer } from "./ManagerAccountDrawer";
import { ManagerHomeDate } from "./ManagerHomeDate";
export function ManagerHeader({ home, title, centered = false, children, subtitle: customSubtitle, footer, action }: { home: boolean; title: string; centered?: boolean; children?: React.ReactNode; subtitle?: React.ReactNode; footer?: React.ReactNode; action?: React.ReactNode }) {
  const user = useAuthStore(s => s.user);
  const identity = managerIdentity(user?.name);
  const subtitle = customSubtitle ?? (title === "Laporan Area" ? "Kewajiban rutin mingguan & arsip laporan SM" : undefined);
  return <header className={`manager-home-header manager-sheet-header ${home ? "" : "manager-page-header"} ${title === "Laporan Area" ? "manager-reports-header" : ""}`}>
    {!centered && children}
    {home ? <><div className="manager-header-top"><div className="manager-home-greeting"><span aria-hidden className="manager-header-avatar">{identity.initials}</span><div className="min-w-0"><h1>Halo, {identity.greeting}</h1><p>Site Manager</p></div></div><ManagerAccountDrawer /></div><ManagerHomeDate /></> : centered ? <div className="manager-centered-title">{children}<h1>{title}</h1><span aria-hidden /></div> : <div className="manager-page-heading"><div className="manager-page-title-row"><h1>{title}</h1>{action}</div>{subtitle && <p>{subtitle}</p>}</div>}
    {footer}
  </header>;
}
