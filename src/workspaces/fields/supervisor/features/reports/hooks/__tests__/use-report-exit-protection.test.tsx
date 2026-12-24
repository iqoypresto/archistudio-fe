// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { reportApi } from "@/workspaces/fields/supervisor/features/reports/api/supervisor-report.api";
import { useReportExitProtection } from "../use-report-exit-protection";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  release: vi.fn(),
  dispose: vi.fn(),
  onBack: null as null | (() => void),
  cancelOnPageHide: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: mocks.replace }) }));
vi.mock("@/workspaces/fields/supervisor/features/reports/lib/report-history-guard", () => ({
  createReportHistoryGuard: (_host: unknown, _token: string, onBack: () => void) => {
    mocks.onBack = onBack;
    return { release: mocks.release, dispose: mocks.dispose };
  },
}));
vi.mock("@/workspaces/fields/supervisor/features/reports/api/supervisor-report.api", () => ({ reportApi: { cancelUploadSessionOnPageHide: mocks.cancelOnPageHide } }));

function makeOptions(overrides: Partial<Parameters<typeof useReportExitProtection>[0]> = {}) {
  return {
    shouldWarnBeforeUnload: false,
    submissionStatus: null,
    showSuccess: false,
    confirmFinal: false,
    setConfirmFinal: vi.fn(),
    showUploadExit: false,
    setShowUploadExit: vi.fn(),
    uploadController: { current: null },
    activeReportSessionId: { current: null },
    ...overrides,
  };
}

function clickLink(attributes: Record<string, string> = {}, init: MouseEventInit = {}) {
  const link = document.createElement("a");
  link.href = attributes.href ?? "/fields/supervisor/reports/history?from=form#today";
  for (const [name, value] of Object.entries(attributes)) if (name !== "href") link.setAttribute(name, value);
  document.body.append(link);
  const event = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init });
  let targetReached = false;
  link.addEventListener("click", clickEvent => {
    targetReached = true;
    clickEvent.preventDefault();
  });
  link.dispatchEvent(event);
  const preventedByHook = event.defaultPrevented && !targetReached;
  link.remove();
  return { event, preventedByHook };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.onBack = null;
  mocks.release.mockResolvedValue(undefined);
  window.history.replaceState(null, "", "/fields/supervisor/reports/new");
});

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe("useReportExitProtection", () => {
  it("releases the history guard before explicit navigation", async () => {
    const options = makeOptions();
    const { result, unmount } = renderHook(() => useReportExitProtection(options));
    await act(async () => { await result.current.leave("/fields/supervisor/reports/history"); });
    expect(mocks.release).toHaveBeenCalledOnce();
    expect(mocks.replace).toHaveBeenCalledWith("/fields/supervisor/reports/history");
    unmount();
    expect(mocks.dispose).toHaveBeenCalledOnce();
  });

  it("dismisses the upload exit dialog before the final confirmation", () => {
    const setShowUploadExit = vi.fn();
    const setConfirmFinal = vi.fn();
    const { rerender, unmount } = renderHook((options) => useReportExitProtection(options), {
      initialProps: makeOptions({ showUploadExit: true, setShowUploadExit, confirmFinal: true, setConfirmFinal }),
    });
    mocks.onBack?.();
    expect(setShowUploadExit).toHaveBeenCalledWith(false);
    expect(setConfirmFinal).not.toHaveBeenCalled();

    rerender(makeOptions({ showUploadExit: false, setShowUploadExit, confirmFinal: true, setConfirmFinal }));
    mocks.onBack?.();
    expect(setConfirmFinal).toHaveBeenCalledWith(false);
    expect(mocks.release).not.toHaveBeenCalled();
    unmount();
  });

  it("closes the top visible dialog or dispatches Escape when it has no close button", () => {
    const first = document.createElement("div");
    first.setAttribute("data-slot", "dialog-content");
    first.append(document.createElement("button"));
    first.querySelector("button")?.setAttribute("data-slot", "dialog-close");
    Object.defineProperty(first, "getClientRects", { value: () => [{ width: 1 }] });
    const second = document.createElement("div");
    second.setAttribute("data-slot", "sheet-content");
    Object.defineProperty(second, "getClientRects", { value: () => [{ width: 1 }] });
    document.body.append(first, second);
    const firstClose = first.querySelector("button") as HTMLButtonElement;
    const clicked = vi.spyOn(firstClose, "click");
    const escaped = vi.fn();
    document.addEventListener("keydown", escaped);
    const { unmount } = renderHook(() => useReportExitProtection(makeOptions()));

    mocks.onBack?.();
    expect(clicked).not.toHaveBeenCalled();
    expect(escaped).toHaveBeenCalledWith(expect.objectContaining({ key: "Escape" }));
    second.setAttribute("data-closed", "");
    mocks.onBack?.();
    expect(clicked).toHaveBeenCalledOnce();
    expect(mocks.release).not.toHaveBeenCalled();
    document.removeEventListener("keydown", escaped);
    unmount();
  });

  it("routes away after success and asks before leaving during upload or save", async () => {
    const setShowUploadExit = vi.fn();
    const success = makeOptions({ showSuccess: true, setShowUploadExit });
    const mounted = renderHook((options) => useReportExitProtection(options), { initialProps: success });
    await act(async () => { mocks.onBack?.(); await Promise.resolve(); });
    expect(mocks.replace).toHaveBeenCalledWith("/fields/supervisor/reports");
    mounted.rerender(makeOptions({ showSuccess: false, submissionStatus: "saving", setShowUploadExit }));
    mocks.onBack?.();
    expect(setShowUploadExit).toHaveBeenCalledWith(true);
    expect(mocks.release).toHaveBeenCalledOnce();
    mounted.unmount();
  });

  it("returns history normally after a guarded back and intercepts same-origin plain links", async () => {
    const historyBack = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const { unmount } = renderHook(() => useReportExitProtection(makeOptions()));
    mocks.onBack?.();
    await Promise.resolve();
    expect(mocks.release).toHaveBeenCalledOnce();
    expect(historyBack).toHaveBeenCalledOnce();

    const { preventedByHook } = clickLink();
    expect(preventedByHook).toBe(true);
    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/fields/supervisor/reports/history?from=form#today"));

    const modified = clickLink({}, { ctrlKey: true });
    const external = clickLink({ href: "https://outside.example/path" });
    const newTab = clickLink({ target: "_blank" });
    const download = clickLink({ download: "report.pdf" });
    expect([modified, external, newTab, download].some(item => item.preventedByHook)).toBe(false);
    unmount();
  });

  it("warns before unload only while the form is active and removes event listeners on cleanup", () => {
    const options = makeOptions({ shouldWarnBeforeUnload: true });
    const { unmount } = renderHook(() => useReportExitProtection(options));
    const warning = new Event("beforeunload", { cancelable: true }) as BeforeUnloadEvent;
    window.dispatchEvent(warning);
    expect(warning.defaultPrevented).toBe(true);
    unmount();
    mocks.dispose.mockClear();
    const afterCleanup = new Event("beforeunload", { cancelable: true }) as BeforeUnloadEvent;
    window.dispatchEvent(afterCleanup);
    expect(afterCleanup.defaultPrevented).toBe(false);
  });

  it("aborts active upload on pagehide and cancels a known upload session", () => {
    const controller = new AbortController();
    const options = makeOptions({
      submissionStatus: "uploading",
      uploadController: { current: controller },
      activeReportSessionId: { current: "session-1" },
    });
    const { unmount } = renderHook(() => useReportExitProtection(options));
    window.dispatchEvent(new Event("pagehide"));
    expect(controller.signal.aborted).toBe(true);
    expect(reportApi.cancelUploadSessionOnPageHide).toHaveBeenCalledWith("session-1");
    unmount();
  });
});
