"use client";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ManagerPageLoading } from "./ManagerPageLoading";
import { managerLoadingRoute } from "./manager-loading-route";
export function SiteManagerRouteLoading() {
  return <Suspense fallback={<span className="sr-only" role="status">Menyiapkan halaman…</span>}><ResolvedRouteLoading /></Suspense>;
}
function ResolvedRouteLoading() { return <ManagerPageLoading route={managerLoadingRoute(usePathname(), new URLSearchParams(useSearchParams()))} />; }
