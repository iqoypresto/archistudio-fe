"use client";
import { useEffect, useState, useRef } from "react";
import type { UseFormReturn } from "react-hook-form";
import { getAuthGeneration } from "@/core/auth/auth-lifecycle";
import { readManagerDraft, saveManagerDraft, clearManagerDraft } from "../lib/manager-report-draft";
import type { ManagerPhoto, ManagerReportValues } from "../schemas/manager-report.schema";
import { managerSessionApi } from "../api/manager-session.api";
export function useManagerDraft(key: string, form: UseFormReturn<ManagerReportValues>) {
  const completed = useRef(false);
  const clearDraft = () => { completed.current = true; clearManagerDraft(key); };
  const [reportId, setReportId] = useState(""); const [photos, setPhotos] = useState<ManagerPhoto[]>([]);
  const [step, setStep] = useState(0); const [ready, setReady] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false); const [uncertain, setUncertain] = useState(false);
  const [notice, setNotice] = useState<string | null>(null); const [generation] = useState(getAuthGeneration);
  useEffect(() => {
    let cancelled = false;
    const frame = requestAnimationFrame(async () => {
      const draft = readManagerDraft(key);
      let restored = draft?.photos ?? [];
      if (draft) {
        if (draft.sessionStarted) {
          try {
            const status = await managerSessionApi.status(draft.reportId);
            restored = restored.map(p => ({ ...p, storedFileId: status.files?.some(f => f.id === p.storedFileId) ? p.storedFileId : undefined }));
            if (status.status === "SUBMITTED" || status.status === "FINALIZING") draft.uncertain = true;
            if (["EXPIRED", "CANCELLED"].includes(status.status)) { draft.reportId = crypto.randomUUID(); draft.sessionStarted = false; draft.uncertain = false; restored = restored.map(p => ({ ...p, storedFileId: undefined, progress: 0 })); }
          } catch { draft.uncertain = true; }
        }
        if (cancelled || getAuthGeneration() !== generation) return;
        form.reset(draft.values); setStep(draft.step); setSessionStarted(draft.sessionStarted); setUncertain(Boolean(draft.uncertain));
        setNotice("Isian sementara dipulihkan. Foto lokal yang belum terunggah perlu dipilih ulang.");
      }
      if (cancelled || getAuthGeneration() !== generation) return;
      setReportId(draft?.reportId ?? crypto.randomUUID()); setPhotos(restored); setReady(true);
    });
    return () => { cancelled = true; cancelAnimationFrame(frame); };
  }, [key, form, generation]);
  useEffect(() => {
    if (!ready) return;
    const save = () => { if (!completed.current && getAuthGeneration() === generation) saveManagerDraft(key, { reportId, values: form.getValues(), photos, step, sessionStarted, uncertain }); };
    save(); const subscription = form.watch(save);
    return () => subscription.unsubscribe();
  }, [key, ready, form, reportId, photos, step, sessionStarted, uncertain, generation]);
  return { clearDraft, reportId, photos, setPhotos, step, setStep, ready, sessionStarted, setSessionStarted, notice, uncertain, setUncertain };
}
