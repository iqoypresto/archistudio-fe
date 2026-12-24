// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReportPdfExportControl } from "../ReportPdfExportControl";
vi.mock("@/workspaces/office/features/dashboard/components/PdfExportDialog", () => ({ PdfExportDialog: ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => isOpen && <div role="dialog"><button onClick={onClose}>Close export</button></div> }));
describe("Report PDF export launcher", () => {
  it("opens the daily project export dialog and releases it on close", () => {
    render(<ReportPdfExportControl />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Export Rekap Harian Proyek" })); expect(screen.getByRole("dialog")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Close export" })); expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
