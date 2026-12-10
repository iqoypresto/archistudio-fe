import "@/workspaces/fields/site-manager/site-manager-ui.css";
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
