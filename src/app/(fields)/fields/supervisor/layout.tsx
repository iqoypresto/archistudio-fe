import "@/workspaces/fields/supervisor/report-lists.css";
import "@/workspaces/fields/supervisor/account.css";
import "@/workspaces/fields/supervisor/report-detail.css";
import "@/workspaces/fields/supervisor/finance.css";
import "@/workspaces/fields/supervisor/home.css";
import type { ReactNode } from "react";
import { AuthBootstrap } from "@/app/auth/AuthBootstrap";
import { SupervisorAppShell } from "@/workspaces/fields/supervisor/shell/SupervisorAppShell";

export const instant = false;

export default function SupervisorLayout({ children }: { children: ReactNode }) {
  return (
    <AuthBootstrap scope="supervisor">
      <SupervisorAppShell>{children}</SupervisorAppShell>
    </AuthBootstrap>
  );
}
