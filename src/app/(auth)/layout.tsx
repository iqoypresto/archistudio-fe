import type { ReactNode } from "react";
import { AuthBootstrap } from "@/app/auth/AuthBootstrap";
import { LoginSplashLayer } from "@/shared/components/auth/LoginSplashLayer";
import { AuthCardShell } from "@/shared/components/auth/AuthCardShell";

export default function AuthGroupLayout({ children }: { children: ReactNode }) {
  return (
    <AuthBootstrap scope="guest">
      <LoginSplashLayer>
        <AuthCardShell>{children}</AuthCardShell>
      </LoginSplashLayer>
    </AuthBootstrap>
  );
}
