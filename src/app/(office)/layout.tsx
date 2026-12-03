import { Suspense, type ReactNode } from "react";
import { AuthBootstrap } from "@/components/auth/AuthBootstrap";
import { OfficeAppShell } from "@/components/layout/OfficeAppShell";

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
