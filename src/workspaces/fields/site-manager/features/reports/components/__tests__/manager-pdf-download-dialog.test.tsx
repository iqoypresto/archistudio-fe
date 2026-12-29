// @vitest-environment jsdom
import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ManagerPdfDownloadDialog } from "../ManagerPdfDownloadDialog";
import { ManagerPdfDownloadVisual } from "../ManagerPdfDownloadVisual";
import type { ManagerPdfTransfer } from "../../api/manager-pdf.api";
const state = vi.hoisted(() => ({ reduced: false }));
vi.mock("motion/react", () => ({
  useReducedMotion: () => state.reduced,
  AnimatePresence: ({ children }: { children: ReactNode }) => children,
  MotionConfig: ({ children }: { children: ReactNode }) => children,
  motion: {
    div: ({ children, className }: { children: ReactNode; className?: string }) => <div className={className}>{children}</div>,
    button: ({ children, onClick, ...props }: { children: ReactNode; onClick: () => void; "aria-label": string }) => <button onClick={onClick} aria-label={props["aria-label"]}>{children}</button>,
    path: ({ d }: { d: string }) => <path d={d} />,
    g: ({ children }: { children: ReactNode }) => <g>{children}</g>,
  },
}));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerDialog", () => ({
  ManagerDialog: ({ children, open, onOpenChange }: { children: ReactNode; open: boolean; onOpenChange: (open: boolean) => void }) => open ? <section role="dialog">{children}<button onClick={() => onOpenChange(false)}>Close overlay</button></section> : null,
  ManagerDialogContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/shared/components/ui/dialog", () => ({
  DialogHeader: ({ children }: { children: ReactNode }) => <header>{children}</header>,
  DialogFooter: ({ children }: { children: ReactNode }) => <footer>{children}</footer>,
  DialogTitle: ({ children }: { children: ReactNode }) => <h2>{children}</h2>,
  DialogDescription: ({ children }: { children: ReactNode }) => <p>{children}</p>,
}));
const empty: ManagerPdfTransfer = { loaded: 0, total: null, percentage: null };
describe("Manager PDF download dialog", () => {
  it.each([false, true])("renders document phases with reduced motion %s", (reduced) => {
    state.reduced = reduced;
    const { container, rerender } = render(<ManagerPdfDownloadVisual state="confirm" transfer={empty} onComplete={() => {}} />);
    expect(container.querySelector(".manager-pdf-document-confirm")).not.toBeNull();
    rerender(<ManagerPdfDownloadVisual state="pending" transfer={empty} onComplete={() => {}} />);
    expect(container.querySelector(".manager-pdf-document-wait")).not.toBeNull();
    rerender(<ManagerPdfDownloadVisual state="pending" transfer={{ loaded: 50, total: 100, percentage: 50 }} onComplete={() => {}} />);
    expect(container.querySelector(".manager-pdf-document-wait")).toBeNull();
    rerender(<ManagerPdfDownloadVisual state="error" transfer={{ loaded: 50, total: 100, percentage: 50 }} onComplete={() => {}} />);
    expect(container.querySelector(".manager-pdf-document-error")).not.toBeNull();
  });
  it("confirms a download and allows cancelling or closing the overlay", () => {
    const close = vi.fn(), download = vi.fn();
    render(<ManagerPdfDownloadDialog open state="confirm" transfer={empty} error={null} reportLabel="Area A" onClose={close} onDownload={download} />);
    expect(screen.getByRole("heading", { name: "Unduh PDF?" })).toBeVisible();
    expect(screen.getByText("Area A")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Unduh PDF" }));
    expect(download).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    fireEvent.click(screen.getByRole("button", { name: "Close overlay" }));
    expect(close).toHaveBeenCalledTimes(2);
  });
  it.each([
    [{ loaded: 0, total: null, percentage: null }, "Menyiapkan PDF", null],
    [{ loaded: 512, total: null, percentage: null }, "Mengunduh PDF", "512 B terunduh"],
    [{ loaded: 1024, total: 2048, percentage: 50 }, "Mengunduh PDF", "1 KB dari 2 KB"],
    [{ loaded: 1048576, total: 2097152, percentage: 50 }, "Mengunduh PDF", "1 MB dari 2 MB"],
  ] as const)("shows preparation or byte progress %j", (transfer, title, progress) => {
    state.reduced = true;
    render(<ManagerPdfDownloadDialog open state="pending" transfer={transfer} error={null} reportLabel="Area A" onClose={() => {}} onDownload={() => {}} />);
    expect(screen.getByRole("heading", { name: title })).toBeVisible();
    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
    if (progress) {
      expect(screen.getByText(progress)).toBeVisible();
      const bar = screen.getByRole("progressbar", { name: "Penerimaan PDF" });
      if (transfer.percentage === null) expect(bar).not.toHaveAttribute("aria-valuenow");
      else expect(bar).toHaveAttribute("aria-valuenow", "50");
    } else expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });
  it("shows explicit and fallback errors with retry", () => {
    const retry = vi.fn();
    const props = { open: true, state: "error" as const, transfer: empty, reportLabel: "Area A", onClose: vi.fn(), onDownload: retry };
    const { rerender } = render(<ManagerPdfDownloadDialog {...props} error="Connection failed" />);
    expect(screen.getByText("Connection failed")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(retry).toHaveBeenCalledOnce();
    rerender(<ManagerPdfDownloadDialog {...props} error={null} />);
    expect(screen.getByText("Silakan coba kembali setelah koneksi tersedia.")).toBeVisible();
  });
  it.each([false, true])("finishes with a close action under reduced motion %s", (reduced) => {
    state.reduced = reduced;
    const close = vi.fn();
    render(<ManagerPdfDownloadDialog open state="ready" transfer={{ loaded: 100, total: 100, percentage: 100 }} error={null} reportLabel="Area A" onClose={close} onDownload={() => {}} />);
    expect(screen.getByRole("heading", { name: "PDF Siap" })).toBeVisible();
    expect(screen.queryByText("Area A")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Selesai, tutup unduhan PDF" }));
    expect(close).toHaveBeenCalledOnce();
  });
});
