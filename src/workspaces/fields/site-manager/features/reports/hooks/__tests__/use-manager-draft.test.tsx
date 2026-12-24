// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ManagerReportValues } from "../../schemas/manager-report.schema";
import { useManagerDraft } from "../use-manager-draft";

const mocks = vi.hoisted(() => ({
  generation: 1,
  read: vi.fn(),
  save: vi.fn(),
  clear: vi.fn(),
  status: vi.fn(),
}));

vi.mock("@/core/auth/auth-lifecycle", () => ({ getAuthGeneration: () => mocks.generation }));
vi.mock("@/workspaces/fields/site-manager/features/reports/lib/manager-report-draft", () => ({
  readManagerDraft: mocks.read,
  saveManagerDraft: mocks.save,
  clearManagerDraft: mocks.clear,
}));
vi.mock("@/workspaces/fields/site-manager/features/reports/api/manager-session.api", () => ({
  managerSessionApi: { status: mocks.status },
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

const values: ManagerReportValues = {
  areaId: "00000000-0000-4000-8000-000000000001",
  eventDate: "2026-12-22",
  bodyBlocks: [{ type: "paragraph", text: "Pekerjaan" }],
};
const photo = (id: string, storedFileId?: string) => ({ id, name: `${id}.jpg`, caption: "Area", progress: storedFileId ? 100 : 0, storedFileId });

function mountDraft(key = "draft-key") {
  const rendered = renderHook(() => {
    const form = useForm<ManagerReportValues>({ defaultValues: values });
    const draft = useManagerDraft(key, form);
    return { form, draft };
  });
  return rendered;
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.generation = 1;
  mocks.read.mockReturnValue(null);
  mocks.status.mockResolvedValue({ status: "OPEN", reportId: null, files: [] });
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
});

afterEach(() => vi.unstubAllGlobals());

describe("useManagerDraft", () => {
  it("creates a new report ID, becomes ready, and autosaves form changes", async () => {
    const { result } = mountDraft();
    flushFrames();
    await waitFor(() => expect(result.current.draft.ready).toBe(true));
    expect(result.current.draft.reportId).toMatch(/^[0-9a-f-]{36}$/i);
    expect(result.current.draft.photos).toEqual([]);
    expect(mocks.save).toHaveBeenCalledWith("draft-key", expect.objectContaining({ reportId: result.current.draft.reportId, values, step: 0, sessionStarted: false, uncertain: false }));

    act(() => result.current.form.setValue("bodyBlocks", [{ type: "paragraph", text: "Pekerjaan diperbarui" }]));
    await waitFor(() => expect(mocks.save).toHaveBeenCalledTimes(2));
    expect(mocks.save.mock.calls.at(-1)?.[1]).toEqual(expect.objectContaining({ values: expect.objectContaining({ bodyBlocks: [{ type: "paragraph", text: "Pekerjaan diperbarui" }] }) }));
  });

  it("restores an active session and keeps only photo receipts still present on the server", async () => {
    mocks.read.mockReturnValue({
      reportId: "report-1", values, step: 2, sessionStarted: true, uncertain: false,
      photos: [photo("one", "file-one"), photo("two", "file-two")],
    });
    mocks.status.mockResolvedValue({ status: "OPEN", reportId: null, files: [{ id: "file-one" }] });
    const { result } = mountDraft();
    flushFrames();
    await waitFor(() => expect(result.current.draft.ready).toBe(true));
    expect(mocks.status).toHaveBeenCalledWith("report-1");
    expect(result.current.form.getValues()).toEqual(values);
    expect(result.current.draft.photos).toEqual([
      photo("one", "file-one"),
      { ...photo("two"), progress: 100, storedFileId: undefined },
    ]);
    expect(result.current.draft.sessionStarted).toBe(true);
    expect(result.current.draft.notice).toContain("dipulihkan");
  });

  it.each(["EXPIRED", "CANCELLED"] as const)("renews the report ID and marks photos for reselecting when the saved session is %s", async (status) => {
    mocks.read.mockReturnValue({ reportId: "old-report", values, step: 2, sessionStarted: true, photos: [photo("one", "file-one")] });
    mocks.status.mockResolvedValue({ status, reportId: null, files: [] });
    const { result } = mountDraft();
    flushFrames();
    await waitFor(() => expect(result.current.draft.ready).toBe(true));
    expect(result.current.draft.reportId).not.toBe("old-report");
    expect(result.current.draft.sessionStarted).toBe(false);
    expect(result.current.draft.uncertain).toBe(false);
    expect(result.current.draft.photos).toEqual([photo("one")]);
  });

  it.each(["SUBMITTED", "FINALIZING"] as const)("marks restored %s sessions uncertain", async (status) => {
    mocks.read.mockReturnValue({ reportId: "report-1", values, step: 2, sessionStarted: true, photos: [] });
    mocks.status.mockResolvedValue({ status, reportId: null, files: [] });
    const { result } = mountDraft();
    flushFrames();
    await waitFor(() => expect(result.current.draft.ready).toBe(true));
    expect(result.current.draft.uncertain).toBe(true);
    expect(result.current.draft.sessionStarted).toBe(true);
  });

  it("keeps a draft uncertain when checking its session fails", async () => {
    mocks.read.mockReturnValue({ reportId: "report-1", values, step: 1, sessionStarted: true, photos: [] });
    mocks.status.mockRejectedValue(new Error("offline"));
    const { result } = mountDraft();
    flushFrames();
    await waitFor(() => expect(result.current.draft.ready).toBe(true));
    expect(result.current.draft.uncertain).toBe(true);
    expect(result.current.draft.reportId).toBe("report-1");
  });

  it("clears the persisted draft and suppresses future writes after completion", async () => {
    const { result } = mountDraft();
    flushFrames();
    await waitFor(() => expect(result.current.draft.ready).toBe(true));
    const savesBeforeClear = mocks.save.mock.calls.length;
    act(() => result.current.draft.clearDraft());
    expect(mocks.clear).toHaveBeenCalledWith("draft-key");
    act(() => result.current.form.setValue("bodyBlocks", [{ type: "paragraph", text: "Should not persist" }]));
    expect(mocks.save).toHaveBeenCalledTimes(savesBeforeClear);
  });

  it("ignores a late session response after authentication changes", async () => {
    let finishStatus: ((value: { status: "OPEN"; reportId: null; files: [] }) => void) | undefined;
    mocks.read.mockReturnValue({ reportId: "report-1", values, step: 2, sessionStarted: true, photos: [] });
    mocks.status.mockReturnValue(new Promise(resolve => { finishStatus = resolve; }));
    const { result } = mountDraft();
    flushFrames();
    await waitFor(() => expect(mocks.status).toHaveBeenCalledOnce());
    mocks.generation = 2;
    await act(async () => { finishStatus?.({ status: "OPEN", reportId: null, files: [] }); await Promise.resolve(); });
    expect(result.current.draft.ready).toBe(false);
    expect(mocks.save).not.toHaveBeenCalled();
  });
});
