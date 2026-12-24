// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ManagerSupervisorFilters } from "../ManagerSupervisorFilters";

const mocks = vi.hoisted(() => ({ open: false, setOpen: null as ((open: boolean) => void) | null, closeOverlay: vi.fn<() => Promise<void>>() }));
vi.mock("@/shared/components/ui/drawer", () => ({
  Drawer: ({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) => { mocks.open = open; mocks.setOpen = onOpenChange; return <>{children}</>; },
  DrawerTrigger: ({ children, onClick, "aria-label": label, "data-filter-active": active }: { children?: ReactNode; onClick?: () => void; "aria-label"?: string; "data-filter-active"?: boolean }) => <button type="button" aria-label={label} data-filter-active={active} onClick={() => { onClick?.(); mocks.setOpen?.(true); }}>{children}</button>,
  DrawerContent: ({ children }: { children: ReactNode }) => mocks.open ? <div role="dialog">{children}</div> : null,
  DrawerClose: ({ children, "aria-label": label }: { children?: ReactNode; "aria-label": string }) => <button type="button" aria-label={label} onClick={() => mocks.setOpen?.(false)}>{children}</button>,
  DrawerDescription: ({ children }: { children: ReactNode }) => <p>{children}</p>,
  DrawerTitle: ({ children }: { children: ReactNode }) => <h2>{children}</h2>,
}));
vi.mock("@/workspaces/fields/site-manager/shell/use-manager-overlay-back", () => ({ useManagerOverlayBack: vi.fn(), closeManagerOverlayBeforeNavigation: () => mocks.closeOverlay() }));

const areas = [{ id: "area-1", name: "Area Barat", project: { code: "P-1" } }, { id: "area-2", name: "Area Timur", project: { code: "P-2" } }];

describe("ManagerSupervisorFilters", () => {
  beforeEach(() => { vi.clearAllMocks(); mocks.open = false; mocks.setOpen = null; mocks.closeOverlay.mockResolvedValue(undefined); });

  it("opens the area drawer, shows loading or empty states, selects an area and resets it", async () => {
    const onChange = vi.fn();
    const { rerender } = render(<ManagerSupervisorFilters areas={[]} onChange={onChange} loading />);
    fireEvent.click(screen.getByRole("button", { name: "Filter area laporan Supervisor" }));
    expect(screen.getByRole("heading", { name: "Filter Area" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Memuat daftar area");
    rerender(<ManagerSupervisorFilters areas={[]} onChange={onChange} />);
    expect(screen.getByText("Belum ada area kelolaan yang tersedia.")).toBeInTheDocument();

    rerender(<ManagerSupervisorFilters areas={areas} areaId="missing" onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Filter area laporan Supervisor" })).toHaveTextContent("Area tidak tersedia");
    fireEvent.click(screen.getByRole("button", { name: "Semua Area" }));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith({ areaId: undefined }));
    fireEvent.click(screen.getByRole("button", { name: "Filter area laporan Supervisor" }));
    fireEvent.click(screen.getByRole("button", { name: /Area Timur/ }));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith({ areaId: "area-2" }));

    fireEvent.click(screen.getByRole("button", { name: "Filter area laporan Supervisor" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset Area" }));
    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith({ areaId: undefined }));
  });

  it("applies and resets a date filter", async () => {
    const onChange = vi.fn();
    render(<ManagerSupervisorFilters areas={areas} reportDate="2026-12-23" onChange={onChange} />);
    expect(screen.getByRole("button", { name: /23 Des 2026/ })).toHaveTextContent("23 Des 2026");
    fireEvent.click(screen.getByRole("button", { name: /23 Des 2026/ }));
    expect(screen.getByRole("heading", { name: "Filter Tanggal Laporan" })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Tanggal laporan"), { target: { value: "2026-12-24" } });
    fireEvent.click(screen.getByRole("button", { name: "Terapkan" }));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith({ reportDate: "2026-12-24" }));

    fireEvent.click(screen.getByRole("button", { name: /23 Des 2026/ }));
    fireEvent.click(screen.getByRole("button", { name: "Reset Tanggal" }));
    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith({ reportDate: undefined }));
  });

  it("submits an empty date as an undefined filter and starts with reset disabled", async () => {
    const onChange = vi.fn();
    render(<ManagerSupervisorFilters areas={areas} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Filter Tanggal" }));
    expect(screen.getByRole("button", { name: "Reset Tanggal" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Terapkan" }));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith({ reportDate: undefined }));
  });

  it("disables area/date controls while the drawer is closing", async () => {
    let resolveClose!: () => void;
    mocks.closeOverlay.mockImplementation(() => new Promise<void>(resolve => { resolveClose = resolve; }));
    const onChange = vi.fn();
    render(<ManagerSupervisorFilters areas={areas} areaId="area-1" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Filter area laporan Supervisor" }));
    fireEvent.click(screen.getByRole("button", { name: /Area Timur/ }));
    expect(screen.getByRole("button", { name: /Area Timur/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Reset Area" })).toBeDisabled();
    resolveClose();
    await waitFor(() => expect(onChange).toHaveBeenCalledWith({ areaId: "area-2" }));
  });
});
