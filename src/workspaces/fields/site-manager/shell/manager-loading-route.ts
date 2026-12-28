export type ManagerSkeletonVariant = "home" | "cards" | "transactions" | "detail" | "project-detail" | "files" | "form" | "profile" | "help" | "finance" | "control";
export function managerLoadingRoute(path: string, search = new URLSearchParams()) {
  const suffix = path.replace(/^\/fields\/site-manager/, "");
  const form = suffix === "/reports/new";
  const record = /^\/(reports|supervisor-reports)\/[^/]+$/.test(suffix) && !form;
  const spv = suffix === "/supervisor-reports";
  const finance = suffix === "/finance";
  const reports = suffix === "/reports" || suffix === "/history";
  const home = suffix === "/home" || suffix === "";
  const centered = suffix === "/account" || suffix === "/help" || suffix.startsWith("/projects");
  const variant: ManagerSkeletonVariant = home ? "home" : form ? "form" : record ? "detail" : finance ? "finance" : suffix === "/account" ? "profile" : suffix === "/help" ? "help"
    : /\/(drawings|comms)$/.test(suffix) ? "files" : /^\/projects\/[^/]+$/.test(suffix) ? "project-detail" : "cards";
  const title = home ? "Beranda Site Manager" : form ? "Buat Laporan" : record ? "Detail Laporan" : spv ? "Laporan Supervisor" : finance ? search.get("detailAreaId") ? "Detail Area" : "Laporan Keuangan" : reports ? "Laporan Area"
    : suffix === "/account" ? "Profil Saya" : suffix === "/help" ? "Pusat Bantuan" : suffix.endsWith("/drawings") ? "Drawing" : suffix.endsWith("/comms") ? "Comms" : suffix === "/projects" ? "Proyek & Area" : "Detail Proyek";
  return { variant, title, home, centered, reports, spv, finance, form, record,
    history: search.get("tab") === "history", financeTransactions: search.get("tab") === "transactions", financeArea: Boolean(search.get("detailAreaId")),
    hasPageHeader: form || record || spv || finance,
    showNavigation: home || suffix === "/reports" || spv || finance };
}
export type ManagerLoadingRoute = ReturnType<typeof managerLoadingRoute>;
