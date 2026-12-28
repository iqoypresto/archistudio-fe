// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ManagerReportPhotoSection } from "../ManagerReportPhotoSection";

vi.mock("@/shared/components/files/StoredFileImage", () => ({
  StoredFileImage: ({ alt, eager }: { alt: string; eager?: boolean }) => <span role="img" aria-label={alt} data-eager={eager ? "yes" : "no"} />,
}));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerPhotoViewer", () => ({
  ManagerPhotoViewer: ({ photos, activeIndex, onIndexChange, title, subtitle }: {
    photos: Array<{ id: string; fileName?: string | null; caption?: string | null }>;
    activeIndex: number | null;
    onIndexChange: (index: number | null) => void;
    title?: string;
    subtitle?: string;
  }) => activeIndex !== null ? (
    <div role="dialog" aria-label={title} data-index={activeIndex} data-count={photos.length} data-file={photos[activeIndex]?.fileName ?? "none"} data-subtitle={subtitle ?? ""}>
      <button onClick={() => onIndexChange(null)}>Close preview</button>
    </div>
  ) : null,
}));

const photo = (index: number) => ({ storedFileId: `file-${index}`, contentPath: `/files/${index}`, caption: `Keterangan ${index}` });

describe("ManagerReportPhotoSection", () => {
  it("shows a zero circular badge and empty state when the report has no photos", () => {
    render(<ManagerReportPhotoSection photos={[]} />);
    expect(screen.getByRole("heading", { name: /Dokumentasi/ })).toHaveTextContent("0");
    expect(screen.getByText("Tidak ada foto dokumentasi.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ukuran penuh" })).not.toBeInTheDocument();
  });

  it("opens the gallery viewer when clicking the featured photo and passes metadata", () => {
    render(<ManagerReportPhotoSection
      photos={[{ ...photo(1), storedFile: { fileName: "pondasi.webp", mimeType: "image/webp", sizeBytes: 4096 } }]}
      viewerSubtitle="Budi Santoso · 26 Des 2026"
    />);
    expect(screen.getByRole("img", { name: "Keterangan 1" })).toHaveAttribute("data-eager", "yes");
    expect(screen.queryByRole("button", { name: "Ukuran penuh" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Buka foto 1: Keterangan 1" }));
    const dialog = screen.getByRole("dialog", { name: "Dokumentasi Laporan" });
    expect(dialog).toHaveAttribute("data-index", "0");
    expect(dialog).toHaveAttribute("data-file", "pondasi.webp");
    expect(dialog).toHaveAttribute("data-subtitle", "Budi Santoso · 26 Des 2026");
    fireEvent.click(screen.getByRole("button", { name: "Close preview" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("expands and collapses the remaining photo grid and opens the clicked index", () => {
    const photos = [photo(1), photo(2), photo(3), photo(4), { storedFileId: "file-5", contentPath: "/files/5", caption: null }];
    render(<ManagerReportPhotoSection photos={photos} />);
    expect(screen.getByRole("heading", { name: /Dokumentasi/ })).toHaveTextContent("5");
    expect(screen.getByRole("button", { name: /\+2Lihat semua \(5\)/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Buka foto 4: Keterangan 4" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /\+2Lihat semua \(5\)/ }));
    expect(screen.getByRole("button", { name: "Buka foto 4: Keterangan 4" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Buka foto 5" }));
    const dialog = screen.getByRole("dialog", { name: "Dokumentasi Laporan" });
    expect(dialog).toHaveAttribute("data-index", "4");
    expect(dialog).toHaveAttribute("data-count", "5");
    fireEvent.click(screen.getByRole("button", { name: "Close preview" }));
    fireEvent.click(screen.getByRole("button", { name: "Tampilkan lebih sedikit" }));
    expect(screen.queryByRole("button", { name: "Buka foto 4: Keterangan 4" })).not.toBeInTheDocument();
  });
});
