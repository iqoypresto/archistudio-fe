// @vitest-environment jsdom
import { act, render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReportUploadVisual } from "../ReportUploadVisual";
import { ExpenseWritingIndicator } from "@/workspaces/fields/supervisor/features/finance/components/ExpenseWritingIndicator";
const state = vi.hoisted(() => ({ reduced: false as boolean | null, load: vi.fn(), destroy: vi.fn(), listeners: {} as Record<string, () => void> }));
vi.mock("motion/react", () => ({ useReducedMotion: () => state.reduced }));
vi.mock("lottie-web", () => ({ default: { loadAnimation: state.load } }));
describe("Supervisor upload animation lifecycle", () => {
  beforeEach(() => {
    state.reduced = false; state.listeners = {};
    state.load.mockImplementation(() => ({ destroy: state.destroy, addEventListener: (event: string, callback: () => void) => { state.listeners[event] = callback; } }));
  });
  it.each(["report", "expense"])("shows static fallback, loads %s animation and cleans up", async kind => {
    const view = render(kind === "report" ? <ReportUploadVisual /> : <ExpenseWritingIndicator />);
    expect(view.container.querySelector("svg")).not.toBeNull();
    await waitFor(() => expect(state.listeners.DOMLoaded).toBeDefined());
    act(() => state.listeners.DOMLoaded());
    expect(view.container.querySelector("svg")).toBeNull();
    act(() => state.listeners.data_failed()); expect(view.container.querySelector("svg")).not.toBeNull();
    view.unmount(); expect(state.destroy).toHaveBeenCalledOnce();
    act(() => { state.listeners.DOMLoaded(); state.listeners.error(); });
  });
  it.each([true, null])("does not load report animations for reduced preference %s", reduced => {
    state.reduced = reduced; const view = render(<ReportUploadVisual />);
    expect(state.load).not.toHaveBeenCalled(); expect(view.container.querySelector("svg")).not.toBeNull();
  });
  it("uses the fallback when the loader throws", async () => {
    state.load.mockImplementationOnce(() => { throw new Error("Unavailable"); });
    const view = render(<ExpenseWritingIndicator />);
    await waitFor(() => expect(state.load).toHaveBeenCalledOnce());
    await act(async () => { await Promise.resolve(); });
    expect(view.container.querySelector("svg")).not.toBeNull();
  });
});
