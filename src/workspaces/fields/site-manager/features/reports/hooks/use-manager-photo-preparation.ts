"use client";
import { useEffect, useRef, type Dispatch, type SetStateAction } from "react";
import { prepareReportPhotoFile } from "@/shared/lib/prepare-report-photo";
import { registerAuthSessionCleanup } from "@/core/auth/auth.store";
import { getAuthGeneration } from "@/core/auth/auth-lifecycle";
import { uploadApi } from "@/core/api/upload.api";
import type { ManagerPhoto } from "../schemas/manager-report.schema";
export function useManagerPhotoPreparation(setPhotos: Dispatch<SetStateAction<ManagerPhoto[]>>) {
  const active = useRef(new Map<string, AbortController>());
  const generation = useRef(getAuthGeneration());
  useEffect(() => {
    const jobs = active.current;
    const abort = () => { jobs.forEach(controller => controller.abort()); jobs.clear(); };
    const unregister = registerAuthSessionCleanup(abort);
    return () => { unregister(); abort(); };
  }, []);
  async function prepare(id: string, file: File, previousSessionId?: string) {
    active.current.get(id)?.abort(); const controller = new AbortController(); active.current.set(id, controller);
    setPhotos(current => current.map(photo => photo.id === id ? { ...photo, preparing: true, preparationFailed: false, originalFile: file, error: undefined } : photo));
    try {
      if (previousSessionId) await uploadApi.cancelSession(previousSessionId);
      const prepared = await prepareReportPhotoFile(file, file.type, controller.signal);
      if (!controller.signal.aborted && generation.current === getAuthGeneration()) setPhotos(current => current.map(photo => photo.id === id ? { ...photo, ...(previousSessionId && { uploadSessionId: undefined }), file: prepared.file, preparing: false, preparationFailed: false, error: undefined } : photo));
    } catch {
      if (!controller.signal.aborted && generation.current === getAuthGeneration()) setPhotos(current => current.map(photo => photo.id === id ? { ...photo, preparing: false, preparationFailed: true, error: "Gagal menyiapkan foto." } : photo));
    } finally { if (active.current.get(id) === controller) active.current.delete(id); }
  }
  function cancel(id: string) { active.current.get(id)?.abort(); active.current.delete(id); }
  return { prepare, cancel };
}
