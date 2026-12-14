"use client";
import { useEffect, useRef } from "react";
let activeClose: (() => Promise<void>) | null = null;
/** Navigation waits for the overlay entry to be removed, avoiding a race with Next router.replace. */
export function closeManagerOverlayBeforeNavigation() { return activeClose?.() ?? Promise.resolve(); }
/** A same-URL entry makes Back dismiss the overlay. Setup is idempotent under React Strict Mode. */
export function useManagerOverlayBack(open: boolean, onClose: () => void) {
  const close = useRef(onClose);
  const token = useRef<string | null>(null);
  useEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    const id = token.current ?? crypto.randomUUID(); token.current = id;
    if (!open) {
      if (window.history.state?.managerOverlay === id) window.history.back();
      return;
    }
    if (window.history.state?.managerOverlay !== id) {
      window.history.pushState({ ...window.history.state, managerOverlay: id }, "", window.location.href);
    }
    let settle: (() => void) | undefined; let pending: Promise<void> | undefined;
    const requestClose = () => {
      if (!pending) pending = new Promise<void>(resolve => { settle = resolve; window.history.back(); });
      return pending;
    };
    activeClose = requestClose;
    const back = (event: PopStateEvent) => {
      event.stopImmediatePropagation();
      if (activeClose === requestClose) activeClose = null;
      close.current(); settle?.();
    };
    window.addEventListener("popstate", back, true);
    return () => {
      window.removeEventListener("popstate", back, true);
      if (activeClose === requestClose) activeClose = null;
      settle?.();
    };
  }, [open]);
}
