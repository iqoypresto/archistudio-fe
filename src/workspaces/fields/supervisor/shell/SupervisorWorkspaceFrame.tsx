import type { ReactNode } from "react";
import { SupervisorPageContent } from "./SupervisorPageLayout";
import type { SupervisorLoadingRoute } from "./supervisor-loading-route";
export function SupervisorWorkspaceFrame({ route, header, navigation, children }: { route: SupervisorLoadingRoute; header?: ReactNode; navigation?: ReactNode; children: ReactNode }) {
  return <div className="supervisor-mobile supervisor-ui project-mobile-shell relative isolate mx-auto flex min-h-dvh w-full min-w-0 max-w-md overflow-x-clip flex-col bg-canvas shadow-xs">
    {header}<main className={`min-w-0 max-w-full flex-1 spv-text-body text-text-primary p-0 ${route.main ? "bg-[var(--project-canvas)]" : ""} ${route.showNavigation ? route.projects ? "pb-[calc(7rem+env(safe-area-inset-bottom))]" : "pb-[calc(6.5rem+env(safe-area-inset-bottom))]" : "pb-0"}`}>
      {route.main ? children : <SupervisorPageContent overlap={route.form ? "extra-raised" : "standard"}>{children}</SupervisorPageContent>}
    </main>{navigation}
  </div>;
}
