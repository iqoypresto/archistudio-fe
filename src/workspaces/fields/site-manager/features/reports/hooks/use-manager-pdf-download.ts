"use client";

import { useEffect, useRef, useState } from "react";
import { getAuthGeneration, getAuthSignal } from "@/core/auth/auth-lifecycle";
import { saveBlob } from "@/shared/lib/download";
import { downloadManagerReportPdf, type ManagerPdfKind, type ManagerPdfTransfer } from "../api/manager-pdf.api";

export type ManagerPdfState = "confirm" | "pending" | "ready" | "error";

export function useManagerPdfDownload(reportId: string, kind: ManagerPdfKind) {
  const [state, setState] = useState<ManagerPdfState>("confirm");
  const [error, setError] = useState<string | null>(null);
  const [transfer, setTransfer] = useState<ManagerPdfTransfer>({ loaded: 0, total: null, percentage: null });
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => { active.current?.abort(); }, [reportId, kind]);
  function cancel() {
    active.current?.abort(); active.current = null;
  }
  function reset() {
    cancel();
    setError(null); setState("confirm");
    setTransfer({ loaded: 0, total: null, percentage: null });
  }
  async function download() {
    if (active.current) return;
    const controller = new AbortController(); active.current = controller;
    const generation = getAuthGeneration();
    const signal = AbortSignal.any([controller.signal, getAuthSignal()]);
    const current = () => active.current === controller && !signal.aborted && generation === getAuthGeneration();
    setError(null); setState("pending");
    setTransfer({ loaded: 0, total: null, percentage: null });
    try {
      const blob = await downloadManagerReportPdf(reportId, kind, signal, value => { if (current()) setTransfer(value); });
      if (!current()) return;
      saveBlob(blob, `laporan-${kind === "supervisor" ? "spv" : "sm"}-${reportId}.pdf`);
      setTransfer({ loaded: blob.size, total: blob.size, percentage: 100 });
      setState("ready");
    } catch (cause) {
      if (!current()) return;
      setError(cause instanceof Error ? cause.message : "PDF gagal disiapkan. Silakan coba lagi.");
      setState("error");
    } finally { if (active.current === controller) active.current = null; }
  }
  return { state, error, transfer, download, reset, cancel };
}
