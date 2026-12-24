// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectFilePreviewItem } from "../project-file.types";
import { ProjectFilePreviewDialog } from "../ProjectFilePreviewDialog";

const mocks = vi.hoisted(() => ({
  saveBlob: vi.fn(),
  downloadContent: vi.fn(async () => undefined),
}));

vi.mock("@/shared/components/ui/dialog", () => ({
  Dialog: ({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) => open ? (
    <div role="dialog" aria-label="Document preview">
      <button type="button" onClick={() => onOpenChange(false)}>Simulate dialog close</button>
      {children}
    </div>
  ) : null,
  DialogContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  DialogDescription: ({ children }: { children: ReactNode }) => <p>{children}</p>,
  DialogTitle: ({ children }: { children: ReactNode }) => <h1>{children}</h1>,
}));

vi.mock("@/shared/lib/download", () => ({ saveBlob: mocks.saveBlob }));
vi.mock("@/core/api/file.api", () => ({ fileApi: { downloadContent: mocks.downloadContent } }));

vi.mock("../ImageDocumentCanvas", () => ({
  ImageDocumentCanvas: ({ file, zoom, showRetry }: { file: ProjectFilePreviewItem; zoom: number; showRetry: boolean }) => (
    <div role="img" aria-label={`Image preview ${file.fileName}`} data-zoom={String(zoom)} data-show-retry={String(showRetry)} />
  ),
}));

vi.mock("../PdfDocumentCanvas", () => ({
  PdfDocumentCanvas: ({ pageNumber, zoom, fitRevision, onPageInfo }: {
    pageNumber: number;
    zoom: number;
    fitRevision: number;
    onPageInfo: (page: number, count: number) => void;
  }) => (
    <div data-testid="pdf-canvas" data-zoom={String(zoom)} data-fit-revision={String(fitRevision)}>
      <span>Current PDF page {pageNumber}</span>
      <button type="button" onClick={() => onPageInfo(1, 4)}>Report four PDF pages</button>
    </div>
  ),
}));

const imageFile: ProjectFilePreviewItem = {
  id: "image-1",
  fileName: "foto-lapangan.jpg",
  mimeType: "image/jpeg",
  sizeBytes: 512,
  uploadedAt: null,
  contentPath: "/files/foto-lapangan.jpg",
};

const pdfBlob = new Blob(["pdf content"], { type: "application/pdf" });
const pdfFile: ProjectFilePreviewItem = {
  id: "pdf-1",
  fileName: "laporan.pdf",
  mimeType: "application/pdf",
  sizeBytes: pdfBlob.size,
  uploadedAt: null,
  contentPath: "/files/laporan.pdf",
  blob: pdfBlob,
};

describe("ProjectFilePreviewDialog", () => {
  beforeEach(() => vi.clearAllMocks());

  it("renders no preview content when there is no selected file", () => {
    const onClose = vi.fn();
    render(<ProjectFilePreviewDialog file={null} onClose={onClose} />);

    expect(screen.queryByRole("dialog", { name: "Document preview" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Unduh file" })).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("renders an image preview, applies zoom bounds, resets fit and forwards retry mode", () => {
    render(<ProjectFilePreviewDialog file={imageFile} onClose={vi.fn()} showImageRetry />);

    expect(screen.getByRole("heading", { name: "foto-lapangan.jpg" })).toBeInTheDocument();
    const image = screen.getByRole("img", { name: "Image preview foto-lapangan.jpg" });
    expect(image).toHaveAttribute("data-zoom", "1");
    expect(image).toHaveAttribute("data-show-retry", "true");

    for (let index = 0; index < 5; index += 1) fireEvent.click(screen.getByRole("button", { name: "Perkecil" }));
    expect(image).toHaveAttribute("data-zoom", "0.4");
    for (let index = 0; index < 20; index += 1) fireEvent.click(screen.getByRole("button", { name: "Perbesar" }));
    expect(image).toHaveAttribute("data-zoom", "4");
    fireEvent.click(screen.getByRole("button", { name: "Sesuaikan" }));
    expect(image).toHaveAttribute("data-zoom", "1");
  });

  it("shows PDF page controls after page info arrives and updates the selected page", () => {
    render(<ProjectFilePreviewDialog file={pdfFile} onClose={vi.fn()} />);
    expect(screen.getByTestId("pdf-canvas")).toHaveAttribute("data-zoom", "1");
    expect(screen.queryByRole("combobox", { name: "Pilih halaman PDF" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Report four PDF pages" }));
    const pageSelect = screen.getByRole("combobox", { name: "Pilih halaman PDF" });
    expect(pageSelect).toHaveValue("1");
    fireEvent.change(pageSelect, { target: { value: "3" } });
    expect(screen.getByText("Current PDF page 3")).toBeInTheDocument();
    expect(screen.getByTestId("pdf-canvas")).toHaveAttribute("data-fit-revision", "0");

    fireEvent.click(screen.getByRole("button", { name: "Perbesar" }));
    fireEvent.click(screen.getByRole("button", { name: "Sesuaikan" }));
    expect(screen.getByTestId("pdf-canvas")).toHaveAttribute("data-zoom", "1");
    expect(screen.getByTestId("pdf-canvas")).toHaveAttribute("data-fit-revision", "1");
  });

  it("downloads the in-memory blob or requests a remote file by path", () => {
    const onClose = vi.fn();
    const { rerender } = render(<ProjectFilePreviewDialog file={pdfFile} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Unduh file" }));
    expect(mocks.saveBlob).toHaveBeenCalledWith(pdfBlob, "laporan.pdf");
    expect(mocks.downloadContent).not.toHaveBeenCalled();

    rerender(<ProjectFilePreviewDialog file={imageFile} onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Unduh file" }));
    expect(mocks.downloadContent).toHaveBeenCalledWith(imageFile.contentPath, imageFile.fileName);
  });

  it("calls the close callback from the header and dialog close paths", () => {
    const onClose = vi.fn();
    const { rerender } = render(<ProjectFilePreviewDialog file={imageFile} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Tutup pratinjau" }));
    expect(onClose).toHaveBeenCalledOnce();
    rerender(<ProjectFilePreviewDialog file={imageFile} onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Simulate dialog close" }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("resets PDF page and zoom when switching to a different file", () => {
    const otherPdf = { ...pdfFile, id: "pdf-2", fileName: "another.pdf" };
    const { rerender } = render(<ProjectFilePreviewDialog file={pdfFile} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Report four PDF pages" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Pilih halaman PDF" }), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Perbesar" }));
    expect(screen.getByText("Current PDF page 4")).toBeInTheDocument();

    rerender(<ProjectFilePreviewDialog file={otherPdf} onClose={vi.fn()} />);
    expect(screen.getByText("Current PDF page 1")).toBeInTheDocument();
    expect(screen.getByTestId("pdf-canvas")).toHaveAttribute("data-zoom", "1");
  });
});
