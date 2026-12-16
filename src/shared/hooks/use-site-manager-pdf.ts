"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { getAuthGeneration, getAuthSignal } from "@/core/auth/auth-lifecycle";
import { getSiteManagerPdf } from "../api/site-manager-pdf.api";
import { saveBlob } from "../lib/download";

export function useSiteManagerPdf(reportId: string, surface: "fields/site-manager" | "office") {
  const [pending, setPending] = useState(false);
  const busy = useRef(false);

  async function download() {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    const generation = getAuthGeneration();
    try {
      const { blob, fileName } = await getSiteManagerPdf(reportId, surface, getAuthSignal());
      if (generation === getAuthGeneration()) {
        saveBlob(blob, fileName);
      }
    } catch (error) {
      if (generation === getAuthGeneration()) {
        toast.error(error instanceof Error ? error.message : "PDF gagal diunduh.");
      }
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return { pending, download };
}
