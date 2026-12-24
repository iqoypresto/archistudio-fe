// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ProjectDocumentItem } from "@/workspaces/office/features/projects/types/project-document.types";
import type { DrawingItem } from "@/workspaces/office/features/projects/types/drawing.types";
import { ConfirmDeleteDocumentDialog } from "../document-out/ConfirmDeleteDocumentDialog";
import { ConfirmArchiveDrawingDialog } from "../drawing/ConfirmArchiveDrawingDialog";

const documentItem: ProjectDocumentItem = {
  id: "doc-1", projectId: "project-1", type: "QUOTATION", storedFileId: "file-1", fileName: "quotation.pdf",
  mimeType: "application/pdf", sizeBytes: 0, uploadedAt: null, contentPath: "/docs/quotation.pdf",
};
const drawing: DrawingItem = {
  id: "drawing-1", projectId: "project-1", storedFileId: "file-2", fileName: "plan.png", mimeType: "image/png",
  sizeBytes: 1024, uploadedAt: "2026-12-20T00:00:00.000Z", archivedAt: null, contentPath: "/drawings/plan.png",
};

describe("Office project confirmation dialogs", () => {
  it("renders nothing without a delete target and confirms the selected document", () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    const view = render(<ConfirmDeleteDocumentDialog targetDocument={null} onClose={onClose} onConfirm={onConfirm} isDeleting={false} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    view.rerender(<ConfirmDeleteDocumentDialog targetDocument={documentItem} onClose={onClose} onConfirm={onConfirm} isDeleting={false} />);
    expect(screen.getByRole("dialog")).toHaveTextContent("quotation.pdf");
    fireEvent.click(screen.getByRole("button", { name: "Hapus Permanen" }));
    expect(onConfirm).toHaveBeenCalledWith("doc-1");
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("locks document actions during deletion", () => {
    render(<ConfirmDeleteDocumentDialog targetDocument={documentItem} onClose={vi.fn()} onConfirm={vi.fn()} isDeleting />);
    expect(screen.getByRole("button", { name: "Batal" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Menghapus..." })).toBeDisabled();
  });

  it("renders nothing without a drawing and confirms archiving the selected drawing", () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    const view = render(<ConfirmArchiveDrawingDialog drawing={null} onClose={onClose} onConfirm={onConfirm} isSubmitting={false} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    view.rerender(<ConfirmArchiveDrawingDialog drawing={drawing} onClose={onClose} onConfirm={onConfirm} isSubmitting={false} />);
    expect(screen.getByRole("dialog")).toHaveTextContent("plan.png");
    fireEvent.click(screen.getByRole("button", { name: "Arsipkan Drawing" }));
    expect(onConfirm).toHaveBeenCalledWith("drawing-1");
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("locks drawing actions while archiving", () => {
    render(<ConfirmArchiveDrawingDialog drawing={drawing} onClose={vi.fn()} onConfirm={vi.fn()} isSubmitting />);
    expect(screen.getByRole("button", { name: "Batal" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Mengarsipkan..." })).toBeDisabled();
  });
});
