import type { ReactNode } from "react";
import { AuthBootstrap } from "@/components/auth/AuthBootstrap";
import { SiteManagerAppShell } from "@/components/layout/SiteManagerAppShell";

export default function SiteManagerLayout({ children }: { children: ReactNode }) {
  return (
    <AuthBootstrap scope="site-manager">
      <SiteManagerAppShell>{children}</SiteManagerAppShell>
    </AuthBootstrap>
  );
}
