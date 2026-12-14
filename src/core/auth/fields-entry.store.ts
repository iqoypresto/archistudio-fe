import { create } from "zustand";
export type FieldsEntryRole = "SITE_MANAGER" | "SUPERVISOR";
export interface FieldsEntry { id: number; userId: string; role: FieldsEntryRole }
interface EntryState { pending: FieldsEntry | null }
let sequence = 0;
export const useFieldsEntryStore = create<EntryState>(() => ({ pending: null }));
export function armFieldsEntry(role: string, userId: string) {
  useFieldsEntryStore.setState({ pending: role === "SITE_MANAGER" || role === "SUPERVISOR" ? { id: ++sequence, userId, role } : null });
}
export function finishFieldsEntry(id?: number) {
  if (id === undefined || useFieldsEntryStore.getState().pending?.id === id) useFieldsEntryStore.setState({ pending: null });
}
export function fieldsEntryMatches(entry: FieldsEntry | null, role: string | undefined, userId: string | undefined) {
  return Boolean(entry && entry.role === role && entry.userId === userId);
}
