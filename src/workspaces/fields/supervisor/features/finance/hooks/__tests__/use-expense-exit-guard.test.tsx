// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useExpenseExitGuard } from "../use-expense-exit-guard";

const mocks = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: mocks.replace }) }));

function pop() {
  const event = new PopStateEvent("popstate", { state: null });
  act(() => window.dispatchEvent(event));
  return event;
}
function clickLink(href = "/fields/supervisor/finance", init: MouseEventInit = {}) {
  const link = document.createElement("a");
  link.href = href;
  document.body.append(link);
  let targetReached = false;
  link.addEventListener("click", event => { targetReached = true; event.preventDefault(); });
  const event = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init });
  act(() => link.dispatchEvent(event));
  const preventedByGuard = event.defaultPrevented && !targetReached;
  link.remove();
  return { preventedByGuard };
}

beforeEach(() => {
  vi.clearAllMocks();
  window.history.replaceState(null, "", "/fields/supervisor/finance/new");
});
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe("useExpenseExitGuard", () => {
  it("arms a history sentinel and opens the exit confirmation after a dirty back", () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const { result, unmount } = renderHook(() => useExpenseExitGuard(true, false));
    expect(window.history.state?.expenseGuard).toBe(true);
    pop();
    expect(result.current.exitTarget).toBe("/fields/supervisor/finance");
    expect(back).not.toHaveBeenCalled();

    act(() => result.current.cancelExit());
    expect(result.current.exitTarget).toBeNull();
    unmount();
  });

  it("closes the top visible dialog on Back before handling dirty form exit", () => {
    const dialog = document.createElement("div");
    dialog.setAttribute("data-slot", "dialog-content");
    const close = document.createElement("button");
    close.setAttribute("data-slot", "dialog-close");
    dialog.append(close);
    Object.defineProperty(dialog, "getClientRects", { value: () => [{ width: 1 }] });
    document.body.append(dialog);
    const click = vi.spyOn(close, "click");
    const { result, unmount } = renderHook(() => useExpenseExitGuard(true, false));
    pop();
    expect(click).toHaveBeenCalledOnce();
    expect(result.current.exitTarget).toBeNull();
    unmount();
  });

  it("dispatches Escape when the top overlay has no close control", () => {
    const overlay = document.createElement("div");
    overlay.setAttribute("role", "alertdialog");
    Object.defineProperty(overlay, "getClientRects", { value: () => [{ width: 1 }] });
    document.body.append(overlay);
    const escape = vi.fn();
    document.addEventListener("keydown", escape);
    const { result, unmount } = renderHook(() => useExpenseExitGuard(true, false));
    pop();
    expect(escape).toHaveBeenCalledWith(expect.objectContaining({ key: "Escape" }));
    expect(result.current.exitTarget).toBeNull();
    document.removeEventListener("keydown", escape);
    unmount();
  });

  it("intercepts dirty internal links and confirms or cancels the chosen destination", () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const { result, unmount } = renderHook(() => useExpenseExitGuard(true, false));
    const { preventedByGuard } = clickLink("/fields/supervisor/finance/history?week=2026-12-21#summary");
    expect(preventedByGuard).toBe(true);
    expect(result.current.exitTarget).toBe("/fields/supervisor/finance/history?week=2026-12-21#summary");

    act(() => result.current.cancelExit());
    expect(result.current.exitTarget).toBeNull();
    clickLink("/fields/supervisor/finance/history");
    act(() => result.current.confirmExit());
    expect(back).toHaveBeenCalledOnce();
    expect(result.current.exitTarget).toBeNull();
    pop();
    expect(mocks.replace).toHaveBeenCalledWith("/fields/supervisor/finance/history");
    unmount();
  });

  it("lets clean links pass, ignores modified links, and suppresses prompts while busy", () => {
    const cleanBack = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const clean = renderHook(() => useExpenseExitGuard(false, false));
    expect(clickLink().preventedByGuard).toBe(false);
    expect(clickLink("/fields/supervisor/finance", { ctrlKey: true }).preventedByGuard).toBe(false);
    clean.unmount();

    const busy = renderHook(() => useExpenseExitGuard(true, true));
    pop();
    expect(busy.result.current.exitTarget).toBeNull();
    expect(clickLink().preventedByGuard).toBe(true);
    expect(busy.result.current.exitTarget).toBeNull();
    const warning = new Event("beforeunload", { cancelable: true }) as BeforeUnloadEvent;
    window.dispatchEvent(warning);
    expect(warning.defaultPrevented).toBe(true);
    expect(cleanBack).not.toHaveBeenCalled();
    busy.unmount();
  });

  it("leaves clean forms immediately and stops the unload warning after exit starts", () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const { result, unmount } = renderHook(() => useExpenseExitGuard(false, false));
    act(() => result.current.leave("/fields/supervisor/finance"));
    expect(back).toHaveBeenCalledOnce();
    pop();
    expect(mocks.replace).toHaveBeenCalledWith("/fields/supervisor/finance");
    const warning = new Event("beforeunload", { cancelable: true }) as BeforeUnloadEvent;
    window.dispatchEvent(warning);
    expect(warning.defaultPrevented).toBe(false);
    unmount();
  });

  it("removes popstate, click, and unload listeners on unmount", () => {
    const { unmount } = renderHook(() => useExpenseExitGuard(true, false));
    const downstream = vi.fn();
    window.addEventListener("popstate", downstream);
    unmount();
    pop();
    expect(downstream).toHaveBeenCalledOnce();
    expect(mocks.replace).not.toHaveBeenCalled();
    window.removeEventListener("popstate", downstream);
  });
});
