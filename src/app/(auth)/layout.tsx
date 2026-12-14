import type { ReactNode } from "react";
import { AuthBootstrap } from "@/app/auth/AuthBootstrap";
import { AuthCardShell } from "@/shared/components/auth/AuthCardShell";

export default function AuthGroupLayout({ children }: { children: ReactNode }) {
  return (
    <AuthBootstrap scope="guest">
      <AuthCardShell>{children}</AuthCardShell>
    </AuthBootstrap>
  );
}
