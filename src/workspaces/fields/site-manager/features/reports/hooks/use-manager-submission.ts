"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { getAuthGeneration, getAuthSignal } from "@/core/auth/auth-lifecycle";
import { uploadApi } from "@/core/api/upload.api";
import type { SupportedImageMime } from "@/core/api/upload.types";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { ApiError } from "@/core/api/api-error";
import { closeManagerOverlayBeforeNavigation } from "@/workspaces/fields/site-manager/shell/use-manager-overlay-back";
import { siteManagerReportApi } from "../api/site-manager-report.api";
import { managerSessionApi, type ManagerContextInput } from "../api/manager-session.api";
import type { ManagerPhoto, ManagerReportValues } from "../schemas/manager-report.schema";
export type ManagerSubmitState = "idle" | "uploading" | "saving" | "unknown" | "failed" | "submitted";
interface Options { reportId: string; context: ManagerContextInput; values: ManagerReportValues; photos: ManagerPhoto[];
  setPhotos: (photos: ManagerPhoto[]) => void; draftKey: string; onSession: () => void; onComplete: () => void; onUncertain: (value: boolean) => void }
export function useManagerSubmission(options: Options) {
  const [state, setState] = useState<ManagerSubmitState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [generation] = useState(getAuthGeneration);
  const controller = useRef<AbortController | null>(null);
  const busy = useRef(false);
  const router = useRouter(); const cache = useQueryClient();
  const alive = () => getAuthGeneration() === generation;
  const finish = async (id: string) => {
    await closeManagerOverlayBeforeNavigation();
    if (!alive()) return;
    options.onComplete(); setState("submitted");
    await cache.invalidateQueries({ queryKey: QUERY_KEYS.siteManagerReports.all });
    await cache.invalidateQueries({ queryKey: QUERY_KEYS.fieldBootstrap.all });
    router.replace(`/fields/site-manager/reports/${id}`);
  };
  async function reconcile() {
    setError(null);
    try {
      const result = await managerSessionApi.status(options.reportId, getAuthSignal());
      if (!alive()) return;
      if (result.status === "SUBMITTED" && result.reportId) await finish(result.reportId);
      else if (result.status === "OPEN") { options.onUncertain(false); setState("failed"); setError("Belum tersimpan. Anda dapat mengirim ulang dengan ID yang sama."); }
      else if (result.status === "FINALIZING") { options.onUncertain(true); setState("unknown"); setError("Penyimpanan sedang dipastikan. Periksa kembali sebelum mengirim ulang."); }
      else { options.onUncertain(false); setState("failed"); setError("Sesi berakhir. Batalkan formulir ini dan buat laporan baru; isian sementara masih tersimpan."); }
    } catch { if (alive()) { options.onUncertain(true); setState("unknown"); setError("Hasil kirim belum diketahui. Sambungkan jaringan dan periksa status."); } }
  }
  async function submit() {
    if (busy.current || state === "unknown") return;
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
      let next = 0;
      const worker = async () => {
        while (next < uploaded.length && !signal.aborted) {
          const index = next++; const photo = uploaded[index];
          if (photo.storedFileId) continue;
          if (!photo.file) throw new Error(`Pilih ulang ${photo.name}.`);
          try {
            const receipt = await uploadApi.uploadFile({ purpose: "site-manager-report-photo", areaId: options.context.areaId, reportId: options.reportId }, photo.file,
              photo.file.type as SupportedImageMime, progress => { if (alive()) { uploaded[index] = { ...uploaded[index], progress }; options.setPhotos([...uploaded]); } }, photo.name, undefined, signal);
            if (!alive()) return;
            uploaded[index] = { ...uploaded[index], storedFileId: receipt.storedFileId, uploadSessionId: receipt.uploadSessionId, progress: 100 };
            options.setPhotos([...uploaded]);
          } catch (e) { uploaded[index] = { ...uploaded[index], error: e instanceof Error ? e.message : "Unggah gagal." }; if (alive()) options.setPhotos([...uploaded]); throw e; }
        }
      };
      const results = await Promise.allSettled([worker(), worker()]);
      const failure = results.find(r => r.status === "rejected");
      if (failure?.status === "rejected") throw failure.reason;
      if (signal.aborted || !alive()) return;
      setState("saving"); options.onUncertain(true); saving = true;
      const payload = { reportId: options.reportId, sessionId: session.sessionId, areaId: options.context.areaId,
        bodyBlocks: options.values.bodyBlocks, photos: uploaded.map((p, position) => ({ storedFileId: p.storedFileId!, caption: p.caption.trim(), position })),
        ...(options.context.type === "WEEKLY" ? { weekStart: options.context.weekStart } : { eventDate: options.context.eventDate }) };
      const report = options.context.type === "WEEKLY" ? await siteManagerReportApi.createWeekly(payload) : await siteManagerReportApi.createUrgent(payload);
      await finish(report.id);
    } catch (e) {
      if (!alive()) return;
      if (saving && (!(e instanceof ApiError) || e.statusCode >= 500 || e.code === "NETWORK_ERROR")) await reconcile();
      else { options.onUncertain(false); setState("failed"); setError(e instanceof Error ? e.message : "Laporan gagal dikirim."); }
    } finally { busy.current = false; }
  }
  async function cancel(sessionStarted: boolean) {
    if (state === "saving" || state === "unknown") { await reconcile(); return; }
    controller.current?.abort();
    try {
      if (sessionStarted) await managerSessionApi.cancel(options.reportId).catch(e => { if (!(e instanceof ApiError && e.statusCode === 404)) throw e; });
      await closeManagerOverlayBeforeNavigation();
      if (!alive()) return;
      options.onComplete(); setState("submitted"); router.replace("/fields/site-manager/reports");
    } catch (e) { if (alive()) { setState("failed"); setError(e instanceof Error ? e.message : "Pembatalan belum berhasil. Coba kembali."); } }
  }
  async function removePhoto(photo: ManagerPhoto) {
    if (busy.current || state === "unknown") return;
    try {
      if (photo.uploadSessionId) await uploadApi.cancelSession(photo.uploadSessionId);
      else if (photo.storedFileId) throw new Error("Foto telah terunggah. Batalkan sesi ini untuk mengganti seluruh foto.");
      if (alive()) options.setPhotos(options.photos.filter(p => p.id !== photo.id));
    } catch (e) { if (alive()) setError(e instanceof Error ? e.message : "Foto belum dapat dihapus."); }
  }
  return { state, error, setError, submit, reconcile, cancel, removePhoto };
}
