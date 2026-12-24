// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ManagerReportPhotoSection } from "../ManagerReportPhotoSection";

vi.mock("@/shared/components/files/StoredFileImage", () => ({ StoredFileImage: ({ alt, eager }: { alt: string; eager?: boolean }) => <span role="img" aria-label={alt} data-eager={eager ? "yes" : "no"} /> }));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerFilePreview", () => ({ ManagerFilePreview: ({ file, onClose }: { file: { fileName: string; mimeType: string; sizeBytes: number; uploadedAt: string | null } | null; onClose: () => void }) => file ? <div role="dialog" aria-label={file.fileName} data-type={file.mimeType} data-size={file.sizeBytes} data-uploaded={file.uploadedAt ?? "none"}><button onClick={onClose}>Close preview</button></div> : null }));

const photo = (index: number) => ({ storedFileId: `file-${index}`, contentPath: `/files/${index}`, caption: `Keterangan ${index}` });

describe("ManagerReportPhotoSection", () => {
  it("shows the empty state when the report has no photos", () => {
    render(<ManagerReportPhotoSection photos={[]} />);
    expect(screen.getByText("0 foto")).toBeInTheDocument();
    expect(screen.getByText("Tidak ada foto dokumentasi.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ukuran penuh" })).not.toBeInTheDocument();
  });

  it("opens a full-size photo using stored metadata and closes the preview", () => {
    render(<ManagerReportPhotoSection photos={[{ ...photo(1), storedFile: { fileName: "pondasi.webp", mimeType: "image/webp", sizeBytes: 4096 }, uploadedAt: "2026-12-23T09:00:00.000Z" }]} />);
    expect(screen.getByRole("img", { name: "Keterangan 1" })).toHaveAttribute("data-eager", "yes");
    fireEvent.click(screen.getByRole("button", { name: "Ukuran penuh" }));
    expect(screen.getByRole("dialog", { name: "pondasi.webp" })).toHaveAttribute("data-type", "image/webp");
    expect(screen.getByRole("dialog", { name: "pondasi.webp" })).toHaveAttribute("data-size", "4096");
    expect(screen.getByRole("dialog", { name: "pondasi.webp" })).toHaveAttribute("data-uploaded", "2026-12-23T09:00:00.000Z");
    fireEvent.click(screen.getByRole("button", { name: "Close preview" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("expands and collapses the remaining photo grid and falls back to a generated name", () => {
    const photos = [photo(1), photo(2), photo(3), photo(4), { storedFileId: "file-5", contentPath: "/files/5", caption: null }];
    render(<ManagerReportPhotoSection photos={photos} />);
    expect(screen.getByRole("button", { name: /\+2Lihat semua \(5\)/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Buka foto 4: Keterangan 4" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /\+2Lihat semua \(5\)/ }));
    expect(screen.getByRole("button", { name: "Buka foto 4: Keterangan 4" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Buka foto 5" }));
    expect(screen.getByRole("dialog", { name: "Dokumentasi 5" })).toHaveAttribute("data-type", "image/jpeg");
    expect(screen.getByRole("dialog", { name: "Dokumentasi 5" })).toHaveAttribute("data-size", "0");
    expect(screen.getByRole("dialog", { name: "Dokumentasi 5" })).toHaveAttribute("data-uploaded", "none");
    fireEvent.click(screen.getByRole("button", { name: "Close preview" }));
    fireEvent.click(screen.getByRole("button", { name: "Tampilkan lebih sedikit" }));
    expect(screen.queryByRole("button", { name: "Buka foto 4: Keterangan 4" })).not.toBeInTheDocument();
  });
});
