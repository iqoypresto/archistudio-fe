export interface ReportHistoryHost {
  history: Pick<History, "state" | "pushState" | "back" | "forward">;
  location: Pick<Location, "href">;
  addEventListener: (type: "popstate", listener: (event: PopStateEvent) => void, capture: boolean) => void;
  removeEventListener: (type: "popstate", listener: (event: PopStateEvent) => void, capture: boolean) => void;
}
/** One sentinel per form. Only a restored user Back requests an exit; closing a modal never traverses history. */
export function createReportHistoryGuard(host: ReportHistoryHost, token: string, onBack: () => void) {
  const url = host.location.href;
  let restoring = false, leaving = false;
  let settle: (() => void) | undefined;
  let pending: Promise<void> | null = null;
  if (host.history.state?.supervisorReportGuard !== token) {
    host.history.pushState({ ...host.history.state, supervisorReportGuard: token }, "", url);
  }
  const back = (event: PopStateEvent) => {
    event.stopImmediatePropagation();
    if (leaving) { host.removeEventListener("popstate", back, true); settle?.(); return; }
    if (restoring) {
      if (event.state?.supervisorReportGuard === token) { restoring = false; onBack(); }
      else host.history.forward();
      return;
    }
    if (event.state?.supervisorReportGuard === token) return;
    restoring = true; host.history.forward();
  };
  host.addEventListener("popstate", back, true);
  return {
    release() {
      if (pending) return pending;
      leaving = true;
      pending = new Promise<void>(resolve => {
        if (host.history.state?.supervisorReportGuard !== token) { host.removeEventListener("popstate", back, true); resolve(); return; }
        settle = resolve; host.history.back();
      });
      return pending;
    },
    dispose() { host.removeEventListener("popstate", back, true); settle?.(); },
  };
}
