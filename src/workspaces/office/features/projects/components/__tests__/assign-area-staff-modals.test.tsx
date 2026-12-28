// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AreaListItem } from "@/workspaces/office/features/projects/types/area.types";
import { AssignSupervisorModal } from "../AssignSupervisorModal";
import { AssignSiteManagerModal } from "../AssignSiteManagerModal";

const mocks = vi.hoisted(() => ({ usersQuery: vi.fn() }));

vi.mock("@/workspaces/office/features/members/hooks/user.hooks", () => ({ useUsersQuery: mocks.usersQuery }));
vi.mock("@/shared/lib/formatters", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/shared/lib/formatters")>(),
  getTodayInJakarta: () => "2026-12-23",
  formatIdDate: () => "20 Des 2026",
}));
vi.mock("@/shared/components/ui/dialog", () => ({
  Dialog: ({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) => open ? (
    <div>{children}<button type="button" aria-label="Dismiss assignment" onClick={() => onOpenChange(false)}>Dismiss</button></div>
  ) : null,
  DialogContent: ({ children }: { children: ReactNode }) => <section role="dialog">{children}</section>,
  DialogDescription: ({ children }: { children: ReactNode }) => <p>{children}</p>,
  DialogFooter: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  DialogHeader: ({ children }: { children: ReactNode }) => <header>{children}</header>,
  DialogTitle: ({ children }: { children: ReactNode }) => <h2>{children}</h2>,
}));
vi.mock("@/shared/components/ui/select", async () => {
  const React = await import("react");
  const SelectContext = React.createContext<{ onValueChange: (value: string | null) => void; disabled: boolean }>({ onValueChange: () => undefined, disabled: false });
  const Select = ({ children, onValueChange, disabled = false }: { children: ReactNode; onValueChange: (value: string | null) => void; disabled?: boolean }) => (
    <SelectContext.Provider value={{ onValueChange, disabled }}>{children}</SelectContext.Provider>
  );
  const SelectItem = ({ value, children }: { value: string; children: ReactNode }) => {
    const select = React.useContext(SelectContext);
    return <button type="button" role="option" aria-selected={false} disabled={select.disabled} onClick={() => select.onValueChange(value)}>{children}</button>;
  };
  return {
    Select,
    SelectTrigger: ({ children }: { id?: string; children: ReactNode }) => <div>{children}</div>,
    SelectValue: ({ children, placeholder }: { children?: ReactNode; placeholder?: string }) => <span>{children ?? placeholder}</span>,
    SelectContent: ({ children }: { children: ReactNode }) => <div role="listbox">{children}</div>,
    SelectItem,
  };
});
vi.mock("@/shared/components/ui/ModalContextStrip", () => ({
  ModalContextStrip: ({ title }: { title: string }) => <div>Current assignment: {title}</div>,
  ModalNoteBox: ({ children }: { children: ReactNode }) => <aside>{children}</aside>,
}));

const supervisor = { id: "supervisor-1", name: "Sari Supervisor", username: "sari", phone: "08111", jobTitle: "Supervisor", role: "SUPERVISOR" as const, isActive: true };
const supervisor2 = { id: "supervisor-2", name: "Budi Supervisor", username: "budi", phone: "08222", jobTitle: "Supervisor", role: "SUPERVISOR" as const, isActive: true };
const siteManager = { id: "manager-1", name: "Dewi Manager", username: "dewi", phone: "08333", jobTitle: "Site Manager", role: "SITE_MANAGER" as const, isActive: true };
const siteManager2 = { id: "manager-2", name: "Raka Manager", username: "raka", phone: "08444", jobTitle: "Site Manager", role: "SITE_MANAGER" as const, isActive: true };
const baseArea: AreaListItem = { id: "area-1", projectId: "project-1", code: "A-01", name: "North Wing", createdAt: "2026-01-01", updatedAt: "2026-01-01" };

function setUsers(data: unknown[], overrides: Record<string, unknown> = {}) {
  mocks.usersQuery.mockReturnValue({ data: { data }, isLoading: false, isError: false, refetch: vi.fn(), ...overrides });
}

describe("AssignSupervisorModal and AssignSiteManagerModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setUsers([supervisor, supervisor2, siteManager, siteManager2]);
  });

  it("keeps a closed supervisor modal hidden and enables the user query only while open", () => {
    render(<AssignSupervisorModal isOpen={false} onClose={vi.fn()} targetArea={baseArea} onSubmit={vi.fn()} isSubmitting={false} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(mocks.usersQuery).toHaveBeenCalledWith(
      { isActive: true, role: "SUPERVISOR", unassignedOnly: true, availableFrom: "2026-12-23", pageSize: 100 },
      { enabled: false },
    );
  });

  it("excludes the current supervisor and submits an eligible replacement", async () => {
    const area: AreaListItem = { ...baseArea, activeAssignment: { id: "assignment-1", supervisorId: supervisor.id, startDate: "2026-12-20", endDate: null, supervisor } };
    const onClose = vi.fn();
    const onSubmit = vi.fn();
    render(<AssignSupervisorModal isOpen onClose={onClose} targetArea={area} onSubmit={onSubmit} isSubmitting={false} />);
    expect(screen.getByRole("heading", { name: "Ganti Pengawas Area" })).toBeInTheDocument();
    expect(screen.getByText("Current assignment: Sari Supervisor")).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Sari Supervisor" })).not.toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Budi Supervisor" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("option", { name: "Budi Supervisor" }));
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi Penugasan" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith("area-1", { supervisorId: "supervisor-2", effectiveStartDate: "2026-12-23" }));
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("validates supervisor and effective date before submit", async () => {
    const onSubmit = vi.fn();
    render(<AssignSupervisorModal isOpen onClose={vi.fn()} targetArea={baseArea} onSubmit={onSubmit} isSubmitting={false} />);
    fireEvent.change(screen.getByLabelText("Tanggal Efektif Bertugas"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi Penugasan" }));
    expect(await screen.findByText("Pilih supervisor aktif.")).toBeInTheDocument();
    expect(screen.getByText("Format tanggal efektif harus YYYY-MM-DD.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("shows empty and error candidate states with a retry action for supervisors", () => {
    setUsers([supervisor]);
    const area: AreaListItem = { ...baseArea, activeAssignment: { id: "assignment-1", supervisorId: supervisor.id, startDate: "2026-12-20", endDate: null, supervisor } };
    const view = render(<AssignSupervisorModal isOpen onClose={vi.fn()} targetArea={area} onSubmit={vi.fn()} isSubmitting={false} />);
    expect(screen.getByText("Tidak ada kandidat supervisor aktif lain yang tersedia.")).toBeInTheDocument();
    const refetch = vi.fn();
    mocks.usersQuery.mockReturnValue({ data: undefined, isLoading: false, isError: true, refetch });
    view.rerender(<AssignSupervisorModal isOpen onClose={vi.fn()} targetArea={area} onSubmit={vi.fn()} isSubmitting={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(screen.getByText("Gagal memuat daftar supervisor.")).toBeInTheDocument();
    expect(refetch).toHaveBeenCalledOnce();
  });

  it("filters the current site manager and submits a new assignment", async () => {
    const area: AreaListItem = { ...baseArea, activeSiteManagerAssignment: { id: "site-assignment", siteManagerId: siteManager.id, startDate: "2026-12-20", endDate: null, siteManager: { id: siteManager.id, name: siteManager.name } } };
    const onClose = vi.fn();
    const onSubmit = vi.fn();
    render(<AssignSiteManagerModal isOpen onClose={onClose} area={area} onSubmit={onSubmit} isSubmitting={false} />);
    expect(screen.getByRole("heading", { name: "Ganti Site Manager Area" })).toBeInTheDocument();
    expect(screen.queryByText("Site Manager dapat mengelola beberapa area sekaligus.")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Informasi Site Manager" }));
    expect(screen.getByText("Site Manager dapat mengelola beberapa area sekaligus.")).toBeInTheDocument();
    expect(screen.getByText("Dewi Manager")).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Dewi Manager" })).not.toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Raka Manager" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("option", { name: "Raka Manager" }));
    fireEvent.click(screen.getByRole("button", { name: "Simpan Penugasan" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith("area-1", { siteManagerId: "manager-2", effectiveStartDate: "2026-12-23" }));
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("validates site manager and start date and guards dialog close while submitting", async () => {
    const onClose = vi.fn();
    const onSubmit = vi.fn();
    const view = render(<AssignSiteManagerModal isOpen onClose={onClose} area={baseArea} onSubmit={onSubmit} isSubmitting={false} />);
    fireEvent.change(screen.getByLabelText("Tanggal Mulai"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Penugasan" }));
    expect(await screen.findByText("Pilih Site Manager.")).toBeInTheDocument();
    expect(screen.getByText("Tanggal mulai wajib diisi.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    view.rerender(<AssignSiteManagerModal isOpen onClose={onClose} area={baseArea} onSubmit={onSubmit} isSubmitting />);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss assignment" }));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("disables Site Manager submission when no alternative exists and retries a failed query", () => {
    const area: AreaListItem = { ...baseArea, activeSiteManagerAssignment: { id: "site-assignment", siteManagerId: siteManager.id, startDate: "2026-12-20", endDate: null, siteManager: { id: siteManager.id, name: siteManager.name } } };
    setUsers([siteManager]);
    const view = render(<AssignSiteManagerModal isOpen onClose={vi.fn()} area={area} onSubmit={vi.fn()} isSubmitting={false} />);
    expect(screen.getByText("Tidak ada kandidat Site Manager aktif lain yang tersedia untuk ditugaskan.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Simpan Penugasan" })).toBeDisabled();

    const refetch = vi.fn();
    mocks.usersQuery.mockReturnValue({ data: undefined, isLoading: false, isError: true, refetch });
    view.rerender(<AssignSiteManagerModal isOpen onClose={vi.fn()} area={baseArea} onSubmit={vi.fn()} isSubmitting={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(screen.getByText("Gagal memuat daftar Site Manager.")).toBeInTheDocument();
    expect(refetch).toHaveBeenCalledOnce();
  });
});
