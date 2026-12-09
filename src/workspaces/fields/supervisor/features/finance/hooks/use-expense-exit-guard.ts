"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

/** Keep device Back inside the form until overlays close or leaving is confirmed. */
export function useExpenseExitGuard(dirty: boolean, busy: boolean) {
  const router = useRouter();
  const [exitTarget, setExitTarget] = useState<string | null>(null);
  const current = useRef({ dirty, busy });
  const leaving = useRef<string | null>(null);
  const armed = useRef(false);
  useEffect(() => { current.current = { dirty, busy }; }, [dirty, busy]);
  const leave = useCallback((target: string) => {
    setExitTarget(null);
    if (armed.current) { leaving.current = target; window.history.back(); }
    else router.replace(target);
  }, [router]);
  useEffect(() => {
    const url = window.location.href;
    const state = window.history.state;
    if (!state?.expenseGuard) window.history.pushState({ ...state, expenseGuard: true }, "", url);
    armed.current = true;
    function interceptBack(event: PopStateEvent) {
      event.stopImmediatePropagation();
      if (leaving.current) {
        armed.current = false; router.replace(leaving.current); return;
      }
      window.history.pushState({ ...state, expenseGuard: true }, "", url);
      const layers = document.querySelectorAll<HTMLElement>('[data-slot="dialog-content"], [data-slot="sheet-content"], [role="alertdialog"]');
      const top = Array.from(layers).filter(layer => layer.getClientRects().length).at(-1);
      if (top) {
        const close = top.querySelector<HTMLButtonElement>('[data-slot="dialog-close"], [data-slot="sheet-close"]');
        if (close) close.click();
        else document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        return;
      }
      if (current.current.busy) return;
      if (current.current.dirty) setExitTarget("/fields/supervisor/finance");
      else leave("/fields/supervisor/finance");
    }
    function interceptLink(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0 || link.target === "_blank") return;
      const target = new URL(link.href, url);
      if (target.origin !== window.location.origin || target.href === url) return;
      if (!current.current.dirty && !current.current.busy) return;
      event.preventDefault(); event.stopImmediatePropagation();
      if (!current.current.busy) setExitTarget(`${target.pathname}${target.search}${target.hash}`);
    }
    function beforeUnload(event: BeforeUnloadEvent) {
      if (!current.current.dirty || leaving.current) return;
      event.preventDefault(); event.returnValue = "";
    }
    window.addEventListener("popstate", interceptBack, true);
    document.addEventListener("click", interceptLink, true);
    window.addEventListener("beforeunload", beforeUnload);
    return () => {
      window.removeEventListener("popstate", interceptBack, true);
      document.removeEventListener("click", interceptLink, true);
      window.removeEventListener("beforeunload", beforeUnload);
    };
  }, [leave, router]);
  return { exitTarget, cancelExit: () => setExitTarget(null), confirmExit: () => { if (exitTarget) leave(exitTarget); }, leave };
}
