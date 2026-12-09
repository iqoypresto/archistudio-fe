"use client";
import { SupervisorRouteLoading } from "@/workspaces/fields/supervisor/shell/SupervisorRouteLoading";
export function SupervisorHomeBootstrapSkeleton() {
  return <div className="supervisor-mobile project-mobile-shell mx-auto min-h-dvh w-full max-w-md bg-canvas">
    <SupervisorRouteLoading />
  </div>;
}
