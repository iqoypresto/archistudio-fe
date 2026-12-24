// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildDefaultReportValues, type ReportFormValues } from "../../schemas/report.schema";
import { useSupervisorReportDraft } from "../use-report-draft";

const mocks = vi.hoisted(() => ({
  generation: 1,
  read: vi.fn(),
  remove: vi.fn(),
  write: vi.fn(),
}));

vi.mock("@/core/auth/auth-lifecycle", () => ({ getAuthGeneration: () => mocks.generation }));
vi.mock("@/workspaces/fields/supervisor/features/reports/lib/supervisor-report-session", () => ({
  readSupervisorReportDraft: mocks.read,
  removeSupervisorReportDraft: mocks.remove,
  supervisorReportDraftKey: (areaId: string, date: string) => `draft:${areaId}:${date}`,
  writeSupervisorReportDraft: mocks.write,
}));

let frameId = 0;
let frames: Map<number, FrameRequestCallback>;
function flushFrames() {
  let remaining = 10;
  while (frames.size && remaining-- > 0) act(() => {
    const queued = [...frames.entries()];
    frames.clear();
    queued.forEach(([, callback]) => callback(0));
  });
}

function mountDraft() {
  const restorePhotos = vi.fn();
  const requireReselection = vi.fn();
  const rendered = renderHook(() => {
    const form = useForm<ReportFormValues>({ defaultValues: buildDefaultReportValues() });
    const draft = useSupervisorReportDraft({
      areaId: "area-1", reportDate: "2026-12-22", form,
      photos: [], restorePhotos, requireReselection,
    });
    return { form, draft };
  });
  return { ...rendered, restorePhotos, requireReselection };
}

function persistedPhoto(storedFileId: string | null) {
  return {
    id: "photo-1", fileName: "work.jpg", contentType: "image/jpeg" as const,
    caption: "Area kerja", storedFileId, uploadSessionId: null, takenAt: null,
  };
}

beforeEach(() => {
  mocks.generation = 1;
  vi.clearAllMocks();
  frames = new Map();
  frameId = 0;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frameId += 1;
    frames.set(frameId, callback);
    return frameId;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  Object.defineProperty(window, "requestAnimationFrame", { configurable: true, value: globalThis.requestAnimationFrame });
  Object.defineProperty(window, "cancelAnimationFrame", { configurable: true, value: globalThis.cancelAnimationFrame });
  mocks.read.mockReturnValue(null);
  mocks.write.mockReturnValue(true);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useSupervisorReportDraft", () => {
  it("marks a new draft ready and removes storage when form values stay at defaults", async () => {
    const { result } = mountDraft();
    flushFrames();
    await waitFor(() => expect(result.current.draft.draftReady).toBe(true));
    expect(result.current.draft.draftRestored).toBe(false);
    expect(mocks.remove).toHaveBeenCalledWith("draft:area-1:2026-12-22");
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it("restores expired session values and asks the user to reselect photos", async () => {
    mocks.read.mockReturnValue({
      version: 1,
      values: { reportType: "WORK", progressText: "Pekerjaan dipulihkan" },
      step: 3,
      uploadSession: { sessionId: "expired-session", expiresAt: "2000-01-01T00:00:00.000Z" },
      photos: [persistedPhoto("stored-1")],
    });
    const { result, restorePhotos, requireReselection } = mountDraft();
    flushFrames();
    await waitFor(() => expect(result.current.draft.draftReady).toBe(true));
    expect(result.current.draft.draftRestored).toBe(true);
    expect(result.current.draft.step).toBe(2);
    expect(result.current.draft.uploadSession).toBeNull();
    expect(result.current.form.getValues("progressText")).toBe("Pekerjaan dipulihkan");
    expect(restorePhotos).toHaveBeenCalledWith([persistedPhoto("stored-1")]);
    expect(requireReselection).toHaveBeenCalledOnce();
    expect(result.current.draft.draftNotice).toContain("kedaluwarsa");
  });

  it("restores a valid upload session but moves an incomplete photo draft back to step two", async () => {
    mocks.read.mockReturnValue({
      version: 1,
      values: { reportType: "WORK", progressText: "Lanjutkan" },
      step: 3,
      uploadSession: { sessionId: "session-1", expiresAt: "2999-01-01T00:00:00.000Z" },
      photos: [persistedPhoto(null)],
    });
    const { result, requireReselection } = mountDraft();
    flushFrames();
    await waitFor(() => expect(result.current.draft.draftReady).toBe(true));
    expect(result.current.draft.step).toBe(2);
    expect(result.current.draft.uploadSession).toEqual({ sessionId: "session-1", expiresAt: "2999-01-01T00:00:00.000Z" });
    expect(result.current.draft.draftNotice).toContain("belum terunggah");
    expect(requireReselection).not.toHaveBeenCalled();
  });

  it("persists meaningful form values and normalizes a non-finite worker count", async () => {
    const { result } = mountDraft();
    flushFrames();
    await waitFor(() => expect(result.current.draft.draftReady).toBe(true));
    act(() => {
      result.current.form.setValue("progressText", "Pengecoran lantai satu");
      result.current.form.setValue("workerCount", Number.NaN);
    });
    await waitFor(() => expect(mocks.write).toHaveBeenCalled());
    expect(mocks.write).toHaveBeenCalledWith("draft:area-1:2026-12-22", expect.objectContaining({
      version: 1,
      values: expect.objectContaining({ progressText: "Pengecoran lantai satu", workerCount: undefined }),
      step: 1,
      photos: [],
    }));
    expect(result.current.draft.draftSaved).toBe(true);
    expect(result.current.draft.storageWarning).toBeNull();
  });

  it("shows a warning when storage refuses a meaningful draft", async () => {
    mocks.write.mockReturnValue(false);
    const { result } = mountDraft();
    flushFrames();
    await waitFor(() => expect(result.current.draft.draftReady).toBe(true));
    act(() => result.current.form.setValue("progressText", "Pekerjaan berlangsung"));
    await waitFor(() => expect(result.current.draft.storageWarning).toContain("tidak dapat menyimpan"));
    expect(result.current.draft.draftSaved).toBe(false);
  });

  it("stops persisting after the auth generation changes and after clearing the draft", async () => {
    const { result } = mountDraft();
    flushFrames();
    await waitFor(() => expect(result.current.draft.draftReady).toBe(true));
    mocks.generation = 2;
    act(() => result.current.form.setValue("progressText", "Jangan simpan setelah logout"));
    expect(mocks.write).not.toHaveBeenCalled();

    mocks.generation = 1;
    act(() => result.current.draft.clearDraft());
    act(() => result.current.form.setValue("progressText", "Setelah submit"));
    expect(mocks.remove).toHaveBeenCalledWith("draft:area-1:2026-12-22");
    expect(mocks.write).not.toHaveBeenCalled();
    expect(result.current.draft.draftSaved).toBe(false);
  });
});
