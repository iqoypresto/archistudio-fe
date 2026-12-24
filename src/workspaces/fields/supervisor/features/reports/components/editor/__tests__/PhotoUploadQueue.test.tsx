// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { PhotoQueueItem } from "@/workspaces/fields/supervisor/features/reports/types/photo-queue.types";
import { PhotoUploadQueue } from "../PhotoUploadQueue";

vi.mock("next/image", () => ({ default: ({ src, alt }: { src: string; alt: string }) => <div role="img" aria-label={alt} data-src={src} /> }));
vi.mock("@/shared/components/files/StoredFileImage", () => ({
  StoredFileImage: ({ contentPath, alt }: { contentPath: string; alt: string }) => <div role="img" aria-label={alt} data-src={contentPath} />,
}));
vi.mock("../PhotoCaptionDialog", () => ({
  PhotoCaptionDialog: ({ photo, index, total, disabled, onClose, onSave }: {
    photo: PhotoQueueItem;
    index: number;
    total: number;
    disabled?: boolean;
    onClose: () => void;
    onSave: (id: string, caption: string) => void;
  }) => (
    <div role="dialog" aria-label="Keterangan foto">
      <p>Foto {index + 1} dari {total}: {photo.fileName}</p>
      <button disabled={disabled} onClick={() => { onSave(photo.id, "Foto sebelum pengecoran"); onClose(); }}>Simpan keterangan test</button>
      <button onClick={onClose}>Tutup keterangan test</button>
    </div>
  ),
}));

function photo(id: string, status: PhotoQueueItem["status"], overrides: Partial<PhotoQueueItem> = {}): PhotoQueueItem {
  return {
    id,
    fileName: `${id}.jpg`,
    contentType: "image/jpeg",
    previewUrl: `blob:${id}`,
    file: new File(["photo"], `${id}.jpg`, { type: "image/jpeg" }),
    status,
    progress: 0,
    caption: "",
    storedFileId: null,
    uploadSessionId: null,
    takenAt: null,
    errorMessage: null,
    ...overrides,
  };
}

function renderQueue(items: PhotoQueueItem[], overrides: Partial<Parameters<typeof PhotoUploadQueue>[0]> = {}) {
  const onAddFiles = vi.fn();
  const onReplaceFile = vi.fn();
  const onRetry = vi.fn();
  const onCaptionChange = vi.fn();
  const onRemove = vi.fn();
  const props = { items, onAddFiles, onReplaceFile, onRetry, onCaptionChange, onRemove, ...overrides };
  return { ...render(<PhotoUploadQueue {...props} />), onAddFiles, onReplaceFile, onRetry, onCaptionChange, onRemove };
}

describe("PhotoUploadQueue", () => {
  it("shows queued, uploading progress, uploaded and failed states with their respective actions", () => {
    const queued = photo("queued", "local");
    const uploading = photo("uploading", "uploading", { progress: 42 });
    const uploadedHeic = photo("uploaded", "uploaded", {
      fileName: "lapangan.heic",
      contentType: "image/heic",
      previewUrl: "",
      file: null,
      storedFileId: "stored-1",
    });
    const failedRetryable = photo("retryable", "failed", { errorMessage: "Upload gagal" });
    const failedReselect = photo("reselect", "failed", { file: null, previewUrl: "", errorMessage: "File hilang" });
    const { onRetry, onRemove, onReplaceFile } = renderQueue([
      queued, uploading, uploadedHeic, failedRetryable, failedReselect,
    ]);

    expect(screen.getByText("5 dari 15 foto")).toBeInTheDocument();
    expect(screen.getByText("Siap dikirim")).toBeInTheDocument();
    expect(screen.getByText("Mengunggah 42%")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Progres unggah foto 2" })).toHaveAttribute("aria-valuenow", "42");
    expect(screen.getByText("Terunggah")).toBeInTheDocument();
    expect(screen.getAllByText("Gagal")).toHaveLength(2);
    expect(screen.getByRole("img", { name: "Foto laporan 3" })).toHaveAttribute("data-src", "/files/stored-1/content");

    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(onRetry).toHaveBeenCalledExactlyOnceWith("retryable");
    fireEvent.click(screen.getByRole("button", { name: "Hapus foto 1" }));
    expect(onRemove).toHaveBeenCalledExactlyOnceWith("queued");
    expect(screen.getByRole("button", { name: "Hapus foto 2" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Pilih ulang" }));
    const fileInput = document.querySelector<HTMLInputElement>('input[type="file"]');
    expect(fileInput).not.toBeNull();
    expect(fileInput?.multiple).toBe(false);
    const replacement = new File(["replacement"], "replacement.png", { type: "image/png" });
    fireEvent.change(fileInput as HTMLInputElement, { target: { files: [replacement] } });
    expect(onReplaceFile).toHaveBeenCalledExactlyOnceWith("reselect", replacement);
    expect(fileInput?.multiple).toBe(true);
  });

  it("adds selected files and saves or cancels caption edits", () => {
    const current = photo("current", "local", { caption: "Catatan lama" });
    const { onAddFiles, onCaptionChange } = renderQueue([current]);
    fireEvent.click(screen.getByRole("button", { name: "Tambah foto" }));
    const fileInput = document.querySelector<HTMLInputElement>('input[type="file"]');
    expect(fileInput?.multiple).toBe(true);
    const addedFile = new File(["new photo"], "new-photo.jpg", { type: "image/jpeg" });
    fireEvent.change(fileInput as HTMLInputElement, { target: { files: [addedFile] } });
    expect(onAddFiles).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ 0: addedFile, length: 1 }));

    fireEvent.click(screen.getByRole("button", { name: "Edit keterangan" }));
    expect(screen.getByRole("dialog", { name: "Keterangan foto" })).toHaveTextContent("Foto 1 dari 1: current.jpg");
    fireEvent.click(screen.getByRole("button", { name: "Simpan keterangan test" }));
    expect(onCaptionChange).toHaveBeenCalledExactlyOnceWith("current", "Foto sebelum pengecoran");
    expect(screen.queryByRole("dialog", { name: "Keterangan foto" })).not.toBeInTheDocument();
  });

  it("disables additions and item actions when disabled or at the photo limit", () => {
    const atLimit = Array.from({ length: 15 }, (_, index) => photo(`photo-${index + 1}`, "local"));
    const atLimitView = renderQueue(atLimit);
    expect(screen.getByRole("button", { name: "Maksimal 15 Foto Tercapai" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Tambah foto" })).not.toBeInTheDocument();
    atLimitView.unmount();

    const view = renderQueue([photo("one", "local")], { disabled: true });
    expect(screen.getByRole("button", { name: "Ambil atau Pilih Foto" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Tambah keterangan" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Hapus foto 1" })).toBeDisabled();
    expect(view.onRemove).not.toHaveBeenCalled();
  });
});
