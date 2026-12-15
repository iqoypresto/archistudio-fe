"use client";
import { useEffect, useState } from "react";
export function useReportWakeLock(active: boolean) {
  const [sentinel, setSentinel] = useState<WakeLockSentinel | null>(null);
  useEffect(() => {
    if (!active || !navigator.wakeLock) return;
    let stopped = false, acquiring = false;
    let lock: WakeLockSentinel | null = null;
    async function acquire() {
      if (stopped || acquiring || document.visibilityState !== "visible" || lock && !lock.released) return;
      acquiring = true;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (stopped || document.visibilityState !== "visible") { await next.release(); return; }
        lock = next; setSentinel(next);
        next.addEventListener("release", () => {
          if (!stopped) setSentinel(current => current === next ? null : current);
        }, { once: true });
      } catch { if (!stopped) setSentinel(null); }
      finally { acquiring = false; }
    }
    void acquire(); document.addEventListener("visibilitychange", acquire);
    return () => { stopped = true; document.removeEventListener("visibilitychange", acquire); void lock?.release().catch(() => undefined); };
  }, [active]);
  return active && sentinel !== null && !sentinel.released;
}
