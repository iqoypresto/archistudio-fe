"use client";
import { useEffect } from "react";
import { useAuthStore } from "@/core/auth/auth.store";
import { ownerMaintenanceApi } from "../api/owner-maintenance.api";

export function useOwnerMaintenance(ready: boolean) {
  const userId = useAuthStore((state) => state.user?.id);
  const role = useAuthStore((state) => state.user?.role);
  useEffect(() => {
    if (!ready || role !== "OWNER" || !userId) return;
    const controller = new AbortController();
    const frame = requestAnimationFrame(() => { void ownerMaintenanceApi.cleanup(controller.signal).catch(() => undefined); });
    return () => { cancelAnimationFrame(frame); controller.abort(); };
  }, [ready, role, userId]);
}
