"use client";
import { useEffect, useRef } from "react";

/** Account drawer owns a distinct entry; generic SPV dialog observers do not observe drawers. */
export function useSupervisorAccountBack(open: boolean, onClose: () => void) {
  const close = useRef(onClose);
  const token = useRef<string | null>(null);
  const release = useRef<(() => Promise<void>) | null>(null);
  useEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    token.current ??= crypto.randomUUID();
    const id = token.current;
    if (!open) {
      if (window.history.state?.supervisorAccount === id) window.history.back();
      return;
    }
    if (window.history.state?.supervisorAccount !== id) window.history.pushState({ ...window.history.state, supervisorAccount: id }, "", window.location.href);
    let settle: (() => void) | undefined;
    let pending: Promise<void> | undefined;
    release.current = () => {
      pending ??= new Promise<void>(resolve => { settle = resolve; window.history.back(); });
      return pending;
    };
    const back = (event: PopStateEvent) => {
      event.stopImmediatePropagation(); release.current = null; close.current(); settle?.();
    };
    window.addEventListener("popstate", back, true);
    return () => { window.removeEventListener("popstate", back, true); release.current = null; settle?.(); };
  }, [open]);
  return () => release.current?.() ?? Promise.resolve();
}
