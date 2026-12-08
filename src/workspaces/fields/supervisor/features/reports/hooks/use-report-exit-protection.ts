"use client";
import { useEffect, type RefObject } from "react";
import { reportApi } from "../api/supervisor-report.api";

export function useReportExitProtection({ shouldWarnBeforeUnload, submissionStatus, setShowUploadExit,
  uploadController, activeReportSessionId }: {
  shouldWarnBeforeUnload: boolean;
  submissionStatus: string | null;
  setShowUploadExit: (open: boolean) => void;
  uploadController: RefObject<AbortController | null>;
  activeReportSessionId: RefObject<string | null>;
}) {
  useEffect(() => {
    if (!shouldWarnBeforeUnload) return;
    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [shouldWarnBeforeUnload]);

  useEffect(() => {
    if (submissionStatus !== "uploading" && submissionStatus !== "saving" && submissionStatus !== "unknown") return;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    const currentState = window.history.state;
    const interceptBack = (event: PopStateEvent) => {
      event.stopImmediatePropagation();
      window.history.pushState(currentState, "", currentUrl);
      setShowUploadExit(true);
    };
    window.addEventListener("popstate", interceptBack, true);
    return () => window.removeEventListener("popstate", interceptBack, true);
  }, [submissionStatus, setShowUploadExit]);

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

}
