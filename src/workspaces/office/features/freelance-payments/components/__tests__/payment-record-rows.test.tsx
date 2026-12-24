// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { PaymentRecordRows } from "../PaymentRecordRows";
import { record } from "./payment-list-fixtures";
const open = vi.hoisted(() => vi.fn());
vi.mock("@/shared/components/files/project-file.utils", () => ({ openProjectFile: open }));
vi.mock("@/shared/lib/formatters", async (original) => ({ ...await original<typeof import("@/shared/lib/formatters")>(), getTodayInJakarta: () => "2026-02-01" }));
vi.mock("@/shared/components/files/ProjectFilePreviewDialog", () => ({ ProjectFilePreviewDialog: ({ file, onClose }: { file: ProjectFilePreviewItem | null; onClose: () => void }) => file && <div role="dialog">{file.fileName}<button onClick={onClose}>Close proof</button></div> }));
describe("Payment transaction rows", () => {
  it("distinguishes paid, overdue, future and absent due dates in both layouts", () => {
    render(<PaymentRecordRows items={[
      { ...record, id: "paid", status: "PAID" }, { ...record, id: "overdue", dueDate: "2026-01-01" },
      { ...record, id: "future", dueDate: "2026-03-01" }, { ...record, id: "none" },
    ]} onEditRecord={() => {}} />);
    expect(screen.getAllByText("Sudah Dibayar")).toHaveLength(2); expect(screen.getAllByText("Jatuh Tempo")).toHaveLength(2);
    expect(screen.getAllByText("Belum Dibayar")).toHaveLength(4); expect(screen.getAllByText("Tanpa jatuh tempo")).toHaveLength(4);
    expect(screen.queryByRole("button", { name: "Bukti" })).not.toBeInTheDocument();
  });
  it("uses fallback proof metadata and closes a preview", () => {
    open.mockImplementation((file: ProjectFilePreviewItem, preview: (f: ProjectFilePreviewItem) => void) => preview(file));
    const edit = vi.fn(); const item = { ...record, proofContentPath: "/proof" };
    render(<PaymentRecordRows items={[item]} onEditRecord={edit} />);
    fireEvent.click(screen.getByRole("button", { name: "Lihat Bukti" }));
    expect(open).toHaveBeenCalledWith(expect.objectContaining({ id: "r", fileName: "Bukti Pembayaran", mimeType: "image/jpeg", sizeBytes: 0, contentPath: "/proof" }), expect.any(Function));
    expect(screen.getByRole("dialog")).toHaveTextContent("Bukti Pembayaran");
    fireEvent.click(screen.getByRole("button", { name: "Close proof" })); expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ubah" })); expect(edit).toHaveBeenCalledWith(item);
  });
  it("preserves stored proof metadata through the desktop action", () => {
    const item = { ...record, proofContentPath: "/proof", proofStoredFileId: "f", proofFileName: "proof.png", proofMimeType: "image/png", proofSizeBytes: 100 };
    render(<PaymentRecordRows items={[item]} onEditRecord={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Bukti" }));
    expect(open).toHaveBeenCalledWith(expect.objectContaining({ id: "f", fileName: "proof.png", mimeType: "image/png", sizeBytes: 100 }), expect.any(Function));
  });
});
