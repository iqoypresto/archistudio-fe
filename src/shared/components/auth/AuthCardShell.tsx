import type { ReactNode } from "react";
import { AuthBrand } from "./AuthBrand";

export function AuthCardShell({ children }: { children: ReactNode }) {
  return (
    <div className="auth-viewport flex h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#161719] text-white">
      <div className="auth-viewport__content flex w-full max-w-[440px] flex-col items-center">
        <AuthBrand />

        {children}
      </div>
    </div>
  );
}
