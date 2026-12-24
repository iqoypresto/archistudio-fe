// @vitest-environment jsdom
import { useEffect, type ReactNode } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FieldsEntrySplash } from "../FieldsEntrySplash";
const state = vi.hoisted(() => ({ reduced: false, settled: false, phase: "loading", complete: () => {} }));
vi.mock("@/core/auth/use-fields-entry-readiness", () => ({ useFieldsEntryReadiness: () => state.settled }));
vi.mock("../use-construction-player", () => ({ useConstructionPlayer: (_reduced: boolean, done: () => void) => { state.complete = done; return { container: { current: null }, phase: state.phase }; } }));
vi.mock("@/shared/components/auth/AuthBrand", () => ({ AuthBrand: () => <div>ArchiStudio</div> }));
vi.mock("motion/react", () => ({
  useReducedMotion: () => state.reduced,
  AnimatePresence: ({ children, onExitComplete }: { children: ReactNode; onExitComplete: () => void }) => {
    useEffect(() => { if (!children) onExitComplete(); }, [children, onExitComplete]);
    return children;
  },
  motion: { div: ({ children, ...props }: { children: ReactNode; role: string; "aria-label": string }) => <div role={props.role} aria-label={props["aria-label"]}>{children}</div> },
}));
describe("Fields entry splash lifecycle", () => {
  beforeEach(() => { vi.useFakeTimers(); state.reduced = false; state.settled = false; state.phase = "loading"; });
  afterEach(() => { vi.useRealTimers(); });
  it("waits for animation hold and readiness, then restores body overflow", () => {
    document.body.style.overflow = "scroll";
    const finish = vi.fn();
    const view = render(<FieldsEntrySplash role="SUPERVISOR" onFinish={finish} />);
    expect(screen.getByRole("status")).toHaveAccessibleName("Menyiapkan Beranda Supervisor");
    expect(document.body.style.overflow).toBe("hidden");
    act(() => state.complete());
    act(() => vi.advanceTimersByTime(600));
    expect(finish).not.toHaveBeenCalled();
    state.settled = true;
    view.rerender(<FieldsEntrySplash role="SUPERVISOR" onFinish={finish} />);
    act(() => vi.advanceTimersByTime(0));
    expect(finish).toHaveBeenCalledOnce();
    view.unmount();
    expect(document.body.style.overflow).toBe("scroll");
    document.body.style.overflow = "";
  });
  it("exits immediately when reduced motion and data are ready", () => {
    state.reduced = true; state.settled = true;
    const finish = vi.fn();
    render(<FieldsEntrySplash role="SITE_MANAGER" onFinish={finish} />);
    act(() => state.complete());
    act(() => vi.advanceTimersByTime(0));
    expect(finish).toHaveBeenCalledOnce();
  });
  it("has a deadline and honours browser back navigation", () => {
    state.phase = "failed";
    const finish = vi.fn();
    render(<FieldsEntrySplash role="SUPERVISOR" onFinish={finish} />);
    fireEvent.popState(window);
    expect(finish).toHaveBeenCalledOnce();
    act(() => vi.advanceTimersByTime(8000));
    expect(finish).toHaveBeenCalledTimes(2);
  });
});
