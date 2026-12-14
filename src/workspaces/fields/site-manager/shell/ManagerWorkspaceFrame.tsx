import type { ReactNode } from "react";
/** Shared geometry for the authenticated workspace and its session-loading preview. */
export function ManagerWorkspaceFrame({ header, navigation, pageHeader, children }: { header?: ReactNode; navigation?: ReactNode; pageHeader: boolean; children: ReactNode }) {
  return <div className="manager-workspace"><div className="site-manager-shell relative isolate mx-auto flex min-h-dvh w-full max-w-md flex-col bg-canvas text-text-primary shadow-sm [&_button]:min-h-11 [&_input]:min-h-11 [&_a[data-slot=button]]:min-h-11">
    {header}<main className={`relative flex-1 ${pageHeader ? "px-0 pt-0" : "manager-content-sheet px-5 pt-6"} ${navigation ? "pb-[calc(7rem+env(safe-area-inset-bottom))]" : "pb-[calc(1.5rem+env(safe-area-inset-bottom))]"}`}>{children}</main>{navigation}
  </div></div>;
}
