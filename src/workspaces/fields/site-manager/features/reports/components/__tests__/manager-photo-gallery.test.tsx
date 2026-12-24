// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ManagerPhotoGallery } from "../ManagerPhotoGallery";
type Photo = Parameters<typeof ManagerPhotoGallery>[0]["photos"][number];

vi.mock("@/shared/components/files/StoredFileImage", () => ({
  StoredFileImage: ({ alt, contentPath }: { alt: string; contentPath: string }) => <span role="img" aria-label={alt} data-src={contentPath} />,
}));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerFilePreview", () => ({
  ManagerFilePreview: ({ file, onClose }: { file: { fileName: string; mimeType: string; sizeBytes: number } | null; onClose: () => void }) => file && (
    <div role="dialog" aria-label="Pratinjau foto">
      <output>{`${file.fileName}|${file.mimeType}|${file.sizeBytes}`}</output>
      <button type="button" onClick={onClose}>Tutup pratinjau</button>
    </div>
  ),
}));

const photo = (overrides: Partial<Photo> = {}): Photo => ({
  storedFileId: "stored-1", contentPath: "/content/1", caption: "Kondisi lobby", ...overrides,
});

describe("ManagerPhotoGallery", () => {
  it("shows the default gallery empty count", () => {
    render(<ManagerPhotoGallery photos={[]} />);

    expect(screen.getByRole("heading", { name: "Foto dokumentasi (0)" })).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("opens the default gallery preview with fallback name, MIME type and size", () => {
    render(<ManagerPhotoGallery photos={[photo()]} />);

    expect(screen.getByRole("img", { name: "Kondisi lobby" })).toHaveAttribute("data-src", "/content/1");
    fireEvent.click(screen.getByRole("button", { name: "Buka foto 1: Kondisi lobby" }));

    expect(screen.getByRole("dialog", { name: "Pratinjau foto" })).toHaveTextContent("Foto 1|image/jpeg|0");
    fireEvent.click(screen.getByRole("button", { name: "Tutup pratinjau" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders report-detail empty state and full-size action with stored metadata", () => {
    const view = render(<ManagerPhotoGallery photos={[]} variant="report-detail" />);
    expect(screen.getByRole("heading", { name: "Foto Dokumentasi (0)" })).toBeInTheDocument();
    expect(screen.getByText("Tidak ada foto dokumentasi.")).toBeInTheDocument();

    view.rerender(<ManagerPhotoGallery photos={[photo({
      fileName: "outer.png", contentType: "image/png", fileSizeBytes: 10,
      storedFile: { fileName: "stored.webp", mimeType: "image/webp", sizeBytes: 2048 },
    })]} variant="report-detail" />);
    expect(screen.getByText("Kondisi lobby")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Lihat ukuran penuh foto 1" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("stored.webp|image/webp|2048");
  });

  it("uses direct photo metadata and accessible fallback caption in report details", () => {
    render(<ManagerPhotoGallery photos={[photo({ caption: null, fileName: "photo.png", contentType: "image/png", fileSizeBytes: 300 })]} variant="report-detail" />);

    expect(screen.getByRole("img", { name: "Dokumentasi 1" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Buka foto 1: Dokumentasi" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("photo.png|image/png|300");
  });
});
