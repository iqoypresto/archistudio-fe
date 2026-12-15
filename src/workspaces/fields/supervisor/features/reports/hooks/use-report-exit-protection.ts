"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { reportApi } from "../api/supervisor-report.api";
import { createReportHistoryGuard } from "../lib/report-history-guard";
interface Options {
  shouldWarnBeforeUnload: boolean; submissionStatus: string | null; showSuccess: boolean;
  confirmFinal: boolean; setConfirmFinal: (open: boolean) => void;
  showUploadExit: boolean; setShowUploadExit: (open: boolean) => void;
  uploadController: RefObject<AbortController | null>; activeReportSessionId: RefObject<string | null>;
}
function dismissTopDialog() {
  const top = Array.from(document.querySelectorAll<HTMLElement>(
    '[data-slot="dialog-content"]:not([data-closed]), [data-slot="sheet-content"]:not([data-closed])',
  )).filter(node => node.getClientRects().length > 0).at(-1);
  if (!top) return false;
  const close = top.querySelector<HTMLButtonElement>('[data-slot="dialog-close"], [data-slot="sheet-close"]');
  if (close) close.click();
  else document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  return true;
}
export function useReportExitProtection(options: Options) {
  const router = useRouter();
  const { submissionStatus, uploadController, activeReportSessionId, showSuccess, setShowUploadExit } = options;
  const current = useRef(options); const token = useRef<string | null>(null);
  const guard = useRef<ReturnType<typeof createReportHistoryGuard> | null>(null);
  const leaving = useRef(false);
  useLayoutEffect(() => { current.current = options; }, [options]);
  const release = useCallback(() => { leaving.current = true; return guard.current?.release() ?? Promise.resolve(); }, []);
  const leave = useCallback(async (target: string) => { await release(); router.replace(target); }, [release, router]);
  useEffect(() => {
    token.current ??= crypto.randomUUID(); leaving.current = false;
    const historyGuard = createReportHistoryGuard(window, token.current, () => {
      const state = current.current;
      if (state.showUploadExit) { state.setShowUploadExit(false); return; }
      if (state.confirmFinal) { state.setConfirmFinal(false); return; }
      if (dismissTopDialog()) return;
      if (state.showSuccess) { void leave("/fields/supervisor/reports"); return; }
      if (["uploading", "saving", "unknown"].includes(state.submissionStatus ?? "")) { state.setShowUploadExit(true); return; }
      void release().then(() => window.history.back());
    });
    guard.current = historyGuard;
    return () => { historyGuard.dispose(); if (guard.current === historyGuard) guard.current = null; };
  }, [leave, release]);
  useEffect(() => {
    const interceptLink = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const target = new URL(link.href, window.location.href);
      if (target.origin !== window.location.origin || target.href === window.location.href) return;
      event.preventDefault(); event.stopImmediatePropagation();
      if (["uploading", "saving", "unknown"].includes(current.current.submissionStatus ?? "")) current.current.setShowUploadExit(true);
      else void leave(`${target.pathname}${target.search}${target.hash}`);
    };
    const warn = (event: BeforeUnloadEvent) => {
      if (!leaving.current && current.current.shouldWarnBeforeUnload) { event.preventDefault(); event.returnValue = ""; }
    };
    document.addEventListener("click", interceptLink, true); window.addEventListener("beforeunload", warn);
    return () => { document.removeEventListener("click", interceptLink, true); window.removeEventListener("beforeunload", warn); };
  }, [leave]);
  useEffect(() => {
    if (submissionStatus !== "uploading") return;
    const cancelOnPageHide = () => {
      uploadController.current?.abort();
      const sessionId = activeReportSessionId.current;
      if (sessionId) reportApi.cancelUploadSessionOnPageHide(sessionId);
    };
    window.addEventListener("pagehide", cancelOnPageHide);
    return () => window.removeEventListener("pagehide", cancelOnPageHide);
  }, [submissionStatus, uploadController, activeReportSessionId]);
  useEffect(() => { if (showSuccess) setShowUploadExit(false); }, [showSuccess, setShowUploadExit]);
  return { leave };
}
