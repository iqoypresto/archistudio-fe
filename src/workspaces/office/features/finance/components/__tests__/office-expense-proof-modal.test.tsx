// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ExpenseItem } from "@/workspaces/office/features/finance/types/expense.types";
import { OfficeExpenseProofModal } from "../OfficeExpenseProofModal";

const fileApi = vi.hoisted(() => ({ downloadContent: vi.fn() }));
vi.mock("@/core/api/file.api", () => ({ fileApi }));
vi.mock("@/shared/components/files/ImageDocumentCanvas", () => ({
  ImageDocumentCanvas: ({ file, zoom }: { file: { id: string; contentPath: string; fileName: string }; zoom: number }) => (
    <div data-testid="image-canvas" data-file-id={file.id} data-content-path={file.contentPath} data-file-name={file.fileName} data-zoom={zoom} />
  ),
}));
vi.mock("@/shared/components/ui/dialog", () => ({
  Dialog: ({ open, children }: { open: boolean; children: ReactNode }) => open ? <div role="dialog">{children}</div> : null,
  DialogContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  DialogTitle: ({ children }: { children: ReactNode }) => <h2>{children}</h2>,
}));

const item: ExpenseItem = {
  id: "expense-1",
  projectId: "project-1",
  areaId: "area-1",
  supervisorId: "supervisor-1",
  category: "MATERIAL_SUPPLIES",
  expenseDate: "2026-12-20T00:00:00.000Z",
  amount: "245000",
  description: "Pembelian semen",
  proofStoredFileId: "proof-fallback",
  proofContentPath: "/files/fallback.jpg",
  project: { id: "project-1", code: "PRJ-1", name: "Gedung Utama" },
  area: { id: "area-1", code: "A-1", name: "Area Barat" },
  supervisor: { id: "supervisor-1", name: "Ayu" },
};

beforeEach(() => fileApi.downloadContent.mockReset().mockResolvedValue(undefined));

describe("OfficeExpenseProofModal", () => {
  it("stays closed without an expense item", () => {
    const onClose = vi.fn();
    render(<OfficeExpenseProofModal item={null} onClose={onClose} />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("shows a legacy single proof, zooms it, downloads it, and reports close", () => {
    const onClose = vi.fn();
    render(<OfficeExpenseProofModal item={item} onClose={onClose} />);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Pembelian semen" })).toBeInTheDocument();
    expect(screen.getByTestId("image-canvas")).toHaveAttribute("data-file-id", "proof-fallback");
    expect(screen.getByTestId("image-canvas")).toHaveAttribute("data-content-path", "/files/fallback.jpg");
    expect(screen.queryByRole("group", { name: "Navigasi foto bukti" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Perbesar gambar" }));
    expect(screen.getByTestId("image-canvas")).toHaveAttribute("data-zoom", "1.25");
    fireEvent.click(screen.getByRole("button", { name: "Unduh bukti transaksi" }));
    expect(fileApi.downloadContent).toHaveBeenCalledWith("/files/fallback.jpg", "bukti-2026-12-20-1.jpg");
    fireEvent.click(screen.getByRole("button", { name: "Tutup pratinjau bukti" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("navigates ordered proof photos and resets zoom for the next file", () => {
    const onClose = vi.fn();
    const itemWithPhotos: ExpenseItem = {
      ...item,
      proofPhotos: [
        { storedFileId: "proof-second", sortOrder: 2, contentPath: "/files/second.jpg" },
        { storedFileId: "proof-first", sortOrder: 1, contentPath: "/files/first.jpg" },
      ],
    };
    render(<OfficeExpenseProofModal item={itemWithPhotos} onClose={onClose} />);

    expect(screen.getByTestId("image-canvas")).toHaveAttribute("data-file-id", "proof-first");
    expect(screen.getByRole("button", { name: "Foto bukti sebelumnya" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Foto bukti berikutnya" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Perbesar gambar" }));
    expect(screen.getByTestId("image-canvas")).toHaveAttribute("data-zoom", "1.25");

    fireEvent.click(screen.getByRole("button", { name: "Foto bukti berikutnya" }));
    expect(screen.getByTestId("image-canvas")).toHaveAttribute("data-file-id", "proof-second");
    expect(screen.getByTestId("image-canvas")).toHaveAttribute("data-zoom", "1");
    expect(screen.getByRole("dialog")).toHaveTextContent("Foto 2 dari 2");
    expect(screen.getByRole("button", { name: "Foto bukti berikutnya" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Lihat foto bukti 1" }));
    expect(screen.getByTestId("image-canvas")).toHaveAttribute("data-file-id", "proof-first");
    fireEvent.click(screen.getByRole("button", { name: "Unduh bukti transaksi" }));
    expect(fileApi.downloadContent).toHaveBeenCalledWith("/files/first.jpg", "bukti-2026-12-20-1.jpg");
  });

  it("keeps zoom within its supported limits and resets it with fit", () => {
    render(<OfficeExpenseProofModal item={item} onClose={vi.fn()} />);

    for (let index = 0; index < 20; index += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Perbesar gambar" }));
    }
    expect(screen.getByTestId("image-canvas")).toHaveAttribute("data-zoom", "4");

    fireEvent.click(screen.getByRole("button", { name: "Sesuaikan" }));
    expect(screen.getByTestId("image-canvas")).toHaveAttribute("data-zoom", "1");

    for (let index = 0; index < 20; index += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Perkecil gambar" }));
    }
    expect(screen.getByTestId("image-canvas")).toHaveAttribute("data-zoom", "0.5");
  });

  it("does not open an item without any proof file", () => {
    const onClose = vi.fn();
    render(<OfficeExpenseProofModal item={{ ...item, proofStoredFileId: "", proofContentPath: "" }} onClose={onClose} />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
