import { SiteManagerRouteLoading } from "@/workspaces/fields/site-manager/shell/SiteManagerRouteLoading";
import { Suspense } from "react";
import { ManagerFinanceContent } from "./ManagerFinanceContent";
export function SiteManagerFinancePage() { return <Suspense fallback={<SiteManagerRouteLoading />}><ManagerFinanceContent /></Suspense>; }
