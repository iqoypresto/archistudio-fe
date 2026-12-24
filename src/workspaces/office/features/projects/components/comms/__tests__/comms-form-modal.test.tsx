// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CommsFormModal } from "../CommsFormModal";
import type { CommsEntryItem } from "../../../types/comms.types";
const state = vi.hoisted(() => ({ uploadFile: vi.fn(), isUploading: false, errorMessage: null, clearError: vi.fn() }));
vi.mock("../../../hooks/comms.hooks", () => ({ useCommsAttachmentUpload: () => state }));
const entry: CommsEntryItem = {
  id: "c", projectId: "p", direction: "INBOUND", entryDate: "2026-02-01T00:00:00Z", subject: "Existing", note: null,
  attachmentStoredFileId: "f", attachmentName: "doc.pdf", attachmentMime: "application/pdf", attachmentBytes: 100,
  attachmentUploadedAt: null, attachmentContentPath: "/f", createdBy: { id: "u", name: "Budi", role: "OWNER" }, updatedBy: null,
  createdAt: "2026-02-01", updatedAt: "2026-02-01",
};
function setup(extra: Partial<Parameters<typeof CommsFormModal>[0]> = {}) {
  const props = { isOpen: true, onClose: vi.fn(), projectId: "p", entryToEdit: null, onSubmitCreate: vi.fn(), onSubmitUpdate: vi.fn(), isSubmitting: false, ...extra };
  return { ...render(<CommsFormModal {...props} />), props };
}
describe("Comms entry form", () => {
  beforeEach(() => { state.isUploading = false; });
  it("validates required fields then creates a normalized inbound entry", async () => {
    const { props } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Simpan Catatan" }));
    expect(await screen.findByText("Subjek komunikasi wajib diisi.")).toBeVisible();
    expect(props.onSubmitCreate).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Subjek"), { target: { value: "  Persetujuan  " } });
    fireEvent.change(screen.getByLabelText("Catatan Singkat"), { target: { value: "  Catatan  " } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Catatan" }));
    await waitFor(() => expect(props.onSubmitCreate).toHaveBeenCalledWith(expect.objectContaining({ subject: "Persetujuan", note: "Catatan", direction: "INBOUND", attachment: null })));
  });
  it.each(["INBOUND", "OUTBOUND"] as const)("honours fixed %s direction and updates the existing entry", async (direction) => {
    const { props } = setup({ entryToEdit: entry, fixedDirection: direction });
    expect(screen.getByRole("heading")).toHaveTextContent(direction === "INBOUND" ? "Comms In" : "Comms Out");
    expect(screen.queryByLabelText("Arah komunikasi")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Tanggal")).toHaveValue("2026-02-01");
    fireEvent.click(screen.getByRole("button", { name: "Simpan Perubahan" }));
    await waitFor(() => expect(props.onSubmitUpdate).toHaveBeenCalledWith("c", expect.objectContaining({ direction, note: null, attachment: expect.objectContaining({ storedFileId: "f" }) })));
  });
  it("removes an existing attachment and clears its error", async () => {
    const { props } = setup({ entryToEdit: { ...entry, note: "Saved" } });
    fireEvent.click(screen.getByRole("button", { name: "Hapus lampiran" }));
    expect(state.clearError).toHaveBeenCalledOnce();
    expect(screen.queryByText("doc.pdf")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Simpan Perubahan" }));
    await waitFor(() => expect(props.onSubmitUpdate).toHaveBeenCalledWith("c", expect.objectContaining({ attachment: null })));
  });
  it("retains a new upload and ignores an unsuccessful upload", async () => {
    const { container, props } = setup();
    const input = container.ownerDocument.querySelector<HTMLInputElement>('#comms-attachment-input')!;
    state.uploadFile.mockResolvedValueOnce(null);
    fireEvent.change(input, { target: { files: [new File(["x"], "doc.pdf")] } });
    await waitFor(() => expect(state.uploadFile).toHaveBeenCalledOnce());
    const attachment = { storedFileId: "new", fileName: "new.pdf", mimeType: "application/pdf", sizeBytes: 10 };
    state.uploadFile.mockResolvedValueOnce(attachment);
    fireEvent.change(input, { target: { files: [new File(["x"], "new.pdf")] } });
    expect(await screen.findByText("new.pdf")).toBeVisible();
    fireEvent.change(screen.getByLabelText("Subjek"), { target: { value: "Uploaded" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Catatan" }));
    await waitFor(() => expect(props.onSubmitCreate).toHaveBeenCalledWith(expect.objectContaining({ attachment })));
  });
  it("disables save and cancel while uploading or saving", () => {
    state.isUploading = true;
    const { props, rerender } = setup();
    expect(screen.getByRole("button", { name: "Simpan Catatan" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Batal" })).toBeDisabled();
    state.isUploading = false;
    rerender(<CommsFormModal {...props} isSubmitting />);
    expect(screen.getByRole("button", { name: "Menyimpan..." })).toBeDisabled();
    rerender(<CommsFormModal {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(props.onClose).toHaveBeenCalledOnce();
  });
});
