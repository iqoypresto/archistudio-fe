import type { SupervisorSkeletonVariant } from "../components/SupervisorContentSkeleton";
export function supervisorLoadingRoute(path: string) {
  const suffix = path.replace(/^\/fields\/supervisor/, "");
  const main = ["/home", "/reports", "/history", "/projects", "/finance"].includes(suffix);
  const form = suffix === "/reports/new"; const expenseForm = suffix === "/finance/new";
  const reportDetail = /^\/reports\/[^/]+$/.test(suffix) && !form;
  const expenseDetail = /^\/finance\/[^/]+$/.test(suffix) && !expenseForm;
  const files = /\/(drawings|comms)$/.test(suffix);
  const variant: SupervisorSkeletonVariant = suffix === "/help" ? "static" : suffix === "/account" ? "profile" : suffix === "/home" ? "home" : suffix === "/finance" ? "finance" : expenseDetail ? "expense-detail" : expenseForm ? "expense-form" : form ? "form" : reportDetail ? "detail" : files ? "files"
    : suffix === "/projects" ? "project" : suffix.startsWith("/projects/") ? "project-detail" : suffix === "/reports" ? "reports" : "history";
  const title = suffix === "/home" ? "Beranda" : suffix === "/reports" ? "Laporan Harian" : suffix === "/history" ? "Riwayat Laporan" : suffix === "/finance" ? "Laporan Keuangan" : suffix === "/projects" ? "Project"
    : suffix === "/account" ? "Profil Saya" : suffix === "/help" ? "Pusat Bantuan"
    : form ? "Laporan Baru" : expenseForm ? "Catat Pengeluaran" : expenseDetail ? "Detail Pengeluaran" : reportDetail ? "Detail Laporan" : suffix.endsWith("/drawings") ? "Gambar" : suffix.endsWith("/comms") ? "Comms" : "Detail Project";
  return { variant, title, main, form, showAccount: main, showNavigation: main, projects: suffix === "/projects", raised: suffix === "/projects" || suffix === "/reports" };
}
export type SupervisorLoadingRoute = ReturnType<typeof supervisorLoadingRoute>;
