// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ManagerProjectFilterDrawer } from "../ManagerProjectFilterDrawer";
import { ManagerReportTypeFilterDrawer } from "../ManagerReportTypeFilterDrawer";

const mocks = vi.hoisted(() => ({
  open: false,
  setOpen: null as ((open: boolean) => void) | null,
  closeOverlay: vi.fn<() => Promise<void>>(),
}));

vi.mock("@/shared/components/ui/drawer", () => ({
  Drawer: ({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) => {
    mocks.open = open;
    mocks.setOpen = onOpenChange;
    return <>{children}</>;
  },
  DrawerTrigger: ({ children, "aria-label": label, "data-filter-active": active }: {
    children?: ReactNode;
    "aria-label": string;
    "data-filter-active"?: boolean;
  }) => <button type="button" aria-label={label} data-filter-active={active} onClick={() => mocks.setOpen?.(true)}>{children}</button>,
  DrawerContent: ({ children }: { children: ReactNode }) => mocks.open ? <div role="dialog">{children}</div> : null,
  DrawerClose: ({ children, "aria-label": label }: { children?: ReactNode; "aria-label": string }) => (
    <button type="button" aria-label={label} onClick={() => mocks.setOpen?.(false)}>{children}</button>
  ),
  DrawerDescription: ({ children }: { children: ReactNode }) => <p>{children}</p>,
  DrawerTitle: ({ children }: { children: ReactNode }) => <h2>{children}</h2>,
}));

vi.mock("@/workspaces/fields/site-manager/shell/use-manager-overlay-back", () => ({
  useManagerOverlayBack: vi.fn(),
  closeManagerOverlayBeforeNavigation: () => mocks.closeOverlay(),
}));

const projects = [
  { id: "project-1", name: "Villa Melati" },
  { id: "project-2", name: "Gedung Utama" },
];

describe("ManagerProjectFilterDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.open = false;
    mocks.setOpen = null;
    mocks.closeOverlay.mockResolvedValue(undefined);
  });

  it("opens with its context, leaves unchanged choice alone, and selects or resets projects", async () => {
    const onChange = vi.fn();
    render(
      <ManagerProjectFilterDrawer
        projects={projects}
        projectId="project-1"
        onChange={onChange}
        loading={false}
        failed={false}
        onRetry={vi.fn()}
        context="history"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Filter project: Villa Melati" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Pilih project untuk melihat riwayat laporan rutin dan mendesak.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Villa Melati" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Villa Melati" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Filter project: Villa Melati" }));
    fireEvent.click(screen.getByRole("button", { name: "Gedung Utama" }));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("project-2"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Filter project: Villa Melati" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset Project" }));
    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith(undefined));
  });

  it("shows project loading and error states and forwards retry", () => {
    const onRetry = vi.fn();
    render(<ManagerProjectFilterDrawer projects={[]} onChange={vi.fn()} loading failed onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Filter project: Semua Project" }));

    expect(screen.getByRole("status")).toHaveTextContent("Memuat daftar project");
    expect(screen.getByRole("alert")).toHaveTextContent("Daftar project gagal dimuat.");
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("disables project choices and reset while a selection is pending", async () => {
    let resolveClose!: () => void;
    mocks.closeOverlay.mockImplementation(() => new Promise<void>((resolve) => { resolveClose = resolve; }));
    const onChange = vi.fn();
    render(<ManagerProjectFilterDrawer projects={projects} projectId="project-1" onChange={onChange} loading={false} failed={false} onRetry={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Filter project: Villa Melati" }));
    fireEvent.click(screen.getByRole("button", { name: "Gedung Utama" }));

    expect(screen.getByRole("button", { name: "Gedung Utama" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Reset Project" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Villa Melati" }));
    expect(onChange).not.toHaveBeenCalled();

    resolveClose();
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("project-2"));
  });
});

describe("ManagerReportTypeFilterDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.open = false;
    mocks.setOpen = null;
    mocks.closeOverlay.mockResolvedValue(undefined);
  });

  it("opens, avoids callbacks for an unchanged type, selects and resets the filter", async () => {
    const onChange = vi.fn();
    render(<ManagerReportTypeFilterDrawer type="WEEKLY" onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Filter jenis laporan: Rutin" }));
    expect(screen.getByRole("heading", { name: "Filter Jenis Laporan" })).toBeInTheDocument();
    expect(screen.getByText("Pilih jenis laporan yang ingin ditampilkan pada riwayat.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Rutin" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Rutin" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Filter jenis laporan: Rutin" }));
    fireEvent.click(screen.getByRole("button", { name: "Mendesak" }));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("URGENT"));

    fireEvent.click(screen.getByRole("button", { name: "Filter jenis laporan: Rutin" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset Jenis Laporan" }));
    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith(undefined));
  });

  it("disables type choices and reset while a selection is pending", async () => {
    let resolveClose!: () => void;
    mocks.closeOverlay.mockImplementation(() => new Promise<void>((resolve) => { resolveClose = resolve; }));
    const onChange = vi.fn();
    render(<ManagerReportTypeFilterDrawer type="WEEKLY" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Filter jenis laporan: Rutin" }));
    fireEvent.click(screen.getByRole("button", { name: "Mendesak" }));

    expect(screen.getByRole("button", { name: "Mendesak" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Reset Jenis Laporan" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Rutin" }));
    expect(onChange).not.toHaveBeenCalled();
    resolveClose();
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("URGENT"));
  });
});
