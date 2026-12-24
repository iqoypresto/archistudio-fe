// @vitest-environment jsdom

import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { ReportSuccessOverlay } from "../ReportSuccessOverlay";

const mocks = vi.hoisted(() => ({ reduceMotion: false }));

vi.mock("motion/react", () => ({
  AnimatePresence: ({ children }: { children: ReactNode }) => children,
  MotionConfig: ({ children }: { children: ReactNode }) => children,
  motion: { div: "div", span: "span", h1: "h1", p: "p", path: "path", button: "button" },
  useReducedMotion: () => mocks.reduceMotion,
}));

describe("ReportSuccessOverlay", () => {
  beforeEach(() => { mocks.reduceMotion = false; });
  afterEach(() => vi.useRealTimers());

  it("renders only when visible and shows the submitted time in the requested timezone", () => {
    const view = render(<ReportSuccessOverlay isVisible={false} submittedAt="2026-12-23T08:00:00.000Z" timeZone="Asia/Jakarta" onClose={vi.fn()} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    view.rerender(<ReportSuccessOverlay isVisible submittedAt="2026-12-23T08:00:00.000Z" timeZone="Asia/Jakarta" onClose={vi.fn()} />);
    const formattedTime = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" }).format(new Date("2026-12-23T08:00:00.000Z"));
    expect(screen.getByRole("dialog", { name: "Laporan Terkirim" })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(formattedTime.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))).toBeInTheDocument();
  });

  it("shows the server-time fallback when no submission timestamp is available", () => {
    render(<ReportSuccessOverlay isVisible submittedAt={null} timeZone="Asia/Jakarta" onClose={vi.fn()} />);
    expect(screen.getByText(/Waktu pengiriman tercatat di server\./)).toBeInTheDocument();
  });

  it("omits the decorative ring when reduced motion is enabled", () => {
    const view = render(<ReportSuccessOverlay isVisible submittedAt={null} timeZone="Asia/Jakarta" onClose={vi.fn()} />);
    expect(view.container.querySelector("span[aria-hidden='true']")).toBeInTheDocument();

    mocks.reduceMotion = true;
    view.rerender(<ReportSuccessOverlay isVisible submittedAt={null} timeZone="Asia/Jakarta" onClose={vi.fn()} />);
    expect(view.container.querySelector("div.relative.grid > span[aria-hidden='true']")).not.toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Laporan Terkirim" })).toBeInTheDocument();
  });

  it("moves keyboard focus to the return button on Tab and invokes close on click", () => {
    const onClose = vi.fn();
    render(<ReportSuccessOverlay isVisible submittedAt={null} timeZone="Asia/Jakarta" onClose={onClose} />);
    const dialog = screen.getByRole("dialog", { name: "Laporan Terkirim" });
    const closeButton = screen.getByRole("button", { name: "Kembali ke Daftar Laporan" });

    fireEvent.keyDown(dialog, { key: "Tab" });
    expect(closeButton).toHaveFocus();
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("closes after the success timeout", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<ReportSuccessOverlay isVisible submittedAt={null} timeZone="Asia/Jakarta" onClose={onClose} />);

    act(() => vi.advanceTimersByTime(2799));
    expect(onClose).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("clears the timeout when hidden or unmounted", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const view = render(<ReportSuccessOverlay isVisible submittedAt={null} timeZone="Asia/Jakarta" onClose={onClose} />);
    view.rerender(<ReportSuccessOverlay isVisible={false} submittedAt={null} timeZone="Asia/Jakarta" onClose={onClose} />);
    act(() => vi.advanceTimersByTime(2800));
    expect(onClose).not.toHaveBeenCalled();

    view.rerender(<ReportSuccessOverlay isVisible submittedAt={null} timeZone="Asia/Jakarta" onClose={onClose} />);
    view.unmount();
    act(() => vi.advanceTimersByTime(2800));
    expect(onClose).not.toHaveBeenCalled();
  });
});
