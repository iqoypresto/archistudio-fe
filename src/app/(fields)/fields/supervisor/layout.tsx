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
