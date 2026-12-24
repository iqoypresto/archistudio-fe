// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CommsEntryRow } from "../CommsEntryRow";
import type { CommsEntryItem } from "../../../types/comms.types";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
const open = vi.hoisted(() => vi.fn());
vi.mock("@/shared/components/files/project-file.utils", () => ({ openProjectFile: open }));
vi.mock("@/shared/components/files/ProjectFilePreviewDialog", () => ({ ProjectFilePreviewDialog: ({ file, onClose }: { file: ProjectFilePreviewItem | null; onClose: () => void }) => file && <div role="dialog">{file.fileName}<button onClick={onClose}>Close attachment</button></div> }));
const entry: CommsEntryItem = { id: "c", projectId: "p", direction: "INBOUND", entryDate: "2026-01-01", subject: "Approval", note: "Proceed", attachmentStoredFileId: null, attachmentName: null, attachmentMime: null, attachmentBytes: null, attachmentUploadedAt: null, attachmentContentPath: null, createdBy: { id: "u", name: "Budi", role: "OWNER" }, updatedBy: null, createdAt: "2026-01-01", updatedAt: "2026-01-01" };
describe("Project communication row", () => {
  beforeEach(() => open.mockImplementation((file: ProjectFilePreviewItem, preview?: (f: ProjectFilePreviewItem) => void) => { if (typeof preview === "function") preview(file); }));
  it("shows direction, author and notes and forwards edit permission", () => {
    const edit = vi.fn(); const view = render(<CommsEntryRow entry={entry} showDirection canEdit onEdit={edit} />);
    expect(screen.getByText("Masuk")).toBeVisible(); expect(screen.getByText("Budi (Owner)")).toBeVisible(); expect(screen.getByText("Proceed")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Ubah" })); expect(edit).toHaveBeenCalledWith(entry);
    view.rerender(<CommsEntryRow entry={{ ...entry, direction: "OUTBOUND", note: null }} showDirection={false} canEdit={false} onEdit={edit} />);
    expect(screen.queryByText("Proceed")).not.toBeInTheDocument(); expect(screen.queryByText("Keluar")).not.toBeInTheDocument(); expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
  it("opens fallback metadata for a legacy attachment and closes the preview", () => {
    render(<CommsEntryRow entry={{ ...entry, attachmentContentPath: "/legacy" }} showDirection={false} canEdit={false} onEdit={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Lampiran" }));
    expect(open).toHaveBeenCalledWith({ id: "c", fileName: "Lampiran", mimeType: "", sizeBytes: 0, uploadedAt: "2026-01-01", contentPath: "/legacy" }, expect.any(Function));
    expect(screen.getByRole("dialog")).toHaveTextContent("Lampiran");
    fireEvent.click(screen.getByRole("button", { name: "Close attachment" })); expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it("preserves attachment metadata and outgoing direction", () => {
    render(<CommsEntryRow entry={{ ...entry, direction: "OUTBOUND", attachmentContentPath: "/f", attachmentStoredFileId: "f", attachmentName: "letter.pdf", attachmentMime: "application/pdf", attachmentBytes: 100 }} showDirection canEdit={false} onEdit={() => {}} />);
    expect(screen.getByText("Keluar")).toBeVisible(); fireEvent.click(screen.getByRole("button", { name: "letter.pdf" }));
    expect(open).toHaveBeenCalledWith(expect.objectContaining({ id: "f", fileName: "letter.pdf", mimeType: "application/pdf", sizeBytes: 100 }), expect.any(Function));
  });
});
