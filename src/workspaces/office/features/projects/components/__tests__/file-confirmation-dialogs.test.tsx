// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ConfirmArchiveDrawingDialog } from "../drawing/ConfirmArchiveDrawingDialog";
import { ConfirmDeleteDocumentDialog } from "../document-out/ConfirmDeleteDocumentDialog";
const file = { id: "f", projectId: "p", storedFileId: "s", fileName: "file.pdf", mimeType: "application/pdf", sizeBytes: 2048, uploadedAt: "2026-02-01", contentPath: "/f" };
describe.each(["drawing", "document"])("%s confirmation", (kind) => {
  it("requires a target, forwards confirmations and locks buttons while pending", () => {
    const close = vi.fn(), confirm = vi.fn();
    const show = (target: boolean, pending: boolean) => kind === "drawing"
      ? <ConfirmArchiveDrawingDialog drawing={target ? { ...file, archivedAt: null } : null} onClose={close} onConfirm={confirm} isSubmitting={pending} />
      : <ConfirmDeleteDocumentDialog targetDocument={target ? { ...file, type: "QUOTATION" } : null} onClose={close} onConfirm={confirm} isDeleting={pending} />;
    const { rerender } = render(show(false, false));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    rerender(show(true, false));
    expect(screen.getByText("file.pdf")).toBeVisible();
    expect(screen.getByText(/2 KB/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: kind === "drawing" ? "Arsipkan Drawing" : "Hapus Permanen" }));
    expect(confirm).toHaveBeenCalledWith("f");
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(close).toHaveBeenCalledOnce();
    rerender(show(true, true));
    expect(screen.getByRole("button", { name: kind === "drawing" ? "Mengarsipkan..." : "Menghapus..." })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Batal" })).toBeDisabled();
  });
});
