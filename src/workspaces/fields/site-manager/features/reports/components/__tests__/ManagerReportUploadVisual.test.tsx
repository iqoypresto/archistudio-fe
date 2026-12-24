// @vitest-environment jsdom

import { render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ManagerReportUploadVisual } from "../ManagerReportUploadVisual";

const state = vi.hoisted(() => ({
  reduced: true,
  handlers: {} as Record<string, () => void>,
  loadAnimation: vi.fn(),
  addEventListener: vi.fn((name: string, callback: () => void) => { state.handlers[name] = callback; }),
  destroy: vi.fn(),
}));
vi.mock("motion/react", () => ({ useReducedMotion: () => state.reduced }));
vi.mock("lottie-web", () => ({ default: { loadAnimation: state.loadAnimation } }));

describe("ManagerReportUploadVisual", () => {
  beforeEach(() => {
    state.reduced = true;
    state.handlers = {};
    state.loadAnimation.mockReset();
    state.addEventListener.mockClear();
    state.destroy.mockReset();
    state.loadAnimation.mockReturnValue({ addEventListener: state.addEventListener, destroy: state.destroy });
  });

  it("uses a static building when reduced motion is enabled", () => {
    const { container } = render(<ManagerReportUploadVisual />);
    expect(container.querySelector("svg.lucide-building-2")).toBeInTheDocument();
    expect(state.loadAnimation).not.toHaveBeenCalled();
  });

  it("loads the animation and falls back when it reports an error", async () => {
    state.reduced = false;
    const { container } = render(<ManagerReportUploadVisual />);
    await waitFor(() => expect(state.loadAnimation).toHaveBeenCalledOnce());
    expect(state.loadAnimation).toHaveBeenCalledWith(expect.objectContaining({ path: "/animations/sm-report-upload.json", loop: true, autoplay: true }));
    expect(state.addEventListener).toHaveBeenCalledWith("data_failed", expect.any(Function));
    expect(state.addEventListener).toHaveBeenCalledWith("error", expect.any(Function));
    expect(container.querySelector("svg.lucide-building-2")).not.toBeInTheDocument();
    state.handlers.error?.();
    await waitFor(() => expect(container.querySelector("svg.lucide-building-2")).toBeInTheDocument());
  });

  it("destroys a loaded player during cleanup", async () => {
    state.reduced = false;
    const { unmount } = render(<ManagerReportUploadVisual />);
    await waitFor(() => expect(state.loadAnimation).toHaveBeenCalledOnce());
    unmount();
    expect(state.destroy).toHaveBeenCalledOnce();
  });

  it("shows the fallback when lottie initialization throws", async () => {
    state.reduced = false;
    state.loadAnimation.mockImplementation(() => { throw new Error("animation unavailable"); });
    const { container } = render(<ManagerReportUploadVisual />);
    await waitFor(() => expect(container.querySelector("svg.lucide-building-2")).toBeInTheDocument());
  });
});
