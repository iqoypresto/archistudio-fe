"use client";
import { useCallback, useEffect, useRef } from "react";

/** Keep device Back on the form until the same exit dialog as Batal is confirmed. */
export function useManagerFormExit(enabled: boolean, onRequestExit: () => void) {
  const request = useRef(onRequestExit);
  const releaseEntry = useRef<(() => Promise<void>) | null>(null);
  useEffect(() => { request.current = onRequestExit; }, [onRequestExit]);
  useEffect(() => {
    if (!enabled) return;
    const url = window.location.href;
    let restoring = false;
    let leaving = false;
    let settle: (() => void) | undefined;
    if (window.history.state?.managerFormGuard !== url) {
      window.history.pushState({ ...window.history.state, managerFormGuard: url }, "", url);
    }
    const release = () => new Promise<void>(resolve => {
      leaving = true;
      if (window.history.state?.managerFormGuard !== url) { resolve(); return; }
      settle = resolve;
      window.history.back();
    });
    releaseEntry.current = release;
    const back = (event: PopStateEvent) => {
      if (leaving) { event.stopImmediatePropagation(); settle?.(); return; }
      if (restoring) {
        event.stopImmediatePropagation(); restoring = false; request.current(); return;
      }
      if (event.state?.managerFormGuard === url || document.querySelector('[role="dialog"]:not(.manager-report-transfer)')) return;
      event.stopImmediatePropagation(); restoring = true; window.history.forward();
    };
    const warn = (event: BeforeUnloadEvent) => {
      if (leaving) return;
      event.preventDefault(); event.returnValue = "";
    };
    window.addEventListener("popstate", back, true);
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("popstate", back, true);
      window.removeEventListener("beforeunload", warn);
      if (releaseEntry.current === release) releaseEntry.current = null;
      settle?.();
    };
  }, [enabled]);
  const release = useCallback(() => releaseEntry.current?.() ?? Promise.resolve(), []);
  return { release };
}
