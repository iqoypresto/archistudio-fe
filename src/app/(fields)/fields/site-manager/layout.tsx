import "@/workspaces/fields/site-manager/site-manager-tokens.css";
import "@/workspaces/fields/site-manager/site-manager-ui.css";
import "@/workspaces/fields/site-manager/home-account.css";
import "@/workspaces/fields/site-manager/profile-help.css";
import "@/workspaces/fields/site-manager/reports.css";
import "@/workspaces/fields/site-manager/report-form.css";
import "@/workspaces/fields/site-manager/report-detail.css";
import "@/workspaces/fields/site-manager/supervisor-reports.css";
import "@/workspaces/fields/site-manager/finance.css";
import "@/workspaces/fields/site-manager/supervisor-report-detail.css";
import "@/workspaces/fields/site-manager/site-manager-standards.css";
import "@/workspaces/fields/site-manager/report-record.css";
import "@/workspaces/fields/site-manager/pdf-download.css";
import "@/workspaces/fields/site-manager/pagination.css";
import "@/workspaces/fields/site-manager/filters.css";
import "@/workspaces/fields/site-manager/loading.css";
import type { ReactNode } from "react";
import { AuthBootstrap } from "@/app/auth/AuthBootstrap";
import { SiteManagerAppShell } from "@/workspaces/fields/site-manager/shell/SiteManagerAppShell";

export default function SiteManagerLayout({ children }: { children: ReactNode }) {
  return (
    <AuthBootstrap scope="site-manager">
      <SiteManagerAppShell>{children}</SiteManagerAppShell>
    </AuthBootstrap>
  );
}
