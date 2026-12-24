// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import type { ProjectDocumentItem } from "../../../types/project-document.types";
import { DocumentOutList } from "../DocumentOutList";
const open = vi.hoisted(() => vi.fn());
vi.mock("@/shared/components/files/project-file.utils", () => ({ canPreviewProjectFile: (file: ProjectFilePreviewItem) => file.mimeType === "application/pdf", openProjectFile: open }));
vi.mock("@/shared/components/files/ProjectFilePreviewDialog", () => ({ ProjectFilePreviewDialog: ({ file, onClose }: { file: ProjectFilePreviewItem | null; onClose: () => void }) => file && <div role="dialog">{file.fileName}<button onClick={onClose}>Close preview</button></div> }));
const document: ProjectDocumentItem = { id: "d", projectId: "p", type: "QUOTATION", storedFileId: "f", fileName: "quote.pdf", mimeType: "application/pdf", sizeBytes: 100, uploadedAt: "2026-01-01", contentPath: "/f" };
describe("Project document list", () => {
  beforeEach(() => open.mockImplementation((file: ProjectFilePreviewItem, preview?: (f: ProjectFilePreviewItem) => void) => { if (typeof preview === "function") preview(file); }));
  it("previews files in both layouts and forwards deletion only for editable lists", () => {
    const remove = vi.fn(); const view = render(<DocumentOutList items={[document]} canMutate onDelete={remove} />);
    const previews = screen.getAllByRole("button", { name: "Lihat / Unduh" }); expect(previews).toHaveLength(2);
    fireEvent.click(previews[0]); expect(screen.getByRole("dialog")).toHaveTextContent("quote.pdf");
    expect(open).toHaveBeenCalledWith({ id: "d", fileName: "quote.pdf", mimeType: "application/pdf", sizeBytes: 100, uploadedAt: "2026-01-01", contentPath: "/f" }, expect.any(Function));
    fireEvent.click(screen.getByRole("button", { name: "Close preview" })); expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(previews[1]); expect(open).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button", { name: "Close preview" }));
    for (const button of screen.getAllByRole("button", { name: "Hapus" })) fireEvent.click(button);
    expect(remove).toHaveBeenCalledTimes(2); expect(remove).toHaveBeenCalledWith(document);
    view.rerender(<DocumentOutList items={[document]} canMutate={false} onDelete={remove} />);
    expect(screen.queryByRole("button", { name: "Hapus" })).not.toBeInTheDocument();
  });
  it("labels non-previewable downloads and supports an empty list", () => {
    const item = { ...document, mimeType: "application/msword", fileName: "letter.doc" };
    const view = render(<DocumentOutList items={[item]} canMutate={false} onDelete={() => {}} />);
    const links = screen.getAllByRole("button", { name: "Buka / Unduh" }); expect(links).toHaveLength(2);
    fireEvent.click(links[1]); expect(open).toHaveBeenCalledWith(expect.objectContaining({ fileName: "letter.doc" }), expect.any(Function));
    view.rerender(<DocumentOutList items={[]} canMutate={false} onDelete={() => {}} />);
    expect(screen.queryByRole("button", { name: "Buka / Unduh" })).not.toBeInTheDocument();
  });
});
