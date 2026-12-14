"use client";
import { useEffect, useState } from "react";

export const SESSION_WAIT_LIMIT_MS = 5_000;
export const SESSION_REDIRECT_LIMIT_MS = 1_500;

/** Never leave a paused/detached/stalled session request behind an indefinite brand screen. */
export function useSessionWaitLimit(waiting: boolean, attempt: number) {
  const [expiredAttempt, setExpiredAttempt] = useState<number | null>(null);
  useEffect(() => {
    if (!waiting) return;
    const timer = window.setTimeout(() => setExpiredAttempt(attempt), SESSION_WAIT_LIMIT_MS);
    return () => window.clearTimeout(timer);
  }, [waiting, attempt]);
  return waiting && expiredAttempt === attempt;
}

/** A resolved auth verdict may recover from a stalled SPA transition using the same trusted target. */
export function useSessionRedirect(target: string | null, replace: (target: string) => void, recover: boolean) {
  useEffect(() => {
    if (!target) return;
    replace(target);
    if (!recover) return;
    const timer = window.setTimeout(() => {
      if (window.location.pathname !== target) window.location.replace(target);
    }, SESSION_REDIRECT_LIMIT_MS);
    return () => window.clearTimeout(timer);
  }, [target, replace, recover]);
}
