"use client";
import { uploadPhotoBatch } from "@/shared/lib/report-photo-upload";
import { useCallback, useLayoutEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { getAuthGeneration, getAuthSignal } from "@/core/auth/auth-lifecycle";
import { uploadApi } from "@/core/api/upload.api";
import { uploadManagerPhoto } from "../lib/manager-photo-upload";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { ApiError } from "@/core/api/api-error";
import { closeManagerOverlayBeforeNavigation } from "@/workspaces/fields/site-manager/shell/use-manager-overlay-back";
import { siteManagerReportApi } from "../api/site-manager-report.api";
import { managerSessionApi, type ManagerContextInput } from "../api/manager-session.api";
import type { ManagerPhoto, ManagerReportValues } from "../schemas/manager-report.schema";
export type ManagerSubmitState = "idle" | "uploading" | "saving" | "unknown" | "failed" | "submitted";
interface Options { reportId: string; context: ManagerContextInput; values: ManagerReportValues; photos: ManagerPhoto[];
  setPhotos: Dispatch<SetStateAction<ManagerPhoto[]>>; draftKey: string; onSession: () => void; onComplete: () => void; onUncertain: (value: boolean) => void }
export function useManagerSubmission(options: Options) {
  const [state, setState] = useState<ManagerSubmitState>("idle");
  const [submitted, setSubmitted] = useState<{ id: string; at: string; label?: string } | null>(null);
  // Activity preserves pages: a success notification must not replay after navigating back.
  useLayoutEffect(() => () => setSubmitted(null), []);
  const [error, setError] = useState<string | null>(null);
  const [generation] = useState(getAuthGeneration);
  const controller = useRef<AbortController | null>(null);
  const busy = useRef(false);
  const router = useRouter(); const cache = useQueryClient();
  const alive = () => getAuthGeneration() === generation;
  const finish = async (id: string, at?: string, label?: string) => {
    await closeManagerOverlayBeforeNavigation();
    if (!alive()) return;
    const report = at && label ? { submittedAt: at, submittedAtLabel: label } : await siteManagerReportApi.getById(id, getAuthSignal());
    if (!alive()) return;
    options.onComplete(); options.onUncertain(false); setError(null); setState("submitted");
    setSubmitted({ id, at: report.submittedAt, label: report.submittedAtLabel });
    void cache.invalidateQueries({ queryKey: QUERY_KEYS.siteManagerReports.all });
    void cache.invalidateQueries({ queryKey: QUERY_KEYS.fieldBootstrap.all });
  };
  async function reconcile() {
    setError(null);
    try {
      const result = await managerSessionApi.status(options.reportId, getAuthSignal());
      if (!alive()) return;
      if (result.status === "SUBMITTED" && result.reportId) await finish(result.reportId);
      else if (result.status === "OPEN") { options.onUncertain(false); setState("failed"); setError(options.photos.length > 0 && options.photos.every(photo => photo.storedFileId) ? "Foto sudah terunggah, tetapi laporan belum tersimpan. Coba kirim kembali." : "Laporan belum tersimpan. Periksa foto lalu coba kirim kembali."); }
      else if (result.status === "FINALIZING") { options.onUncertain(true); setState("unknown"); setError("Penyimpanan sedang dipastikan. Periksa kembali sebelum mengirim ulang."); }
      else { options.onUncertain(false); setState("failed"); setError("Sesi berakhir. Batalkan formulir ini dan buat laporan baru; isian sementara masih tersimpan."); }
    } catch { if (alive()) { options.onUncertain(true); setState("unknown"); setError("Hasil kirim belum diketahui. Sambungkan jaringan dan periksa status."); } }
  }
  async function submit() {
    if (busy.current || state === "unknown" || state === "submitted") return;
    busy.current = true; setError(null); setState("uploading");
    controller.current = new AbortController();
    const signal = AbortSignal.any([controller.current.signal, getAuthSignal()]);
    let saving = false;
    try {
      options.onSession();
      const session = await managerSessionApi.initialize(options.reportId, options.context, signal);
      if (!alive()) return;
      if (session.status === "SUBMITTED") { await reconcile(); return; }
      const uploaded: ManagerPhoto[] = options.photos.map(p => ({ ...p, error: undefined }));
      const results = await uploadPhotoBatch(uploaded, async (photo, order, uploadSignal) => {
        const index = order - 1;
        if (photo.storedFileId) return photo;
        try {
          const result = await uploadManagerPhoto(photo, { areaId: options.context.areaId, reportId: options.reportId, photoOrder: order }, change => {
            if (alive()) { uploaded[index] = { ...uploaded[index], ...change }; options.setPhotos([...uploaded]); }
          }, uploadSignal);
          if (!alive()) return null;
          uploaded[index] = result; options.setPhotos([...uploaded]); return result;
        } catch (error) {
          uploaded[index] = { ...uploaded[index], error: error instanceof Error ? error.message : "Unggah gagal." };
          if (alive()) options.setPhotos([...uploaded]); return null;
        }
      }, signal);
      if (!results) { if (signal.aborted) return; throw new Error("Sebagian foto gagal diunggah. Periksa foto yang gagal lalu coba lagi."); }
      if (signal.aborted || !alive()) return;
      setState("saving"); options.onUncertain(true); saving = true;
      const payload = { reportId: options.reportId, sessionId: session.sessionId, areaId: options.context.areaId,
        bodyBlocks: options.values.bodyBlocks, photos: uploaded.map((p, position) => ({ storedFileId: p.storedFileId!, caption: p.caption.trim(), position })),
        ...(options.context.type === "WEEKLY" ? { weekStart: options.context.weekStart } : { eventDate: options.context.eventDate }) };
      const report = options.context.type === "WEEKLY" ? await siteManagerReportApi.createWeekly(payload) : await siteManagerReportApi.createUrgent(payload);
      await finish(report.id, report.submittedAt, report.submittedAtLabel);
    } catch (e) {
      if (!alive() || signal.aborted) return;
      if (saving && (!(e instanceof ApiError) || e.statusCode >= 500 || e.code === "NETWORK_ERROR")) await reconcile();
      else { options.onUncertain(false); setState("failed"); setError(e instanceof Error ? e.message : "Laporan gagal dikirim."); }
    } finally { busy.current = false; }
  }
  async function cancel(sessionStarted: boolean, beforeNavigate?: () => Promise<void>) {
    if (state === "submitted") return;
    if (state === "saving" || state === "unknown") { await reconcile(); return; }
    controller.current?.abort();
    try {
      if (sessionStarted) await managerSessionApi.cancel(options.reportId).catch(e => { if (!(e instanceof ApiError && e.statusCode === 404)) throw e; });
      await closeManagerOverlayBeforeNavigation();
      if (!alive()) return;
      await beforeNavigate?.();
      if (!alive()) return;
      options.onComplete(); setState("submitted"); router.replace("/fields/site-manager/reports");
    } catch (e) { if (alive()) { setState("failed"); setError(e instanceof Error ? e.message : "Pembatalan belum berhasil. Coba kembali."); } }
  }
  async function retryPhoto(photo: ManagerPhoto) {
    if (busy.current || state === "unknown" || state === "submitted") return;
    busy.current = true; setError(null); setState("uploading"); controller.current = new AbortController();
    const signal = AbortSignal.any([controller.current.signal, getAuthSignal()]);
    const photos = options.photos.map(p => p.id === photo.id ? { ...p, error: undefined } : p);
    try {
      const result = await uploadManagerPhoto(photo, { areaId: options.context.areaId, reportId: options.reportId, photoOrder: Math.max(1, options.photos.findIndex(p => p.id === photo.id) + 1) }, change => {
        const index = photos.findIndex(p => p.id === photo.id);
        if (alive() && index >= 0) { photos[index] = { ...photos[index], ...change }; options.setPhotos([...photos]); }
      }, signal);
      if (alive()) { options.setPhotos(photos.map(p => p.id === photo.id ? result : p)); setState("idle"); }
    } catch (error) {
      if (alive() && !signal.aborted) { options.setPhotos(photos.map(p => p.id === photo.id ? { ...p, error: error instanceof Error ? error.message : "Unggah gagal." } : p)); setState("failed"); }
    } finally { busy.current = false; }
  }
  const navigateAfterSuccess = useCallback(() => {
    if (submitted && getAuthGeneration() === generation) router.replace("/fields/site-manager/reports");
  }, [submitted, generation, router]);
  async function removePhoto(photo: ManagerPhoto) {
    if (busy.current || state === "unknown" || state === "submitted") return;
    try {
      if (photo.uploadSessionId) await uploadApi.cancelSession(photo.uploadSessionId);
      else if (photo.storedFileId) throw new Error("Foto telah terunggah. Batalkan sesi ini untuk mengganti seluruh foto.");
      if (alive()) options.setPhotos(current => current.filter(p => p.id !== photo.id));
    } catch (e) { if (alive()) setError(e instanceof Error ? e.message : "Foto belum dapat dihapus."); }
  }
  return { state, error, setError, submit, reconcile, cancel, removePhoto, retryPhoto, submitted, navigateAfterSuccess };
}
