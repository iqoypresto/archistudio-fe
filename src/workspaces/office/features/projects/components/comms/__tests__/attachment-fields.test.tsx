// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CommsAttachmentField } from "../CommsAttachmentField";
import { PaymentProofField } from "@/workspaces/office/features/freelance-payments/components/PaymentProofField";
const open = vi.hoisted(() => vi.fn());
vi.mock("@/shared/components/files/project-file.utils", () => ({ openProjectFile: open }));
const fileData = { storedFileId: "f", fileName: "document.png", mimeType: "image/png" as const, sizeBytes: 2048 };
describe.each(["comms", "payment"] as const)("%s attachment field", (kind) => {
  function setup(existing = false, uploading = false) {
    const select = vi.fn(), remove = vi.fn(), preview = vi.fn();
    const common = { existingContentPath: existing ? "/files/f" : undefined, isUploading: uploading, errorMessage: "Upload error", onSelectFile: select, onPreviewFile: preview };
    const view = render(kind === "comms"
      ? <CommsAttachmentField {...common} attachment={existing ? fileData : null} onRemoveAttachment={remove} />
      : <PaymentProofField {...common} proof={existing ? fileData : null} onRemoveProof={remove} />);
    return { ...view, select, remove, preview };
  }
  it("forwards selected files, ignores cancelled selection and shows upload errors", () => {
    const { container, select } = setup();
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    const file = new File(["data"], "proof.png", { type: "image/png" });
    fireEvent.change(input, { target: { files: [file] } });
    expect(select).toHaveBeenCalledWith(file);
    expect(input.value).toBe("");
    fireEvent.change(input, { target: { files: [] } });
    fireEvent.change(input, { target: { files: null } });
    expect(select).toHaveBeenCalledOnce();
    expect(screen.getByText("Upload error")).toBeVisible();
  });
  it("previews existing metadata and removes the attachment", () => {
    const { remove, preview } = setup(true);
    expect(screen.getByText("2 KB")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: kind === "comms" ? "Lihat lampiran" : "Lihat bukti" }));
    expect(open).toHaveBeenCalledWith({ id: "f", fileName: "document.png", mimeType: "image/png", sizeBytes: 2048, uploadedAt: null, contentPath: "/files/f" }, preview);
    fireEvent.click(screen.getByRole("button", { name: kind === "comms" ? "Hapus lampiran" : "Hapus bukti pembayaran" }));
    expect(remove).toHaveBeenCalledOnce();
  });
  it("locks file selection during upload", () => {
    const { container } = setup(false, true);
    expect(container.querySelector('input[type="file"]')).toBeDisabled();
    expect(screen.getByText(/Mengunggah/)).toBeVisible();
  });
  it("locks removal of an existing attachment during upload", () => {
    const { remove } = setup(true, true);
    const button = screen.getByRole("button", { name: kind === "comms" ? "Hapus lampiran" : "Hapus bukti pembayaran" });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(remove).not.toHaveBeenCalled();
  });
});
