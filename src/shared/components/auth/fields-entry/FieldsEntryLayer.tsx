"use client";
import { useCallback, type ReactNode } from "react";
import { useAuthStore } from "@/core/auth/auth.store";
import { finishFieldsEntry, fieldsEntryMatches, useFieldsEntryStore } from "@/core/auth/fields-entry.store";
import { FieldsEntrySplash } from "./FieldsEntrySplash";
export function FieldsEntryLayer({ children }: { children: ReactNode }) {
  const user = useAuthStore(state => state.user);
  const entry = useFieldsEntryStore(state => state.pending);
  const active = fieldsEntryMatches(entry, user?.role, user?.id);
  const finish = useCallback(() => { if (entry) finishFieldsEntry(entry.id); }, [entry]);
  return <><div className="fields-entry-content" inert={active} aria-hidden={active ? true : undefined}>{children}</div>
    {active && entry && <FieldsEntrySplash key={entry.id} role={entry.role} onFinish={finish} />}</>;
}
