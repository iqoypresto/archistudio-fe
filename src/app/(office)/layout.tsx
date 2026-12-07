import { Suspense, type ReactNode } from "react";
import { AuthBootstrap } from "@/app/auth/AuthBootstrap";
import { OfficeAppShell } from "@/workspaces/office/shell/OfficeAppShell";

export const instant = false;

export default function OfficeGroupLayout({ children }: { children: ReactNode }) {
  return (
    <AuthBootstrap scope="office">
      <OfficeAppShell>
        <Suspense
          fallback={<div className="h-64 animate-pulse rounded-xl border border-border bg-surface" />}
        >
          {children}
        </Suspense>
      </OfficeAppShell>
    </AuthBootstrap>
  );
}
