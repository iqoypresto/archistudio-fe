// @vitest-environment jsdom

import { useState } from "react";
import { act, renderHook } from "@testing-library/react";
import type { ManagerPhoto } from "@/workspaces/fields/site-manager/features/reports/schemas/manager-report.schema";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useManagerPhotoPreparation } from "../use-manager-photo-preparation";

const mocks = vi.hoisted(() => ({
  prepareFile: vi.fn(),
  cancelSession: vi.fn(),
  registerCleanup: vi.fn(),
  authCleanup: undefined as (() => void) | undefined,
  unregister: vi.fn(),
  generation: 4,
}));

vi.mock("@/shared/lib/prepare-report-photo", () => ({ prepareReportPhotoFile: mocks.prepareFile }));
vi.mock("@/core/api/upload.api", () => ({ uploadApi: { cancelSession: mocks.cancelSession } }));
vi.mock("@/core/auth/auth.store", () => ({
  registerAuthSessionCleanup: mocks.registerCleanup,
}));
vi.mock("@/core/auth/auth-lifecycle", () => ({ getAuthGeneration: () => mocks.generation }));

const makeFile = (name: string) => new File([new Uint8Array([1, 2, 3])], name, { type: "image/jpeg" });
const makePhoto = (id: string): ManagerPhoto => ({ id, name: `${id}.jpg`, caption: "", progress: 0, uploadSessionId: `session-${id}` });

function renderPreparation(initialPhotos: ManagerPhoto[] = [makePhoto("photo-1")]) {
  return renderHook(() => {
    const [photos, setPhotos] = useState(initialPhotos);
    return { ...useManagerPhotoPreparation(setPhotos), photos };
  });
}

describe("useManagerPhotoPreparation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.generation = 4;
    mocks.authCleanup = undefined;
    mocks.cancelSession.mockResolvedValue(undefined);
    mocks.unregister.mockReturnValue(undefined);
    mocks.registerCleanup.mockImplementation((cleanup: () => void) => {
      mocks.authCleanup = cleanup;
      return mocks.unregister;
    });
  });

  it("prepares a photo and clears a prior upload session on success", async () => {
    const original = makeFile("original.jpg");
    const optimized = makeFile("optimized.jpg");
    mocks.prepareFile.mockResolvedValue({ file: optimized, takenAt: null });
    const { result } = renderPreparation();

    await act(async () => { await result.current.prepare("photo-1", original, "old-session"); });
    expect(mocks.cancelSession).toHaveBeenCalledWith("old-session");
    expect(mocks.prepareFile).toHaveBeenCalledWith(original, "image/jpeg", expect.any(AbortSignal));
    expect(result.current.photos[0]).toMatchObject({ file: optimized, originalFile: original, preparing: false, preparationFailed: false, uploadSessionId: undefined, error: undefined });
  });

  it("waits for cancellation of the prior server session before preparing a replacement", async () => {
    let finishCancel!: () => void;
    mocks.cancelSession.mockReturnValue(new Promise<void>((resolve) => { finishCancel = resolve; }));
    mocks.prepareFile.mockResolvedValue({ file: makeFile("new.jpg"), takenAt: null });
    const { result } = renderPreparation();
    let task!: Promise<void>;

    act(() => { task = result.current.prepare("photo-1", makeFile("replacement.jpg"), "old-session"); });
    expect(mocks.cancelSession).toHaveBeenCalledWith("old-session");
    expect(mocks.prepareFile).not.toHaveBeenCalled();
    await act(async () => { finishCancel(); await task; });
    expect(mocks.prepareFile).toHaveBeenCalledOnce();
  });

  it("marks a preparation failure and exposes a retryable photo state", async () => {
    mocks.prepareFile.mockRejectedValue(new Error("compress failed"));
    const { result } = renderPreparation();

    await act(async () => { await result.current.prepare("photo-1", makeFile("broken.jpg")); });
    expect(result.current.photos[0]).toMatchObject({ preparing: false, preparationFailed: true, error: "Gagal menyiapkan foto." });
  });

  it("aborts the matching preparation without applying its late result", async () => {
    let finishPreparation!: (prepared: { file: File; takenAt: null }) => void;
    mocks.prepareFile.mockReturnValue(new Promise((resolve) => { finishPreparation = resolve; }));
    const { result } = renderPreparation();
    let task!: Promise<void>;

    act(() => { task = result.current.prepare("photo-1", makeFile("cancel.jpg")); });
    const signal = mocks.prepareFile.mock.calls[0]?.[2] as AbortSignal;
    act(() => result.current.cancel("photo-1"));
    expect(signal.aborted).toBe(true);
    await act(async () => { finishPreparation({ file: makeFile("late.jpg"), takenAt: null }); await task; });
    expect(result.current.photos[0]?.preparing).toBe(true);
    expect(result.current.photos[0]?.file).toBeUndefined();
  });

  it("replaces an in-flight preparation for the same photo id", async () => {
    const complete: Array<(prepared: { file: File; takenAt: null }) => void> = [];
    mocks.prepareFile.mockImplementation(() => new Promise((resolve) => complete.push(resolve)));
    const { result } = renderPreparation();
    let firstTask!: Promise<void>;
    let secondTask!: Promise<void>;
    const firstFile = makeFile("first.jpg");
    const secondFile = makeFile("second.jpg");

    act(() => { firstTask = result.current.prepare("photo-1", firstFile); });
    const firstSignal = mocks.prepareFile.mock.calls[0]?.[2] as AbortSignal;
    act(() => { secondTask = result.current.prepare("photo-1", secondFile); });
    const secondSignal = mocks.prepareFile.mock.calls[1]?.[2] as AbortSignal;
    expect(firstSignal.aborted).toBe(true);
    expect(secondSignal.aborted).toBe(false);

    await act(async () => { complete[0]?.({ file: makeFile("stale.jpg"), takenAt: null }); await firstTask; });
    expect(result.current.photos[0]?.file).toBeUndefined();
    await act(async () => { complete[1]?.({ file: makeFile("prepared-second.jpg"), takenAt: null }); await secondTask; });
    expect(result.current.photos[0]).toMatchObject({ originalFile: secondFile, file: expect.objectContaining({ name: "prepared-second.jpg" }), preparing: false });
  });

  it("aborts active work on auth cleanup and unregisters cleanup on unmount", async () => {
    let finishPreparation!: (prepared: { file: File; takenAt: null }) => void;
    mocks.prepareFile.mockReturnValue(new Promise((resolve) => { finishPreparation = resolve; }));
    const { result, unmount } = renderPreparation();
    let task!: Promise<void>;

    act(() => { task = result.current.prepare("photo-1", makeFile("logout.jpg")); });
    const signal = mocks.prepareFile.mock.calls[0]?.[2] as AbortSignal;
    expect(mocks.registerCleanup).toHaveBeenCalledOnce();
    act(() => mocks.authCleanup?.());
    expect(signal.aborted).toBe(true);
    await act(async () => { finishPreparation({ file: makeFile("after-logout.jpg"), takenAt: null }); await task; });
    expect(result.current.photos[0]?.file).toBeUndefined();

    unmount();
    expect(mocks.unregister).toHaveBeenCalledOnce();
  });

  it("ignores results from an earlier auth generation", async () => {
    let finishPreparation!: (prepared: { file: File; takenAt: null }) => void;
    mocks.prepareFile.mockReturnValue(new Promise((resolve) => { finishPreparation = resolve; }));
    const { result } = renderPreparation();
    let task!: Promise<void>;

    act(() => { task = result.current.prepare("photo-1", makeFile("session-change.jpg")); });
    mocks.generation += 1;
    await act(async () => { finishPreparation({ file: makeFile("stale-session.jpg"), takenAt: null }); await task; });
    expect(result.current.photos[0]?.preparing).toBe(true);
    expect(result.current.photos[0]?.file).toBeUndefined();
  });
});
