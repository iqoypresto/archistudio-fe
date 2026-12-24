// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { DailyReportPhotoDto } from "../../../types/report.types";
import { SupervisorReportPhotoGallery } from "../SupervisorReportPhotoGallery";

vi.mock("@/shared/components/files/StoredFileImage", () => ({
  StoredFileImage: ({ contentPath, alt }: { contentPath: string; alt: string }) => (
    <span role="img" aria-label={alt} data-src={contentPath} />
  ),
}));

vi.mock("../ReportPhotoPreviewDialog", () => ({
  ReportPhotoPreviewDialog: ({ photos, activeIndex, setActiveIndex }: {
    photos: DailyReportPhotoDto[];
    activeIndex: number | null;
    setActiveIndex: (value: number | null) => void;
  }) => activeIndex === null ? null : (
    <div role="dialog" aria-label="Pratinjau foto">
      <p>{photos[activeIndex]?.id}</p>
      <button type="button" onClick={() => setActiveIndex(null)}>Tutup pratinjau</button>
    </div>
  ),
}));

function makePhoto(id: string, overrides: Partial<DailyReportPhotoDto> = {}): DailyReportPhotoDto {
  return {
    id,
    storedFileId: `stored-${id}`,
    contentPath: `/files/${id}`,
    caption: null,
    sortOrder: 0,
    takenAt: null,
    uploadedAt: null,
    ...overrides,
  };
}

describe("SupervisorReportPhotoGallery", () => {
  it("shows the empty state when there are no photos", () => {
    render(<SupervisorReportPhotoGallery photos={[]} timeZone="Asia/Jakarta" />);

    expect(screen.getByRole("region", { name: "Dokumentasi foto laporan" })).toBeInTheDocument();
    expect(screen.getByText("0 Foto")).toBeInTheDocument();
    expect(screen.getByText("Belum ada foto dokumentasi untuk laporan ini.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /pratinjau foto/i })).not.toBeInTheDocument();
  });

  it("renders caption, fallback alt text, and uploaded time for a regular gallery", () => {
    const photos = [
      makePhoto("one", { caption: "  Foto pondasi  ", uploadedAt: "2025-05-01T03:04:00.000Z" }),
      makePhoto("two", { caption: "   " }),
    ];
    render(<SupervisorReportPhotoGallery photos={photos} timeZone="Asia/Jakarta" />);

    expect(screen.getByText("2 Foto")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Foto pondasi" })).toHaveAttribute("data-src", "/files/one");
    expect(screen.getByRole("img", { name: "Foto 2" })).toHaveAttribute("data-src", "/files/two");
    expect(screen.getByText("Foto 1 · 10:04 WIB")).toBeInTheDocument();
    expect(screen.queryByText("Foto 2 ·")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Buka pratinjau foto 2" }));
    expect(screen.getByRole("dialog", { name: "Pratinjau foto" })).toHaveTextContent("two");
    fireEvent.click(screen.getByRole("button", { name: "Tutup pratinjau" }));
    expect(screen.queryByRole("dialog", { name: "Pratinjau foto" })).not.toBeInTheDocument();
  });

  it("shows all photos directly when the gallery has exactly three photos", () => {
    const photos = [makePhoto("one"), makePhoto("two"), makePhoto("three")];
    render(<SupervisorReportPhotoGallery photos={photos} timeZone="UTC" />);

    expect(screen.getByText("3 Foto")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Buka pratinjau foto/ })).toHaveLength(3);
    expect(screen.queryByRole("button", { name: "Lihat semua 3 foto" })).not.toBeInTheDocument();
  });

  it("compacts larger galleries and opens the requested starting photo", () => {
    const photos = ["one", "two", "three", "four", "five"].map((id) => makePhoto(id));
    render(<SupervisorReportPhotoGallery photos={photos} timeZone="UTC" />);

    expect(screen.getByRole("button", { name: "Lihat semua 5 foto" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lihat 3 foto lainnya" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Buka pratinjau foto/ })).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Lihat 3 foto lainnya" }));
    expect(screen.getByRole("dialog", { name: "Pratinjau foto" })).toHaveTextContent("three");
    fireEvent.click(screen.getByRole("button", { name: "Tutup pratinjau" }));

    fireEvent.click(screen.getByRole("button", { name: "Lihat semua 5 foto" }));
    expect(screen.getByRole("dialog", { name: "Pratinjau foto" })).toHaveTextContent("one");
  });
});
