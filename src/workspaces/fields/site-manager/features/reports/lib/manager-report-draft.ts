import type { ManagerPhoto, ManagerReportValues } from "../schemas/manager-report.schema";
export const MANAGER_DRAFT_PREFIX = "archistudio:site-manager-report:";
export interface ManagerDraft { reportId: string; values: ManagerReportValues; step: number; sessionStarted: boolean; uncertain?: boolean; photos: ManagerPhoto[] }
export function managerDraftKey(userId: string, type: string, areaId?: string, weekStart?: string) {
  return `${MANAGER_DRAFT_PREFIX}${userId}:${type}:${areaId ?? "choose"}:${weekStart ?? "urgent"}`;
}
export function hasMeaningfulManagerDraft(
  draft: Pick<ManagerDraft, "values" | "photos" | "sessionStarted" | "uncertain">,
): boolean {
  if (draft.sessionStarted || draft.uncertain || draft.photos.length > 0) return true;
  if (draft.values.bodyBlocks.length > 1) return true;
  return draft.values.bodyBlocks.some((block) => block.text.trim().length > 0);
}
export function readManagerDraft(key: string): ManagerDraft | null {
  try {
    const raw: unknown = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (!raw || typeof raw !== "object" || !("reportId" in raw) || !("values" in raw) || !("photos" in raw)) return null;
    const draft = raw as ManagerDraft;
    if (typeof draft.reportId !== "string" || !Array.isArray(draft.photos) || draft.photos.length > 20) return null;
    const { bodyText, ...values } = draft.values as ManagerReportValues & { bodyText?: unknown };
    const bodyBlocks = Array.isArray(values.bodyBlocks) ? values.bodyBlocks : typeof bodyText === "string" ? [{ type: "paragraph" as const, text: bodyText }] : [{ type: "paragraph" as const, text: "" }];
    const normalized: ManagerDraft = { ...draft, values: { ...values, bodyBlocks }, step: Math.max(0, Math.min(2, draft.step || 0)), photos: draft.photos.map(p => ({ id: p.id, name: p.name, caption: typeof p.caption === "string" ? p.caption : "", storedFileId: p.storedFileId, uploadSessionId: p.uploadSessionId, progress: p.storedFileId ? 100 : 0 })) };
    return hasMeaningfulManagerDraft(normalized) ? normalized : null;
  } catch { return null; }
}
export function saveManagerDraft(key: string, draft: ManagerDraft) {
  if (!hasMeaningfulManagerDraft(draft)) { clearManagerDraft(key); return; }
  try { sessionStorage.setItem(key, JSON.stringify({ ...draft, photos: draft.photos.map(p => ({ id: p.id, name: p.name, caption: typeof p.caption === "string" ? p.caption : "", storedFileId: p.storedFileId, uploadSessionId: p.uploadSessionId, progress: p.progress, error: p.error })) })); } catch { /* Restricted storage does not block submission. */ }
}
export function clearManagerDraft(key: string) { try { sessionStorage.removeItem(key); } catch { /* Restricted storage. */ } }
