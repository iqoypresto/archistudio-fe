// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ManagerReportSuccessOverlay } from "../ManagerReportSuccessOverlay";

const state = vi.hoisted(() => ({ reduced: true }));
vi.mock("motion/react", () => ({
  motion: {
    div: ({ children, className }: { children?: ReactNode; className?: string }) => <div className={className}>{children}</div>,
    path: () => <path />,
  },
  useReducedMotion: () => state.reduced,
}));

describe("ManagerReportSuccessOverlay", () => {
  it("shows the receipt and returns to the report list", () => {
    const onClose = vi.fn();
    const { rerender } = render(<ManagerReportSuccessOverlay submittedAtLabel="23 Des 2026, 16.30" areaLabel="Area Barat" photoCount={4} onClose={onClose} />);
    expect(screen.getByRole("heading", { name: "Laporan Terkirim!" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Laporan dan foto dokumentasi berhasil dikirim.");
    expect(screen.getByText("Area Barat")).toBeInTheDocument();
    expect(screen.getByText("4 Foto Dokumentasi")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Kembali ke Daftar Laporan" }));
    expect(onClose).toHaveBeenCalledOnce();

    state.reduced = false;
    rerender(<ManagerReportSuccessOverlay submittedAtLabel="23 Des 2026, 16.30" areaLabel="Area Barat" photoCount={4} onClose={onClose} />);
    expect(screen.getByText("23 Des 2026, 16.30")).toBeInTheDocument();
  });
});
