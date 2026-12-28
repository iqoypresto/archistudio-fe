// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useProjectStorageStatus } from "../project-storage.hooks";
import type { ProjectStorageStatus } from "../../types/project-storage.types";

const mocks = vi.hoisted(() => ({
  getStorageStatus: vi.fn(),
  ensureStorage: vi.fn(),
  user: { id: "owner-1", role: "OWNER" } as { id: string; role: string } | null,
}));

vi.mock("../../api/project.api", () => ({
  projectApi: {
    getStorageStatus: mocks.getStorageStatus,
    ensureStorage: mocks.ensureStorage,
  },
}));
vi.mock("@/core/auth/auth.store", () => ({
  useAuthStore: (selector: (state: { user: typeof mocks.user }) => unknown) => selector({ user: mocks.user }),
}));

const base: ProjectStorageStatus = {
  state: "PREPARING", readyCount: 0, totalCount: 7, startedAt: "2026-12-28T06:00:00Z",
  retrying: false, projectName: "Kedai Ahmed", takingLonger: false, jobStatus: "PENDING", attemptCount: 0,
};

function wrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe("useProjectStorageStatus step-driven provisioning", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.user = { id: "owner-1", role: "OWNER" };
  });
  afterEach(() => { vi.useRealTimers(); });

  it("advances PENDING steps sequentially until READY", async () => {
    mocks.getStorageStatus.mockResolvedValueOnce(base);
    mocks.ensureStorage
      .mockResolvedValueOnce({ ...base, readyCount: 2, progressed: true })
      .mockResolvedValueOnce({ ...base, state: "READY", jobStatus: "DONE", readyCount: 7, progressed: true });

    const { result } = renderHook(() => useProjectStorageStatus("project-1"), { wrapper: wrapper() });
    await waitFor(() => expect(result.current.data?.state).toBe("READY"));
    expect(mocks.ensureStorage).toHaveBeenCalledTimes(2);
    expect(mocks.ensureStorage).toHaveBeenNthCalledWith(1, "project-1", expect.any(AbortSignal));
    expect(mocks.ensureStorage).toHaveBeenNthCalledWith(2, "project-1", expect.any(AbortSignal));
  });

  it("does not trigger ensure POST when RUNNING or ATTENTION", async () => {
    mocks.getStorageStatus.mockResolvedValueOnce({ ...base, jobStatus: "RUNNING" });
    const first = renderHook(() => useProjectStorageStatus("project-1"), { wrapper: wrapper() });
    await waitFor(() => expect(first.result.current.data?.jobStatus).toBe("RUNNING"));
    expect(mocks.ensureStorage).not.toHaveBeenCalled();

    mocks.getStorageStatus.mockResolvedValueOnce({ ...base, state: "ATTENTION", jobStatus: "BLOCKED", problem: "FOLDER_UNAVAILABLE" });
    const second = renderHook(() => useProjectStorageStatus("project-2"), { wrapper: wrapper() });
    await waitFor(() => expect(second.result.current.data?.state).toBe("ATTENTION"));
    expect(mocks.ensureStorage).not.toHaveBeenCalled();
  });

  it("pauses when ensure reports no progress instead of looping tightly", async () => {
    mocks.getStorageStatus.mockResolvedValueOnce(base);
    mocks.ensureStorage.mockResolvedValue({ ...base, progressed: false });

    const { result } = renderHook(() => useProjectStorageStatus("project-1"), { wrapper: wrapper() });
    await waitFor(() => expect(result.current.data?.progressed).toBe(false));
    expect(mocks.ensureStorage).toHaveBeenCalledTimes(1);
  });

  it("retries a failed ensure after an unchanged PENDING status is fetched again", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    mocks.getStorageStatus.mockImplementation(async () => ({ ...base }));
    mocks.ensureStorage.mockRejectedValueOnce(new Error("network interrupted"))
      .mockResolvedValueOnce({ ...base, state: "READY", jobStatus: "DONE", readyCount: 7 });
    const { result } = renderHook(() => useProjectStorageStatus("project-1"), { wrapper: wrapper() });
    await waitFor(() => expect(mocks.ensureStorage).toHaveBeenCalledTimes(1));
    await act(async () => { await Promise.resolve(); });
    vi.setSystemTime(Date.now() + 3_000);
    await act(async () => { await result.current.refetch(); });
    await waitFor(() => expect(result.current.data?.state).toBe("READY"));
    expect(mocks.getStorageStatus).toHaveBeenCalledTimes(2);
    expect(mocks.ensureStorage).toHaveBeenCalledTimes(2);
  });

  it("reclaims a RUNNING step only after its lease expires", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const leaseExpiresAt = Date.now() + 30_000;
    mocks.getStorageStatus.mockImplementation(async () => ({
      ...base, jobStatus: "RUNNING", leaseReclaimable: Date.now() >= leaseExpiresAt,
    }));
    mocks.ensureStorage.mockResolvedValue({ ...base, state: "READY", jobStatus: "DONE", readyCount: 7 });
    const { result } = renderHook(() => useProjectStorageStatus("project-1"), { wrapper: wrapper() });
    await waitFor(() => expect(result.current.data?.jobStatus).toBe("RUNNING"));
    expect(mocks.ensureStorage).not.toHaveBeenCalled();
    vi.setSystemTime(Date.now() + 31_000);
    await act(async () => { await result.current.refetch(); });
    await waitFor(() => expect(result.current.data?.state).toBe("READY"));
    expect(mocks.ensureStorage).toHaveBeenCalledTimes(1);
  });

  it("keeps an active ensure request alive while status polling continues", async () => {
    mocks.getStorageStatus.mockImplementation(async () => ({ ...base }));
    let finishEnsure!: (status: ProjectStorageStatus) => void;
    mocks.ensureStorage.mockImplementation(() => new Promise<ProjectStorageStatus>(resolve => { finishEnsure = resolve; }));
    const { result } = renderHook(() => useProjectStorageStatus("project-1"), { wrapper: wrapper() });
    await waitFor(() => expect(mocks.ensureStorage).toHaveBeenCalledTimes(1));
    const signal = mocks.ensureStorage.mock.calls[0]?.[1] as AbortSignal;
    await act(async () => { await result.current.refetch(); });
    expect(signal.aborted).toBe(false);
    expect(mocks.ensureStorage).toHaveBeenCalledTimes(1);
    await act(async () => { finishEnsure({ ...base, state: "READY", jobStatus: "DONE", readyCount: 7 }); });
    await waitFor(() => expect(result.current.data?.state).toBe("READY"));
  });
});
