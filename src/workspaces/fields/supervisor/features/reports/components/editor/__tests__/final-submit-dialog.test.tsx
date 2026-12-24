// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FinalSubmitDialog } from "../ReportConfirmations";

describe("FinalSubmitDialog", () => {
  it("summarizes no-work submissions and marks late submissions", () => {
    render(<FinalSubmitDialog
      open
      onOpenChange={vi.fn()}
      onConfirm={vi.fn()}
      busy={false}
      projectName="Gedung Contoh"
      areaName="Area Utara"
      reportDate="2026-12-20"
      reportType="NO_WORK"
      photoCount={0}
      late
    />);

    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByText("Gedung Contoh")).toBeInTheDocument();
    expect(screen.getByText("Area Utara · 2026-12-20")).toBeInTheDocument();
    expect(screen.getByText("Tidak Ada Pekerjaan · 0 foto")).toBeInTheDocument();
    expect(screen.getByRole("note")).toHaveTextContent("Batas waktu pukul 17.00 sudah terlewati.");
  });

  it("allows closing and confirming when idle, and ignores close changes while busy", () => {
    const onOpenChange = vi.fn();
    const onConfirm = vi.fn();
    const props = {
      open: true,
      onOpenChange,
      onConfirm,
      busy: false,
      projectName: "Gedung Contoh",
      areaName: "Area Utara",
      reportDate: "2026-12-20",
      reportType: "WORK" as const,
      photoCount: 2,
      late: false,
    };
    const view = render(<FinalSubmitDialog {...props} />);
    expect(screen.getByText("Ada Pekerjaan · 2 foto")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Batas pukul 17.00 belum terlewati.");
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    fireEvent.click(screen.getByRole("button", { name: "Kirim laporan" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onConfirm).toHaveBeenCalledOnce();

    onOpenChange.mockClear();
    view.rerender(<FinalSubmitDialog {...props} busy />);
    expect(screen.getByRole("button", { name: "Batal" })).toBeDisabled();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
