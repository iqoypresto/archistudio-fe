"use client";
import { useCallback, useSyncExternalStore } from "react";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { QUERY_KEYS, SUPERVISOR_HOME_REPORT_QUERY } from "@/core/api/query-keys";
import type { FieldsEntryRole } from "./fields-entry.store";
export function isFieldsEntryReady(client: QueryClient, role: FieldsEntryRole) {
  if (client.getQueryState(QUERY_KEYS.auth.me())?.status === "error") return true;
  const homeKey = role === "SITE_MANAGER" ? QUERY_KEYS.fieldBootstrap.all : QUERY_KEYS.supervisorHome.all;
  const home = client.getQueryState(homeKey)?.status;
  if (home === "error") return true;
  if (home !== "success") return false;
  if (role === "SITE_MANAGER") return true;
  const recent = client.getQueryState(QUERY_KEYS.reports.fieldHistoryList(SUPERVISOR_HOME_REPORT_QUERY))?.status;
  return recent === "success" || recent === "error";
}
export function useFieldsEntryReadiness(role: FieldsEntryRole) {
  const client = useQueryClient();
  const subscribe = useCallback((notify: () => void) => client.getQueryCache().subscribe(notify), [client]);
  const snapshot = useCallback(() => isFieldsEntryReady(client, role), [client, role]);
  return useSyncExternalStore(subscribe, snapshot, () => false);
}
