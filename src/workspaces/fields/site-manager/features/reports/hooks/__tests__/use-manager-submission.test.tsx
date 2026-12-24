// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/api/api-error";
import { QUERY_KEYS } from "@/core/api/query-keys";
import type { ManagerPhoto, ManagerReportValues } from "../../schemas/manager-report.schema";
import type { ManagerContextInput } from "../../api/manager-session.api";
import { useManagerSubmission } from "../use-manager-submission";

const mocks = vi.hoisted(() => ({
  generation: 1,
  authSignal: null as AbortSignal | null,
  replace: vi.fn(),
  status: vi.fn(), initialize: vi.fn(), cancel: vi.fn(),
  createWeekly: vi.fn(), createUrgent: vi.fn(), getById: vi.fn(),
  cancelSession: vi.fn(), uploadManagerPhoto: vi.fn(), uploadPhotoBatch: vi.fn(),
  closeOverlay: vi.fn(),
}));

vi.mock("@/core/auth/auth-lifecycle", () => ({
  getAuthGeneration: () => mocks.generation,
  getAuthSignal: () => mocks.authSignal,
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: mocks.replace }) }));
vi.mock("@/workspaces/fields/site-manager/features/reports/api/manager-session.api", () => ({
  managerSessionApi: { status: mocks.status, initialize: mocks.initialize, cancel: mocks.cancel },
}));
vi.mock("@/workspaces/fields/site-manager/features/reports/api/site-manager-report.api", () => ({
  siteManagerReportApi: { createWeekly: mocks.createWeekly, createUrgent: mocks.createUrgent, getById: mocks.getById },
}));
vi.mock("@/core/api/upload.api", () => ({ uploadApi: { cancelSession: mocks.cancelSession } }));
vi.mock("@/workspaces/fields/site-manager/shell/use-manager-overlay-back", () => ({ closeManagerOverlayBeforeNavigation: mocks.closeOverlay }));
vi.mock("@/shared/lib/report-photo-upload", () => ({ uploadPhotoBatch: mocks.uploadPhotoBatch }));
vi.mock("@/workspaces/fields/site-manager/features/reports/lib/manager-photo-upload", () => ({ uploadManagerPhoto: mocks.uploadManagerPhoto }));

const values: ManagerReportValues = {
  areaId: "00000000-0000-4000-8000-000000000001",
  eventDate: "2026-12-22",
  bodyBlocks: [{ type: "paragraph", text: "Pekerjaan selesai" }, { type: "bullet", text: "Area dibersihkan" }],
};
const baseContext: ManagerContextInput = { type: "WEEKLY", areaId: values.areaId, weekStart: "2026-12-21" };
const photo = (id: string, extra: Partial<ManagerPhoto> = {}): ManagerPhoto => ({
  id, name: `${id}.jpg`, caption: ` ${id} caption `, progress: 0,
  file: new File([new Uint8Array([1])], `${id}.jpg`, { type: "image/jpeg" }),
  ...extra,
});

function setup(overrides: Partial<{
  reportId: string;
  context: ManagerContextInput;
  photos: ManagerPhoto[];
}> = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  const onComplete = vi.fn(); const onSession = vi.fn(); const onUncertain = vi.fn(); const setPhotos = vi.fn();
  const options = {
    reportId: "report-1", context: baseContext, values, photos: [photo("photo-1")], setPhotos,
    draftKey: "draft-key", onSession, onComplete, onUncertain,
    ...overrides,
  };
  function wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  }
  const rendered = renderHook(() => useManagerSubmission(options), { wrapper });
  return { ...rendered, client, options, onComplete, onSession, onUncertain, setPhotos };
}

const reportResult = { id: "submitted-1", submittedAt: "2026-12-22T10:00:00.000Z", submittedAtLabel: "22 Des 2026, 17.00" };

beforeEach(() => {
  vi.clearAllMocks();
  mocks.generation = 1;
  mocks.authSignal = new AbortController().signal;
  mocks.initialize.mockResolvedValue({ sessionId: "session-1", status: "OPEN" });
  mocks.status.mockResolvedValue({ status: "OPEN", reportId: null, files: [] });
  mocks.cancel.mockResolvedValue(undefined);
  mocks.createWeekly.mockResolvedValue(reportResult);
  mocks.createUrgent.mockResolvedValue(reportResult);
  mocks.getById.mockResolvedValue(reportResult);
  mocks.cancelSession.mockResolvedValue(undefined);
  mocks.uploadManagerPhoto.mockImplementation(async (item: ManagerPhoto) => ({ ...item, storedFileId: "stored-photo-1" }));
  mocks.uploadPhotoBatch.mockImplementation(async (items: ManagerPhoto[], upload: (item: ManagerPhoto, order: number, signal: AbortSignal) => Promise<ManagerPhoto | null>, signal: AbortSignal) => {
    const results = await Promise.all(items.map((item, index) => upload(item, index + 1, signal)));
    return results.every(Boolean) ? results : null;
  });
  mocks.closeOverlay.mockResolvedValue(undefined);
});

describe("useManagerSubmission", () => {
  it("initializes, uploads, creates a weekly report, invalidates caches, then navigates after success", async () => {
    const { result, client, options, onComplete, onSession, onUncertain } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    await act(async () => { await result.current.submit(); });
    expect(onSession).toHaveBeenCalledOnce();
    expect(mocks.initialize).toHaveBeenCalledWith("report-1", baseContext, expect.any(AbortSignal));
    expect(mocks.uploadManagerPhoto).toHaveBeenCalledWith(options.photos[0], expect.objectContaining({ areaId: values.areaId, reportId: "report-1", photoOrder: 1 }), expect.any(Function), expect.any(AbortSignal));
    expect(mocks.createWeekly).toHaveBeenCalledWith({
      reportId: "report-1", sessionId: "session-1", areaId: values.areaId,
      bodyBlocks: values.bodyBlocks, photos: [{ storedFileId: "stored-photo-1", caption: "photo-1 caption", position: 0 }],
      weekStart: "2026-12-21",
    });
    expect(mocks.createUrgent).not.toHaveBeenCalled();
    expect(options.onComplete).toHaveBeenCalledOnce();
    expect(onUncertain).toHaveBeenCalledWith(true);
    expect(onUncertain).toHaveBeenLastCalledWith(false);
    expect(result.current.state).toBe("submitted");
    expect(result.current.submitted).toEqual({ id: "submitted-1", at: reportResult.submittedAt, label: reportResult.submittedAtLabel });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.siteManagerReports.all });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.fieldBootstrap.all });
    act(() => result.current.navigateAfterSuccess());
    expect(mocks.replace).toHaveBeenCalledWith("/fields/site-manager/reports");
    expect(onComplete).toHaveBeenCalledOnce();

    await act(async () => { await result.current.cancel(true); });
    expect(mocks.cancel).not.toHaveBeenCalled();
  });

  it("uses the urgent report endpoint and skips already uploaded photos", async () => {
    const existing = photo("photo-1", { storedFileId: "existing-file" });
    const { result } = setup({ context: { type: "URGENT", areaId: values.areaId, eventDate: "2026-12-22" }, photos: [existing] });
    await act(async () => { await result.current.submit(); });
    expect(mocks.uploadManagerPhoto).not.toHaveBeenCalled();
    expect(mocks.createUrgent).toHaveBeenCalledWith(expect.objectContaining({
      eventDate: "2026-12-22",
      photos: [{ storedFileId: "existing-file", caption: "photo-1 caption", position: 0 }],
    }));
    expect(mocks.createWeekly).not.toHaveBeenCalled();
  });

  it("does not commit a report when a photo batch fails", async () => {
    mocks.uploadPhotoBatch.mockResolvedValue(null);
    const { result, onUncertain } = setup();
    await act(async () => { await result.current.submit(); });
    expect(result.current.state).toBe("failed");
    expect(result.current.error).toContain("Sebagian foto gagal");
    expect(mocks.createWeekly).not.toHaveBeenCalled();
    expect(onUncertain).toHaveBeenCalledWith(false);
  });

  it("publishes photo upload progress before saving the completed upload", async () => {
    const { result, setPhotos } = setup();
    mocks.uploadManagerPhoto.mockImplementationOnce(async (item: ManagerPhoto, _target: unknown, onChange: (change: Partial<ManagerPhoto>) => void) => {
      onChange({ progress: 64 });
      return { ...item, progress: 100, storedFileId: "stored-photo-1" };
    });

    await act(async () => { await result.current.submit(); });

    expect(setPhotos).toHaveBeenCalledWith(expect.arrayContaining([expect.objectContaining({ id: "photo-1", progress: 64 })]));
    expect(setPhotos).toHaveBeenCalledWith(expect.arrayContaining([expect.objectContaining({ id: "photo-1", progress: 100, storedFileId: "stored-photo-1" })]));
    expect(result.current.state).toBe("submitted");
  });

  it("keeps an upload failure on its photo and reports the failed batch", async () => {
    const { result, setPhotos } = setup();
    mocks.uploadManagerPhoto.mockRejectedValueOnce("offline");

    await act(async () => { await result.current.submit(); });

    expect(setPhotos).toHaveBeenCalledWith(expect.arrayContaining([expect.objectContaining({ id: "photo-1", error: "Unggah gagal." })]));
    expect(result.current.state).toBe("failed");
    expect(result.current.error).toContain("Sebagian foto gagal");
    expect(mocks.createWeekly).not.toHaveBeenCalled();
  });

  it("ignores repeated submit while a request is already running", async () => {
    let resolveInitialize: ((value: { sessionId: string; status: string }) => void) | undefined;
    mocks.initialize.mockReturnValue(new Promise(resolve => { resolveInitialize = resolve; }));
    const { result } = setup({ photos: [] });
    let first: Promise<void> | undefined;
    act(() => {
      first = result.current.submit();
      void result.current.submit();
    });
    expect(mocks.initialize).toHaveBeenCalledOnce();
    resolveInitialize?.({ sessionId: "session-1", status: "OPEN" });
    await act(async () => { await first; });
    expect(mocks.createWeekly).toHaveBeenCalledOnce();
  });

  it("reconciles a pre-submitted session through the report detail endpoint", async () => {
    mocks.initialize.mockResolvedValue({ sessionId: "session-1", status: "SUBMITTED" });
    mocks.status.mockResolvedValue({ status: "SUBMITTED", reportId: "submitted-1", files: [] });
    const { result } = setup({ photos: [] });
    await act(async () => { await result.current.submit(); });
    expect(mocks.status).toHaveBeenCalledWith("report-1", expect.any(AbortSignal));
    expect(mocks.getById).toHaveBeenCalledWith("submitted-1", expect.any(AbortSignal));
    expect(result.current.state).toBe("submitted");
    expect(result.current.submitted?.id).toBe("submitted-1");
    expect(mocks.createWeekly).not.toHaveBeenCalled();
  });

  it("drops reconciliation and completion results after the auth generation changes", async () => {
    const { result, onComplete, onUncertain, client } = setup({ photos: [] });
    const invalidate = vi.spyOn(client, "invalidateQueries");
    mocks.status.mockImplementationOnce(async () => {
      mocks.generation = 2;
      return { status: "FINALIZING", reportId: null, files: [] };
    });
    await act(async () => { await result.current.reconcile(); });
    expect(onUncertain).not.toHaveBeenCalled();
    expect(result.current.state).toBe("idle");

    mocks.generation = 1;
    mocks.initialize.mockResolvedValueOnce({ sessionId: "session-1", status: "SUBMITTED" });
    mocks.status.mockResolvedValueOnce({ status: "SUBMITTED", reportId: "submitted-1", files: [] });
    mocks.getById.mockImplementationOnce(async () => {
      mocks.generation = 2;
      return reportResult;
    });
    await act(async () => { await result.current.submit(); });
    expect(onComplete).not.toHaveBeenCalled();
    expect(invalidate).not.toHaveBeenCalled();
  });

  it("stops finalization when auth changes while closing the overlay", async () => {
    const { result, onComplete, client } = setup({ photos: [] });
    const invalidate = vi.spyOn(client, "invalidateQueries");
    mocks.closeOverlay.mockImplementationOnce(async () => { mocks.generation = 2; });

    await act(async () => { await result.current.submit(); });

    expect(result.current.state).toBe("saving");
    expect(onComplete).not.toHaveBeenCalled();
    expect(mocks.getById).not.toHaveBeenCalled();
    expect(invalidate).not.toHaveBeenCalled();
  });

  it("ignores an upload result that finishes after the auth generation changes", async () => {
    const { result, onComplete, setPhotos } = setup();
    mocks.uploadManagerPhoto.mockImplementationOnce(async (item: ManagerPhoto) => {
      mocks.generation = 2;
      return { ...item, storedFileId: "stale-file" };
    });

    await act(async () => { await result.current.submit(); });

    expect(mocks.createWeekly).not.toHaveBeenCalled();
    expect(onComplete).not.toHaveBeenCalled();
    expect(setPhotos).not.toHaveBeenCalled();
    expect(result.current.state).toBe("uploading");
  });

  it("covers photo upload Error handling and ignores stale progress and failure callbacks", async () => {
    const first = setup();
    mocks.uploadManagerPhoto.mockRejectedValueOnce(new Error("photo validation failed"));
    await act(async () => { await first.result.current.submit(); });
    expect(first.setPhotos).toHaveBeenCalledWith(expect.arrayContaining([expect.objectContaining({ error: "photo validation failed" })]));

    mocks.generation = 1;
    const second = setup();
    mocks.uploadManagerPhoto.mockImplementationOnce(async (item: ManagerPhoto, _target: unknown, onChange: (change: Partial<ManagerPhoto>) => void) => {
      mocks.generation = 2;
      onChange({ progress: 44 });
      return { ...item, storedFileId: "stale-file" };
    });
    await act(async () => { await second.result.current.submit(); });
    expect(second.setPhotos).not.toHaveBeenCalled();

    mocks.generation = 1;
    const third = setup();
    mocks.uploadManagerPhoto.mockImplementationOnce(async () => {
      mocks.generation = 2;
      throw new Error("stale failure");
    });
    await act(async () => { await third.result.current.submit(); });
    expect(third.setPhotos).not.toHaveBeenCalled();
  });

  it("uses the fallback message when session initialization rejects with a non-Error", async () => {
    const { result } = setup({ photos: [] });
    mocks.initialize.mockRejectedValueOnce("offline");

    await act(async () => { await result.current.submit(); });

    expect(result.current.state).toBe("failed");
    expect(result.current.error).toBe("Laporan gagal dikirim.");
  });

  it("stops an aborted upload batch before saving", async () => {
    const authController = new AbortController();
    mocks.authSignal = authController.signal;
    mocks.uploadPhotoBatch.mockImplementationOnce(async () => {
      authController.abort();
      return null;
    });
    const { result, onComplete } = setup();

    await act(async () => { await result.current.submit(); });

    expect(result.current.state).toBe("uploading");
    expect(mocks.createWeekly).not.toHaveBeenCalled();
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("stops before save when auth aborts after the batch resolves", async () => {
    const authController = new AbortController();
    mocks.authSignal = authController.signal;
    mocks.uploadPhotoBatch.mockImplementationOnce(async () => {
      authController.abort();
      return [];
    });
    const { result, onComplete } = setup({ photos: [] });

    await act(async () => { await result.current.submit(); });

    expect(result.current.state).toBe("uploading");
    expect(mocks.createWeekly).not.toHaveBeenCalled();
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("sets the retry guidance for an open session and the unknown guidance for finalizing or offline", async () => {
    const { result, onUncertain } = setup({ photos: [photo("ready", { storedFileId: "stored" })] });
    mocks.status.mockResolvedValueOnce({ status: "OPEN", reportId: null, files: [] });
    await act(async () => { await result.current.reconcile(); });
    expect(result.current.state).toBe("failed");
    expect(result.current.error).toContain("Foto sudah terunggah");
    expect(onUncertain).toHaveBeenLastCalledWith(false);

    mocks.status.mockResolvedValueOnce({ status: "FINALIZING", reportId: null, files: [] });
    await act(async () => { await result.current.reconcile(); });
    expect(result.current.state).toBe("unknown");
    expect(result.current.error).toContain("sedang dipastikan");
    expect(onUncertain).toHaveBeenLastCalledWith(true);

    mocks.status.mockRejectedValueOnce(new Error("offline"));
    await act(async () => { await result.current.reconcile(); });
    expect(result.current.state).toBe("unknown");
    expect(result.current.error).toContain("belum diketahui");
  });

  it("reconciles expired sessions and prevents resubmission from an unknown state", async () => {
    const { result } = setup({ photos: [] });
    mocks.status.mockResolvedValueOnce({ status: "EXPIRED", reportId: null, files: [] });
    await act(async () => { await result.current.reconcile(); });
    expect(result.current.state).toBe("failed");
    expect(result.current.error).toContain("Sesi berakhir");
    mocks.status.mockResolvedValueOnce({ status: "FINALIZING", reportId: null, files: [] });
    await act(async () => { await result.current.reconcile(); });
    await act(async () => { await result.current.submit(); });
    expect(mocks.initialize).not.toHaveBeenCalled();
  });

  it("asks for photo checks when an open session still has unuploaded photos", async () => {
    const { result } = setup({ photos: [photo("pending")] });
    mocks.status.mockResolvedValueOnce({ status: "OPEN", reportId: null, files: [] });
    await act(async () => { await result.current.reconcile(); });
    expect(result.current.state).toBe("failed");
    expect(result.current.error).toContain("Periksa foto");
  });

  it("ignores a reconciliation rejection after authentication changes", async () => {
    const { result, onUncertain } = setup({ photos: [] });
    mocks.status.mockImplementationOnce(async () => {
      mocks.generation = 2;
      throw new Error("offline");
    });
    await act(async () => { await result.current.reconcile(); });
    expect(result.current.state).toBe("idle");
    expect(onUncertain).not.toHaveBeenCalled();
  });

  it("reports a known client validation failure without reconciling the session", async () => {
    mocks.createWeekly.mockRejectedValue(new ApiError("VALIDATION_ERROR", "Isi laporan tidak valid.", 400));
    const { result, onUncertain } = setup({ photos: [] });
    await act(async () => { await result.current.submit(); });
    expect(result.current.state).toBe("failed");
    expect(result.current.error).toBe("Isi laporan tidak valid.");
    expect(mocks.status).not.toHaveBeenCalled();
    expect(onUncertain).toHaveBeenLastCalledWith(false);
  });

  it("reconciles a network failure during final save", async () => {
    mocks.createWeekly.mockRejectedValue(new ApiError("NETWORK_ERROR", "Koneksi terputus.", 0));
    mocks.status.mockResolvedValue({ status: "FINALIZING", reportId: null, files: [] });
    const { result } = setup({ photos: [] });
    await act(async () => { await result.current.submit(); });
    expect(mocks.status).toHaveBeenCalledWith("report-1", expect.any(AbortSignal));
    expect(result.current.state).toBe("unknown");
    expect(result.current.error).toContain("sedang dipastikan");
  });

  it("cancels a started session, tolerates 404, waits for navigation callback, then replaces route", async () => {
    mocks.cancel.mockRejectedValueOnce(new ApiError("NOT_FOUND", "already gone", 404));
    const { result, options, onComplete } = setup({ photos: [] });
    const beforeNavigate = vi.fn().mockResolvedValue(undefined);
    await act(async () => { await result.current.cancel(true, beforeNavigate); });
    expect(mocks.cancel).toHaveBeenCalledWith("report-1");
    expect(mocks.closeOverlay).toHaveBeenCalledOnce();
    expect(beforeNavigate).toHaveBeenCalledOnce();
    expect(onComplete).toHaveBeenCalledOnce();
    expect(mocks.replace).toHaveBeenCalledWith("/fields/site-manager/reports");
    expect(options.onComplete).toHaveBeenCalledOnce();
  });

  it("cancels without a started session and stops after a failing pre-navigation callback", async () => {
    const { result, onComplete } = setup({ photos: [] });
    const beforeNavigate = vi.fn().mockRejectedValue(new Error("overlay close failed"));

    await act(async () => { await result.current.cancel(false, beforeNavigate); });

    expect(mocks.cancel).not.toHaveBeenCalled();
    expect(beforeNavigate).toHaveBeenCalledOnce();
    expect(result.current.state).toBe("failed");
    expect(result.current.error).toBe("overlay close failed");
    expect(onComplete).not.toHaveBeenCalled();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("uses the cancellation fallback and ignores stale cancellation errors", async () => {
    const first = setup({ photos: [] });
    mocks.cancel.mockRejectedValueOnce("offline");
    await act(async () => { await first.result.current.cancel(true); });
    expect(first.result.current.state).toBe("failed");
    expect(first.result.current.error).toBe("Pembatalan belum berhasil. Coba kembali.");

    mocks.generation = 1;
    const second = setup({ photos: [] });
    mocks.cancel.mockImplementationOnce(async () => {
      mocks.generation = 2;
      throw new Error("late cancellation failure");
    });
    await act(async () => { await second.result.current.cancel(true); });
    expect(second.result.current.state).toBe("idle");
    expect(second.result.current.error).toBeNull();
  });

  it("drops cancel navigation when auth changes during overlay close or the navigation callback", async () => {
    const first = setup({ photos: [] });
    const beforeNavigate = vi.fn().mockResolvedValue(undefined);
    mocks.closeOverlay.mockImplementationOnce(async () => { mocks.generation = 2; });
    await act(async () => { await first.result.current.cancel(false, beforeNavigate); });
    expect(beforeNavigate).not.toHaveBeenCalled();
    expect(first.onComplete).not.toHaveBeenCalled();

    mocks.generation = 1;
    const second = setup({ photos: [] });
    const changesAuth = vi.fn().mockImplementation(async () => { mocks.generation = 2; });
    await act(async () => { await second.result.current.cancel(false, changesAuth); });
    expect(changesAuth).toHaveBeenCalledOnce();
    expect(second.onComplete).not.toHaveBeenCalled();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("reconciles instead of cancelling while submission status is unknown", async () => {
    mocks.status
      .mockResolvedValueOnce({ status: "FINALIZING", reportId: null, files: [] })
      .mockResolvedValueOnce({ status: "SUBMITTED", reportId: "submitted-1", files: [] });
    const { result, onComplete } = setup({ photos: [] });

    await act(async () => { await result.current.reconcile(); });
    expect(result.current.state).toBe("unknown");
    await act(async () => { await result.current.cancel(true); });

    expect(mocks.status).toHaveBeenCalledTimes(2);
    expect(mocks.cancel).not.toHaveBeenCalled();
    expect(mocks.getById).toHaveBeenCalledWith("submitted-1", expect.any(AbortSignal));
    expect(result.current.state).toBe("submitted");
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("guards retry and removal operations while submission status is unknown", async () => {
    const { result } = setup({ photos: [photo("local", { uploadSessionId: "session-1" })] });
    mocks.status.mockResolvedValueOnce({ status: "FINALIZING", reportId: null, files: [] });
    await act(async () => { await result.current.reconcile(); });

    await act(async () => { await result.current.retryPhoto(photo("local")); });
    await act(async () => { await result.current.removePhoto(photo("local", { uploadSessionId: "session-1" })); });

    expect(mocks.uploadManagerPhoto).not.toHaveBeenCalled();
    expect(mocks.cancelSession).not.toHaveBeenCalled();
  });

  it("surfaces cancellation and photo operations while respecting submitted guards", async () => {
    const sessionPhoto = photo("a", { uploadSessionId: "upload-session" });
    const { result, setPhotos } = setup({ photos: [sessionPhoto, photo("b", { storedFileId: "stored-b" })] });
    mocks.cancel.mockRejectedValueOnce(new Error("cancel unavailable"));
    await act(async () => { await result.current.cancel(true); });
    expect(result.current.state).toBe("failed");
    expect(result.current.error).toBe("cancel unavailable");

    const retry = { ...sessionPhoto, error: "previous failure" };
    await act(async () => { await result.current.retryPhoto(retry); });
    expect(mocks.uploadManagerPhoto).toHaveBeenCalledOnce();
    expect(setPhotos).toHaveBeenCalled();
    expect(result.current.state).toBe("idle");

    await act(async () => { await result.current.removePhoto(retry); });
    expect(mocks.cancelSession).toHaveBeenCalledWith("upload-session");
    expect(setPhotos).toHaveBeenCalledWith(expect.any(Function));
    const removeUpdate = setPhotos.mock.calls.find(([update]) => typeof update === "function")?.[0];
    expect(typeof removeUpdate).toBe("function");
    const remaining = (removeUpdate as (current: ManagerPhoto[]) => ManagerPhoto[])([sessionPhoto, photo("keep")]);
    expect(remaining.map(item => item.id)).toEqual(["keep"]);

    await act(async () => { await result.current.removePhoto(photo("b", { storedFileId: "stored-b" })); });
    expect(result.current.error).toContain("telah terunggah");
  });

  it("records errors when a retry fails and removes local photos without an upload session", async () => {
    const { result, setPhotos } = setup({ photos: [photo("local")] });
    mocks.uploadManagerPhoto.mockRejectedValueOnce("offline");
    await act(async () => { await result.current.retryPhoto(photo("local")); });
    expect(result.current.state).toBe("failed");
    expect(setPhotos).toHaveBeenCalledWith(expect.arrayContaining([expect.objectContaining({ id: "local", error: "Unggah gagal." })]));

    await act(async () => { await result.current.removePhoto(photo("local")); });
    expect(setPhotos).toHaveBeenCalledWith(expect.any(Function));
    expect(mocks.cancelSession).not.toHaveBeenCalled();
  });

  it("applies retry progress to the matching photo and ignores progress for an absent photo", async () => {
    const targetPhoto = photo("local");
    const { result, setPhotos } = setup({ photos: [targetPhoto] });
    mocks.uploadManagerPhoto.mockImplementationOnce(async (item: ManagerPhoto, _target: unknown, onChange: (change: Partial<ManagerPhoto>) => void) => {
      onChange({ progress: 37 });
      return { ...item, progress: 100, storedFileId: "retry-file" };
    });

    await act(async () => { await result.current.retryPhoto(targetPhoto); });

    expect(setPhotos).toHaveBeenCalledWith(expect.arrayContaining([expect.objectContaining({ id: "local", progress: 37 })]));
    expect(setPhotos).toHaveBeenLastCalledWith([expect.objectContaining({ id: "local", progress: 100, storedFileId: "retry-file" })]);
    expect(result.current.state).toBe("idle");

    setPhotos.mockClear();
    mocks.uploadManagerPhoto.mockImplementationOnce(async (item: ManagerPhoto, _target: unknown, onChange: (change: Partial<ManagerPhoto>) => void) => {
      onChange({ progress: 75 });
      return { ...item, storedFileId: "ignored-file" };
    });
    await act(async () => { await result.current.retryPhoto(photo("not-in-list")); });
    expect(setPhotos).toHaveBeenCalledWith([expect.objectContaining({ id: "local", progress: 0 })]);
    expect(result.current.state).toBe("idle");
  });

  it("handles retry Error outcomes, missing photo ids, and stale results", async () => {
    const target = photo("local");
    const { result, setPhotos } = setup({ photos: [target] });
    mocks.uploadManagerPhoto.mockRejectedValueOnce(new Error("retry rejected"));
    await act(async () => { await result.current.retryPhoto(target); });
    expect(setPhotos).toHaveBeenCalledWith(expect.arrayContaining([expect.objectContaining({ id: "local", error: "retry rejected" })]));

    setPhotos.mockClear();
    mocks.uploadManagerPhoto.mockRejectedValueOnce(new Error("missing target"));
    await act(async () => { await result.current.retryPhoto(photo("not-in-list")); });
    expect(setPhotos).toHaveBeenCalledWith([expect.objectContaining({ id: "local", progress: 0 })]);

    setPhotos.mockClear();
    mocks.uploadManagerPhoto.mockImplementationOnce(async (item: ManagerPhoto) => {
      mocks.generation = 2;
      return { ...item, storedFileId: "stale-retry" };
    });
    await act(async () => { await result.current.retryPhoto(target); });
    expect(setPhotos).not.toHaveBeenCalled();

    mocks.generation = 1;
    mocks.uploadManagerPhoto.mockImplementationOnce(async () => {
      mocks.generation = 2;
      throw "stale retry rejection";
    });
    await act(async () => { await result.current.retryPhoto(target); });
    expect(setPhotos).not.toHaveBeenCalled();
  });

  it("does not navigate after submission when its auth generation is stale", async () => {
    const { result } = setup({ photos: [] });
    await act(async () => { await result.current.submit(); });
    mocks.generation = 2;

    act(() => result.current.navigateAfterSuccess());

    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("surfaces upload-session cleanup errors and clears errors through the public setter", async () => {
    const { result } = setup({ photos: [photo("session", { uploadSessionId: "upload-session" })] });
    mocks.cancelSession.mockRejectedValueOnce("offline");

    await act(async () => { await result.current.removePhoto(photo("session", { uploadSessionId: "upload-session" })); });

    expect(result.current.error).toBe("Foto belum dapat dihapus.");
    act(() => result.current.setError(null));
    expect(result.current.error).toBeNull();
  });

  it("ignores stale upload-session removal completion and rejection", async () => {
    const sessionPhoto = photo("session", { uploadSessionId: "upload-session" });
    const first = setup({ photos: [sessionPhoto] });
    mocks.cancelSession.mockImplementationOnce(async () => { mocks.generation = 2; });
    await act(async () => { await first.result.current.removePhoto(sessionPhoto); });
    expect(first.setPhotos).not.toHaveBeenCalled();

    mocks.generation = 1;
    const second = setup({ photos: [sessionPhoto] });
    mocks.cancelSession.mockImplementationOnce(async () => {
      mocks.generation = 2;
      throw new Error("late cleanup error");
    });
    await act(async () => { await second.result.current.removePhoto(sessionPhoto); });
    expect(second.result.current.error).toBeNull();
  });

  it("does not navigate or save into the old session after authentication changes", async () => {
    let finishInitialize: ((value: { sessionId: string; status: string }) => void) | undefined;
    mocks.initialize.mockReturnValue(new Promise(resolve => { finishInitialize = resolve; }));
    const { result, onComplete } = setup({ photos: [] });
    let pending: Promise<void> | undefined;
    act(() => { pending = result.current.submit(); });
    mocks.generation = 2;
    finishInitialize?.({ sessionId: "session-1", status: "OPEN" });
    await act(async () => { await pending; });
    expect(onComplete).not.toHaveBeenCalled();
    expect(mocks.createWeekly).not.toHaveBeenCalled();
  });
});
