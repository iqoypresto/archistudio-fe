import { Suspense } from "react";
import { ManagerFinanceContent } from "./ManagerFinanceContent";
export function SiteManagerFinancePage() { return <Suspense fallback={<p>Memuat keuangan…</p>}><ManagerFinanceContent /></Suspense>; }
