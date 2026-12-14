import type { SupervisorSkeletonVariant } from "../components/SupervisorContentSkeleton";
export function supervisorLoadingRoute(path: string) {
  const suffix = path.replace(/^\/fields\/supervisor/, "");
  const main = ["/home", "/reports", "/history", "/projects", "/finance"].includes(suffix);
  const form = suffix === "/reports/new"; const expenseForm = suffix === "/finance/new";
  const reportDetail = /^\/reports\/[^/]+$/.test(suffix) && !form;
  const files = /\/(drawings|comms)$/.test(suffix);
  const variant: SupervisorSkeletonVariant = suffix === "/home" ? "home" : suffix === "/finance" ? "finance" : form || expenseForm ? "form" : reportDetail ? "detail" : files ? "files"
    : suffix === "/projects" ? "project" : suffix.startsWith("/projects/") ? "project-detail" : suffix === "/reports" ? "reports" : "history";
  const title = suffix === "/home" ? "Beranda" : suffix === "/reports" ? "Laporan" : suffix === "/history" ? "Riwayat" : suffix === "/finance" ? "Laporan Keuangan" : suffix === "/projects" ? "Project"
    : form ? "Laporan Baru" : expenseForm ? "Catat Pengeluaran" : reportDetail ? "Detail Laporan" : suffix.endsWith("/drawings") ? "Gambar" : suffix.endsWith("/comms") ? "Comms" : "Detail Project";
  return { variant, title, main, form, showNavigation: main || reportDetail, projects: suffix === "/projects", raised: suffix === "/projects" || suffix === "/reports" };
}
export type SupervisorLoadingRoute = ReturnType<typeof supervisorLoadingRoute>;
