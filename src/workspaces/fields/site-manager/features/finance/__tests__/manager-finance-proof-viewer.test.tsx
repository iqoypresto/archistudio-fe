// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ExpenseItem } from "../types/expense.types";
import { ManagerFinanceProofViewer } from "../ManagerFinanceProofViewer";

const mocks = vi.hoisted(() => ({ closeOverlay: vi.fn(async () => undefined) }));

vi.mock("@/workspaces/fields/site-manager/shell/ManagerDialog", () => ({
  ManagerDialog: ({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) => open ? (
    <div role="dialog">
      <button type="button" onClick={() => onOpenChange(false)}>Close overlay</button>
      {children}
    </div>
  ) : null,
  ManagerDialogContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/workspaces/fields/site-manager/shell/use-manager-overlay-back", () => ({
  closeManagerOverlayBeforeNavigation: mocks.closeOverlay,
}));

vi.mock("@/shared/components/ui/dialog", () => ({
  DialogHeader: ({ children }: { children: ReactNode }) => <header>{children}</header>,
  DialogTitle: ({ children }: { children: ReactNode }) => <h2>{children}</h2>,
  DialogDescription: ({ children }: { children: ReactNode }) => <p>{children}</p>,
}));

vi.mock("@/shared/components/files/StoredFileImage", () => ({
  StoredFileImage: ({ contentPath, alt }: { contentPath: string; alt: string }) => <div role="img" aria-label={alt} data-content-path={contentPath} />,
}));

const baseExpense: ExpenseItem = {
  id: "expense-1",
  projectId: "project-1",
  areaId: "area-1",
  supervisorId: "supervisor-1",
  category: "MEAL",
  expenseDate: "2026-12-21T00:00:00.000Z",
  amount: "125000",
  description: "Makan tim lapangan",
  proofStoredFileId: "proof-main",
  proofContentPath: "/files/main.jpg",
  project: { id: "project-1", code: "PRJ-01", name: "Gedung Utama" },
  area: { id: "area-1", code: "A-01", name: "Area Barat" },
  supervisor: { id: "supervisor-1", name: "Bima" },
};

const expenseWithPhotos: ExpenseItem = {
  ...baseExpense,
  proofPhotos: [
    { storedFileId: "proof-1", sortOrder: 0, contentPath: "/files/one.jpg" },
    { storedFileId: "proof-2", sortOrder: 1, contentPath: "/files/two.jpg" },
  ],
};

describe("ManagerFinanceProofViewer", () => {
  beforeEach(() => vi.clearAllMocks());

  it("moves backwards through photos and forwards through transactions", () => {
    const select = vi.fn();
    render(<ManagerFinanceProofViewer items={[expenseWithPhotos, baseExpense]} selection={{ transaction: 0, photo: 1 }} onSelect={select} />);
    fireEvent.click(screen.getByRole("button", { name: /Foto sebelumnya/ }));
    expect(select).toHaveBeenLastCalledWith({ transaction: 0, photo: 0 });
    const stage = screen.getByRole("img").parentElement!;
    fireEvent.touchStart(stage, { touches: [{ clientX: 10, clientY: 10 }] });
    fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 100, clientY: 12 }] });
    expect(select).toHaveBeenLastCalledWith({ transaction: 0, photo: 0 });
    fireEvent.click(screen.getByRole("button", { name: /Transaksi berikutnya/ }));
    expect(select).toHaveBeenLastCalledWith({ transaction: 1, photo: 0 });
  });

  it("ignores vertical, short, multiple-touch and zoomed gestures", () => {
    const select = vi.fn();
    render(<ManagerFinanceProofViewer items={[expenseWithPhotos]} selection={{ transaction: 0, photo: 0 }} onSelect={select} />);
    const stage = screen.getByRole("img").parentElement!;
    for (const end of [{ clientX: 90, clientY: 11 }, { clientX: 10, clientY: 200 }]) {
      fireEvent.touchStart(stage, { touches: [{ clientX: 100, clientY: 10 }] });
      fireEvent.touchEnd(stage, { changedTouches: [end] });
    }
    fireEvent.touchStart(stage, { touches: [{ clientX: 100, clientY: 10 }, { clientX: 110, clientY: 10 }] });
    fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 0, clientY: 10 }] });
    fireEvent.touchStart(stage, { touches: [] });
    fireEvent.touchEnd(stage, { changedTouches: [] });
    fireEvent.click(screen.getByRole("button", { name: "Perbesar foto" }));
    fireEvent.touchStart(stage, { touches: [{ clientX: 100, clientY: 10 }] });
    fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 0, clientY: 10 }] });
    expect(select).not.toHaveBeenCalled();
  });

  it("stays closed when there is no selected or matching transaction", () => {
    const onSelect = vi.fn();
    const { rerender } = render(<ManagerFinanceProofViewer items={[baseExpense]} selection={null} onSelect={onSelect} />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    rerender(<ManagerFinanceProofViewer items={[baseExpense]} selection={{ transaction: 8, photo: 0 }} onSelect={onSelect} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("uses the legacy single-proof fields and disables navigation at both ends", () => {
    render(<ManagerFinanceProofViewer items={[baseExpense]} selection={{ transaction: 0, photo: 0 }} onSelect={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "Bukti Pengeluaran" })).toBeInTheDocument();
    expect(screen.getByText(/Transaksi\s*1\s*dari\s*1\s*pada halaman ini/)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Bukti pengeluaran foto 1" })).toHaveAttribute("data-content-path", "/files/main.jpg");
    expect(screen.getByText(/125\.000/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Foto sebelumnya/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Foto berikutnya/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Transaksi sebelumnya/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Transaksi berikutnya/ })).toBeDisabled();
  });

  it("moves through photos and transactions and selects a photo dot", () => {
    const onSelect = vi.fn();
    const view = render(<ManagerFinanceProofViewer items={[expenseWithPhotos, { ...baseExpense, id: "expense-2" }]} selection={{ transaction: 0, photo: 0 }} onSelect={onSelect} />);

    fireEvent.click(screen.getByRole("button", { name: /Foto berikutnya/ }));
    expect(onSelect).toHaveBeenLastCalledWith({ transaction: 0, photo: 1 });
    fireEvent.click(screen.getByRole("button", { name: "Foto 2" }));
    expect(onSelect).toHaveBeenLastCalledWith({ transaction: 0, photo: 1 });
    view.rerender(<ManagerFinanceProofViewer items={[expenseWithPhotos, { ...baseExpense, id: "expense-2" }]} selection={{ transaction: 1, photo: 0 }} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: /Transaksi sebelumnya/ }));
    expect(onSelect).toHaveBeenLastCalledWith({ transaction: 0, photo: 0 });
    expect(screen.getByRole("button", { name: /Transaksi berikutnya/ })).toBeDisabled();
  });

  it("toggles photo zoom and changes photos on horizontal swipes", () => {
    const onSelect = vi.fn();
    render(<ManagerFinanceProofViewer items={[expenseWithPhotos]} selection={{ transaction: 0, photo: 0 }} onSelect={onSelect} />);

    const zoomButton = screen.getByRole("button", { name: "Perbesar foto" });
    fireEvent.click(zoomButton);
    expect(screen.getByRole("button", { name: "Kecilkan" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Kecilkan" }));

    const stage = screen.getByRole("img", { name: "Bukti pengeluaran foto 1" }).parentElement;
    expect(stage).not.toBeNull();
    fireEvent.touchStart(stage as HTMLElement, { touches: [{ clientX: 150, clientY: 10 }] });
    fireEvent.touchEnd(stage as HTMLElement, { changedTouches: [{ clientX: 70, clientY: 12 }] });
    expect(onSelect).toHaveBeenCalledWith({ transaction: 0, photo: 1 });
  });

  it("waits for overlay cleanup before clearing the selected proof", async () => {
    const onSelect = vi.fn();
    render(<ManagerFinanceProofViewer items={[baseExpense]} selection={{ transaction: 0, photo: 0 }} onSelect={onSelect} />);

    fireEvent.click(screen.getByRole("button", { name: "Close overlay" }));
    expect(mocks.closeOverlay).toHaveBeenCalledOnce();
    await waitFor(() => expect(onSelect).toHaveBeenCalledWith(null));
  });
});
