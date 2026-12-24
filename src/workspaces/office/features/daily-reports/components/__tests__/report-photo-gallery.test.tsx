// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReportPhotoGallery } from "../ReportPhotoGallery";
import type { DailyReportPhotoDto } from "../../types/report.types";

vi.mock("@/shared/components/files/StoredFileImage", () => ({
  StoredFileImage: ({ alt, contentPath, variant }: { alt: string; contentPath: string; variant: string }) => (
    <span role="img" aria-label={alt} data-path={contentPath} data-variant={variant} />
  ),
}));
const photo = (id: string, caption: string | null = null): DailyReportPhotoDto => ({
  id, caption, storedFileId: id, contentPath: `/files/${id}`, sortOrder: 0,
  takenAt: null, uploadedAt: null,
});

describe("Office report photo gallery", () => {
  it("explains an empty gallery and omits preview guidance", () => {
    render(<ReportPhotoGallery photos={[]} timeZone="Asia/Jakarta" />);
    expect(screen.getByText("Dokumentasi Foto (0)")).toBeVisible();
    expect(screen.getByText("Tidak ada foto dokumentasi pada laporan ini.")).toBeVisible();
    expect(screen.queryByText("Ketuk foto untuk memperbesar")).not.toBeInTheDocument();
  });

  it("opens one photo with time fallbacks and closes the preview", () => {
    render(<ReportPhotoGallery photos={[photo("a")]} timeZone="Asia/Jakarta" />);
    fireEvent.click(screen.getByRole("button", { name: "Buka foto 1" }));
    expect(screen.getByRole("dialog")).toBeVisible();
    expect(screen.getAllByText("Waktu pengambilan tidak tersedia")).toHaveLength(2);
    expect(screen.getAllByText("Tidak tercatat")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Foto berikutnya" })).not.toBeInTheDocument();
    fireEvent.keyDown(document, { key: "ArrowRight" });
    expect(screen.getByText("1 / 1")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Tutup pratinjau foto" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("formats timestamps and cycles photos using buttons and arrow keys", () => {
    const first = { ...photo("a", "Pondasi"), takenAt: "2026-01-02T03:04:00Z", uploadedAt: "2026-01-02T04:05:00Z" };
    render(<ReportPhotoGallery photos={[first, photo("b")]} timeZone="Asia/Jakarta" />);
    expect(screen.getByText(/10:04/)).toBeVisible();
    expect(screen.getByText(/11:05/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Buka foto Pondasi" }));
    fireEvent.click(screen.getByRole("button", { name: "Foto sebelumnya" }));
    expect(screen.getByText("2 / 2")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Foto berikutnya" }));
    expect(screen.getByText("1 / 2")).toBeVisible();
    fireEvent.keyDown(document, { key: "ArrowLeft" });
    expect(screen.getByText("2 / 2")).toBeVisible();
    fireEvent.keyDown(document, { key: "ArrowRight" });
    expect(screen.getByText("1 / 2")).toBeVisible();
    fireEvent.keyDown(document, { key: "Enter" });
    expect(screen.getByText("1 / 2")).toBeVisible();
  });

  it("hides a removed photo and can reopen the remaining image", () => {
    const { rerender } = render(<ReportPhotoGallery photos={[photo("a"), photo("b")]} timeZone="UTC" />);
    fireEvent.click(screen.getByRole("button", { name: "Buka foto 2" }));
    rerender(<ReportPhotoGallery photos={[photo("a")]} timeZone="UTC" />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Buka foto 1" }));
    expect(screen.getByText("1 / 1")).toBeVisible();
  });
});
