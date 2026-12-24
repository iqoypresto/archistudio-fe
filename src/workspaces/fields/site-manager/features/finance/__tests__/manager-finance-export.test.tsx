// @vitest-environment jsdom

import type { ReactNode } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ManagerFinanceScope } from "../api/manager-finance.api";
import { ManagerFinanceExport } from "../ManagerFinanceExport";

const mocks = vi.hoisted(() => ({
  exportFinance: vi.fn(),
  closeOverlay: vi.fn(async () => undefined),
  generation: 4,
  getAuthSignal: vi.fn(() => new AbortController().signal),
  createObjectURL: vi.fn(() => "blob:finance-export"),
  revokeObjectURL: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock("@/core/auth/auth-lifecycle", () => ({
  getAuthGeneration: () => mocks.generation,
  getAuthSignal: mocks.getAuthSignal,
}));

vi.mock("@/workspaces/fields/site-manager/features/finance/api/manager-finance.api", () => ({
  managerFinanceApi: { export: mocks.exportFinance },
}));

vi.mock("sonner", () => ({ toast: { error: mocks.toastError } }));

vi.mock("@/workspaces/fields/site-manager/shell/ManagerDialog", () => ({
  ManagerDialog: ({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) => open ? (
    <div role="dialog">
      <button type="button" onClick={() => onOpenChange(false)}>Close export dialog</button>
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

const scope: ManagerFinanceScope = {
  projectId: "project-1",
  weekStart: "2026-12-21",
  areaId: "area-1",
  category: "MEAL",
  page: 2,
  sortBy: "highest",
};

const originalCreateObjectURL = Object.getOwnPropertyDescriptor(URL, "createObjectURL");
const originalRevokeObjectURL = Object.getOwnPropertyDescriptor(URL, "revokeObjectURL");

function stubObjectUrlMethods() {
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: mocks.createObjectURL });
  Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: mocks.revokeObjectURL });
}

function restoreObjectUrlMethods() {
  if (originalCreateObjectURL) Object.defineProperty(URL, "createObjectURL", originalCreateObjectURL);
  else Reflect.deleteProperty(URL, "createObjectURL");
  if (originalRevokeObjectURL) Object.defineProperty(URL, "revokeObjectURL", originalRevokeObjectURL);
  else Reflect.deleteProperty(URL, "revokeObjectURL");
}

describe("ManagerFinanceExport", () => {
  it("uses a readable fallback for non-Error failures", async () => {
    mocks.exportFinance.mockRejectedValueOnce("offline");
    render(<ManagerFinanceExport scope={scope} disabled={false} count={1} />);
    fireEvent.click(screen.getByRole("button", { name: "Ekspor Excel" }));
    fireEvent.click(screen.getByRole("button", { name: "Unduh Excel (.xlsx)" }));
    await waitFor(() => expect(mocks.toastError).toHaveBeenCalledWith("Ekspor gagal. Coba kembali."));
  });

  it("suppresses stale export errors after an account change", async () => {
    let rejectExport: (reason: Error) => void = () => undefined;
    mocks.exportFinance.mockReturnValueOnce(new Promise<Blob>((_resolve, reject) => { rejectExport = reject; }));
    render(<ManagerFinanceExport scope={scope} disabled={false} count={1} />);
    fireEvent.click(screen.getByRole("button", { name: "Ekspor Excel" }));
    fireEvent.click(screen.getByRole("button", { name: "Unduh Excel (.xlsx)" }));
    expect(screen.getByRole("button", { name: "Menyiapkan…" })).toBeDisabled();
    mocks.generation += 1;
    await act(async () => rejectExport(new Error("stale request")));
    await waitFor(() => expect(mocks.exportFinance).toHaveBeenCalledOnce());
    expect(mocks.toastError).not.toHaveBeenCalled();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.generation = 4;
    mocks.exportFinance.mockResolvedValue(new Blob(["xlsx"]));
    stubObjectUrlMethods();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    restoreObjectUrlMethods();
    vi.useRealTimers();
  });

  it("keeps the export dialog closed and blocks the entry point when disabled", () => {
    render(<ManagerFinanceExport scope={scope} disabled project="Gedung Utama" area="Area Barat" count={3} />);

    expect(screen.getByRole("button", { name: "Ekspor Excel" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Ekspor Excel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(mocks.exportFinance).not.toHaveBeenCalled();
  });

  it("summarizes the selected scope and falls back to all areas/categories", () => {
    const { rerender } = render(<ManagerFinanceExport scope={scope} disabled={false} project="Gedung Utama" area="Area Barat" count={3} />);
    fireEvent.click(screen.getByRole("button", { name: "Ekspor Excel" }));

    expect(screen.getByRole("heading", { name: "Ekspor Pengeluaran" })).toBeInTheDocument();
    expect(screen.getByText("21 Des – 27 Des 2026")).toBeInTheDocument();
    expect(screen.getByText("Makan")).toBeInTheDocument();
    expect(screen.getByText("3 transaksi di seluruh halaman")).toBeInTheDocument();

    rerender(<ManagerFinanceExport scope={{ projectId: "project-1", weekStart: scope.weekStart, page: 1 }} disabled={false} count={0} />);
    expect(screen.getByText("Seluruh area berizin")).toBeInTheDocument();
    expect(screen.getByText("Semua kategori")).toBeInTheDocument();
  });

  it("downloads the workbook, names it from the week, and closes after overlay cleanup", async () => {
    const anchorClick = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
    const blob = new Blob(["finance workbook"]);
    mocks.exportFinance.mockResolvedValue(blob);
    render(<ManagerFinanceExport scope={scope} disabled={false} project="Gedung Utama" area="Area Barat" count={3} />);
    fireEvent.click(screen.getByRole("button", { name: "Ekspor Excel" }));
    fireEvent.click(screen.getByRole("button", { name: "Unduh Excel (.xlsx)" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(mocks.exportFinance).toHaveBeenCalledWith(scope, expect.any(AbortSignal));
    expect(mocks.createObjectURL).toHaveBeenCalledWith(blob);
    expect(anchorClick).toHaveBeenCalledOnce();
    const anchor = anchorClick.mock.contexts[0] as HTMLAnchorElement;
    expect(anchor.download).toBe("pengeluaran-sm-2026-12-21.xlsx");
    expect(anchor.href).toContain("blob:finance-export");
    expect(mocks.closeOverlay).toHaveBeenCalledOnce();
    anchorClick.mockRestore();
  });

  it("reports export errors and supports closing the preview without downloading", async () => {
    mocks.exportFinance.mockRejectedValueOnce(new Error("Workbook service failed"));
    const { rerender } = render(<ManagerFinanceExport scope={scope} disabled={false} count={1} />);
    fireEvent.click(screen.getByRole("button", { name: "Ekspor Excel" }));
    fireEvent.click(screen.getByRole("button", { name: "Unduh Excel (.xlsx)" }));
    await waitFor(() => expect(mocks.toastError).toHaveBeenCalledWith("Workbook service failed"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close export dialog" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(mocks.closeOverlay).toHaveBeenCalledOnce();

    rerender(<ManagerFinanceExport scope={scope} disabled count={1} />);
    expect(screen.getByRole("button", { name: "Ekspor Excel" })).toBeDisabled();
  });

  it("ignores an export result from an older auth generation", async () => {
    let resolveExport: (blob: Blob) => void = () => undefined;
    mocks.exportFinance.mockReturnValueOnce(new Promise<Blob>((resolve) => { resolveExport = resolve; }));
    const anchorClick = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
    render(<ManagerFinanceExport scope={scope} disabled={false} count={1} />);
    fireEvent.click(screen.getByRole("button", { name: "Ekspor Excel" }));
    fireEvent.click(screen.getByRole("button", { name: "Unduh Excel (.xlsx)" }));
    mocks.generation += 1;
    resolveExport(new Blob(["stale workbook"]));

    await waitFor(() => expect(mocks.exportFinance).toHaveBeenCalledOnce());
    expect(anchorClick).not.toHaveBeenCalled();
    expect(mocks.closeOverlay).not.toHaveBeenCalled();
    expect(mocks.toastError).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    anchorClick.mockRestore();
  });
});
