"use client";
import { useEffect, useState, useRef } from "react";
import type { UseFormReturn } from "react-hook-form";
import { getAuthGeneration } from "@/core/auth/auth-lifecycle";
import { readManagerDraft, saveManagerDraft, clearManagerDraft, type ManagerDraft } from "../lib/manager-report-draft";
import type { ManagerPhoto, ManagerReportValues } from "../schemas/manager-report.schema";
import { managerSessionApi } from "../api/manager-session.api";

export function useManagerDraft(key: string, form: UseFormReturn<ManagerReportValues>) {
  const completed = useRef(false);
  const clearDraft = () => { completed.current = true; clearManagerDraft(key); };
  const [initialDraft] = useState<ManagerDraft | null>(() => readManagerDraft(key));
  const [reportId, setReportId] = useState(() => initialDraft?.reportId ?? crypto.randomUUID());
  const [photos, setPhotos] = useState<ManagerPhoto[]>(() => initialDraft?.photos ?? []);
  const [checkingSession, setCheckingSession] = useState(() => Boolean(initialDraft?.sessionStarted));
  const [sessionStarted, setSessionStarted] = useState(() => Boolean(initialDraft?.sessionStarted));
  const [uncertain, setUncertain] = useState(() => Boolean(initialDraft?.uncertain));
  const [notice, setNotice] = useState<string | null>(() =>
    initialDraft && !initialDraft.sessionStarted
      ? "Isian sementara dipulihkan. Foto lokal yang belum terunggah perlu dipilih ulang."
      : null,
  );
  const [generation] = useState(getAuthGeneration);
  const [ready, setReady] = useState(() => !initialDraft);

  useEffect(() => {
    if (!initialDraft) return;
    let cancelled = false;
    void (async () => {
      // Defer hydration until subscriptions are mounted, even without an upload session.
      await Promise.resolve();
      if (cancelled || getAuthGeneration() !== generation) return;
      const nextDraft: ManagerDraft = { ...initialDraft };
      let restored = initialDraft.photos;
      if (initialDraft.sessionStarted) try {
        const status = await managerSessionApi.status(initialDraft.reportId);
        restored = restored.map(p => ({ ...p, storedFileId: status.files?.some(f => f.id === p.storedFileId) ? p.storedFileId : undefined }));
        if (status.status === "SUBMITTED" || status.status === "FINALIZING") nextDraft.uncertain = true;
        if (["EXPIRED", "CANCELLED"].includes(status.status)) {
          nextDraft.reportId = crypto.randomUUID();
          nextDraft.sessionStarted = false;
          nextDraft.uncertain = false;
          restored = restored.map(p => ({ ...p, storedFileId: undefined, progress: 0 }));
        }
      } catch {
        nextDraft.uncertain = true;
      }
      if (cancelled || getAuthGeneration() !== generation) return;
      form.reset(nextDraft.values);
      setReportId(nextDraft.reportId);
      setPhotos(restored);
      setSessionStarted(nextDraft.sessionStarted);
      setUncertain(Boolean(nextDraft.uncertain));
      setNotice("Isian sementara dipulihkan. Foto lokal yang belum terunggah perlu dipilih ulang.");
      setCheckingSession(false);
      setReady(true);
    })();
    return () => { cancelled = true; };
  }, [initialDraft, form, generation]);

  useEffect(() => {
    if (!ready || checkingSession) return;
    const save = () => {
      if (!completed.current && getAuthGeneration() === generation) {
        saveManagerDraft(key, { reportId, values: form.getValues(), photos, step: 0, sessionStarted, uncertain });
      }
    };
    save();
    const subscription = form.watch(save);
    return () => subscription.unsubscribe();
  }, [key, ready, checkingSession, form, reportId, photos, sessionStarted, uncertain, generation]);

  return { clearDraft, reportId, photos, setPhotos, ready, checkingSession, sessionStarted, setSessionStarted, notice, uncertain, setUncertain };
}
