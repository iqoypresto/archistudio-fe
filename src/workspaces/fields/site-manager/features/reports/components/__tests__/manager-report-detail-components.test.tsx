// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/api/api-error";
import type { useManagerFormContext } from "../../hooks/use-manager-form-context";
import type { SiteManagerReportListItem } from "../../types/site-manager-report.types";
import { ManagerPhotoGallery } from "../ManagerPhotoGallery";
import { ManagerReportContextStatus } from "../ManagerReportContextStatus";
import { ManagerReportPdfButton } from "../ManagerReportPdfButton";
import { ManagerReportRecord } from "../ManagerReportRecord";
import { ManagerRoutineReportSummary } from "../ManagerRoutineReportSummary";

const mocks = vi.hoisted(() => ({
  pdf: { state: "confirm", transfer: { loaded: 0, total: null, percentage: null }, error: null, reset: vi.fn(), download: vi.fn(), cancel: vi.fn() },
  preview: { file: null as { fileName: string; mimeType: string; sizeBytes: number } | null, close: vi.fn() },
}));
vi.mock("../../hooks/use-manager-pdf-download", () => ({ useManagerPdfDownload: vi.fn(() => mocks.pdf) }));
vi.mock("../ManagerPdfDownloadDialog", () => ({ ManagerPdfDownloadDialog: ({ open, reportLabel, onClose, onDownload }: { open: boolean; reportLabel: string; onClose: () => void; onDownload: () => void }) => open ? <div role="dialog"><p>{reportLabel}</p><button onClick={onDownload}>Download from dialog</button><button onClick={onClose}>Close PDF dialog</button></div> : null }));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerBackButton", () => ({ ManagerBackButton: ({ href, label, onClick }: { href?: string; label: string; onClick?: () => void }) => <a href={href} onClick={onClick}>{label}</a> }));
vi.mock("@/shared/components/files/StoredFileImage", () => ({ StoredFileImage: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerFilePreview", () => ({ ManagerFilePreview: ({ file, onClose }: { file: { fileName: string; mimeType: string; sizeBytes: number } | null; onClose: () => void }) => file ? <div role="dialog" aria-label={file.fileName} data-type={file.mimeType} data-size={file.sizeBytes}><button onClick={onClose}>Close preview</button></div> : null }));

const routine = {
  id: "report-1", type: "WEEKLY", typeLabel: "Rutin", statusLabel: "Tepat waktu", statusTone: "on-time", periodLabel: "21–27 Des 2026", submittedAt: "2026-12-23T09:00:00.000Z", submittedAtLabel: "23 Des 2026",
  area: { id: "area-1", code: "A-1", name: "Area Barat", project: { id: "project-1", code: "P-1", name: "Proyek Satu" } }, author: { id: "user-1", name: "Ari Saputra" },
} as SiteManagerReportListItem;

function contextQuery(overrides: Partial<ReturnType<typeof useManagerFormContext>> = {}) {
  return { isError: false, isFetching: false, refetch: vi.fn(), data: undefined, error: null, ...overrides } as ReturnType<typeof useManagerFormContext>;
}

describe("ManagerReportContextStatus", () => {
  it("returns nothing without a blocked reason and links a blocked report", () => {
    const { container, rerender } = render(<ManagerReportContextStatus query={contextQuery()} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<ManagerReportContextStatus query={contextQuery({ data: { blockedReason: "Periode sudah dikunci.", reportId: "report-1" } as never })} />);
    expect(screen.getByRole("status")).toHaveTextContent("Periode sudah dikunci.");
    expect(screen.getByRole("link", { name: "Lihat laporan" })).toHaveAttribute("href", "/fields/site-manager/reports/report-1");
    rerender(<ManagerReportContextStatus query={contextQuery({ data: { blockedReason: "Periode belum siap." } as never })} />);
    expect(screen.getByRole("status")).toHaveTextContent("Periode belum siap.");
    expect(screen.queryByRole("link", { name: "Lihat laporan" })).not.toBeInTheDocument();
  });

  it("offers retry for transient errors and list navigation for permission failures", () => {
    const retry = vi.fn();
    const { rerender } = render(<ManagerReportContextStatus query={contextQuery({ isError: true, isFetching: true, error: new Error("offline"), refetch: retry })} />);
    expect(screen.getByRole("alert")).toHaveTextContent("koneksi atau server bermasalah");
    expect(screen.getByRole("button", { name: "Coba lagi" })).toBeDisabled();
    rerender(<ManagerReportContextStatus query={contextQuery({ isError: true, isFetching: false, error: new Error("offline"), refetch: retry })} />);
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(retry).toHaveBeenCalledOnce();
    rerender(<ManagerReportContextStatus query={contextQuery({ isError: true, error: new ApiError("FORBIDDEN", "Tidak diizinkan", 403) })} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Akun ini tidak memiliki izin");
    expect(screen.getByRole("link", { name: "Kembali ke daftar laporan" })).toHaveAttribute("href", "/fields/site-manager/reports");
  });
});

describe("ManagerReportRecord", () => {
  it("renders the back action, optional header action and content", () => {
    const onBack = vi.fn();
    const { rerender } = render(<ManagerReportRecord backHref="/reports" backLabel="Kembali" onBack={onBack} action={<button>Download</button>}><p>Report body</p></ManagerReportRecord>);
    expect(screen.getByRole("link", { name: "Kembali" })).toHaveAttribute("href", "/reports");
    expect(screen.getByRole("button", { name: "Download" })).toBeInTheDocument();
    expect(screen.getByText("Report body")).toBeInTheDocument();
    rerender(<ManagerReportRecord onBack={onBack}><p>Without action</p></ManagerReportRecord>);
    expect(screen.getByText("Kembali")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Download" })).not.toBeInTheDocument();
  });
});

describe("ManagerRoutineReportSummary", () => {
  it("renders weekly details and tolerates a missing author and period", () => {
    render(<ManagerRoutineReportSummary report={{ ...routine, author: undefined, periodLabel: null }} />);
    expect(screen.getByText("Periode tidak tersedia")).toBeInTheDocument();
    expect(screen.getByText("Pengirim tidak tersedia")).toBeInTheDocument();
  });

  it("renders urgent event date and fallback label", () => {
    render(<ManagerRoutineReportSummary report={{ ...routine, type: "URGENT", typeLabel: "Mendesak", statusTone: "late", statusLabel: "Terlambat", periodLabel: null, eventDate: null }} />);
    expect(screen.getByText(/Tanggal Kejadian:/)).toBeInTheDocument();
    expect(screen.getByText("Tanggal kejadian tidak tersedia")).toBeInTheDocument();
    expect(screen.getByText("Terlambat")).toBeInTheDocument();
  });
});

describe("ManagerPhotoGallery", () => {
  beforeEach(() => { mocks.preview.file = null; mocks.preview.close.mockClear(); });

  it("shows the default gallery and opens a fallback-named image", () => {
    render(<ManagerPhotoGallery photos={[{ storedFileId: "file-1", contentPath: "/file-1", caption: null }]} />);
    expect(screen.getByRole("heading", { name: "Foto dokumentasi (1)" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Buka foto 1: Dokumentasi" }));
    expect(screen.getByRole("dialog", { name: "Foto 1" })).toHaveAttribute("data-type", "image/jpeg");
    expect(screen.getByRole("dialog", { name: "Foto 1" })).toHaveAttribute("data-size", "0");
  });

  it("shows an empty detail gallery and uses stored file metadata for full-size previews", () => {
    const { rerender } = render(<ManagerPhotoGallery photos={[]} variant="report-detail" />);
    expect(screen.getByText("Tidak ada foto dokumentasi.")).toBeInTheDocument();
    rerender(<ManagerPhotoGallery photos={[{ storedFileId: "file-2", contentPath: "/file-2", caption: "Plafon", storedFile: { fileName: "ceiling.webp", mimeType: "image/webp", sizeBytes: 123 } }]} variant="report-detail" />);
    fireEvent.click(screen.getByRole("button", { name: "Lihat ukuran penuh foto 1" }));
    expect(screen.getByRole("dialog", { name: "ceiling.webp" })).toHaveAttribute("data-type", "image/webp");
    expect(screen.getByRole("dialog", { name: "ceiling.webp" })).toHaveAttribute("data-size", "123");
  });
});

describe("ManagerReportPdfButton", () => {
  beforeEach(() => { mocks.pdf.reset.mockClear(); mocks.pdf.download.mockClear(); mocks.pdf.cancel.mockClear(); });

  it("opens the download dialog, starts the download and cancels on close", () => {
    render(<ManagerReportPdfButton reportId="report-1" reportLabel="Laporan Area Barat" />);
    fireEvent.click(screen.getByRole("button", { name: "Unduh laporan sebagai PDF" }));
    expect(mocks.pdf.reset).toHaveBeenCalledOnce();
    expect(screen.getByRole("dialog")).toHaveTextContent("Laporan Area Barat");
    fireEvent.click(screen.getByRole("button", { name: "Download from dialog" }));
    expect(mocks.pdf.download).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Close PDF dialog" }));
    expect(mocks.pdf.cancel).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
