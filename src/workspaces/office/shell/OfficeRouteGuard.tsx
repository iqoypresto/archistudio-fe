"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { UserRole } from "@/core/auth/role";
import { canAccessOfficeRoute } from "../policies/office-access.policy";

export function OfficeRouteGuard({
  role,
  children,
}: {
  role?: UserRole | null;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const allowed = canAccessOfficeRoute(role, pathname);

  useEffect(() => {
    if (!allowed) router.replace("/office/dashboard");
  }, [allowed, router]);

  if (!allowed) return null;
  return children;
}
