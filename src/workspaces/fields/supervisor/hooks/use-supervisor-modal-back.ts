"use client";
import { useEffect } from "react";

/** Give open SPV overlays a history entry, so device Back dismisses the top layer. */
export function useSupervisorModalBack(pathname: string) {
  useEffect(() => {
    // These forms own their history guards; the modal observer must not also traverse it.
    if (pathname === "/fields/supervisor/finance/new" || pathname === "/fields/supervisor/reports/new") return;
    const url = window.location.href;
    let owned = false;
    let frame = 0;
    function layers() {
      return Array.from(document.querySelectorAll<HTMLElement>(
        '[data-slot="dialog-content"]:not([data-closed]), [data-slot="sheet-content"]:not([data-closed])',
      )).filter(node => node.getClientRects().length > 0);
    }
    function sync() {
      frame = 0;
      if (window.location.href !== url) return;
      const open = layers().length > 0;
      if (open && !owned) {
        window.history.pushState({ ...window.history.state, supervisorOverlay: true }, "", url); owned = true;
      } else if (!open && owned) {
        owned = false; window.history.back();
      }
    }
    function schedule() { if (!frame) frame = window.requestAnimationFrame(sync); }
    function onBack(event: PopStateEvent) {
      if (!owned) return;
      event.stopImmediatePropagation(); owned = false;
      const top = layers().at(-1);
      const close = top?.querySelector<HTMLButtonElement>('[data-slot="dialog-close"], [data-slot="sheet-close"]');
      if (close) close.click();
      else document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      schedule();
    }
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-open", "data-closed"] });
    window.addEventListener("popstate", onBack, true); schedule();
    return () => {
      observer.disconnect(); window.cancelAnimationFrame(frame);
      window.removeEventListener("popstate", onBack, true);
      if (owned && window.location.href === url) window.history.back();
    };
  }, [pathname]);
}
