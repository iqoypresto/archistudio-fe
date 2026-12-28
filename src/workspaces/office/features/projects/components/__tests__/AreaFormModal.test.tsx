// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AreaListItem, CreateAreaPayload, UpdateAreaPayload } from "@/workspaces/office/features/projects/types/area.types";
import { AreaFormModal } from "../AreaFormModal";

const mocks = vi.hoisted(() => ({
  siteManagersQuery: {} as Record<string, unknown>,
  supervisorsQuery: {} as Record<string, unknown>,
  userQueryCalls: [] as unknown[][],
}));

vi.mock("@/workspaces/office/features/members/hooks/user.hooks", () => ({
  useUsersQuery: (params: { role?: string }, options?: unknown) => {
    mocks.userQueryCalls.push([params, options]);
    return params.role === "SITE_MANAGER" ? mocks.siteManagersQuery : mocks.supervisorsQuery;
  },
}));

vi.mock("@/shared/components/ui/select", async () => {
  const React = await import("react");
  const SelectContext = React.createContext<{
    onValueChange: (value: string | null) => void;
    disabled?: boolean;
    value: string;
  }>({ onValueChange: () => undefined, value: "" });
  return {
    Select: ({ value, disabled, onValueChange, children }: {
      value: string;
      disabled?: boolean;
      onValueChange: (value: string | null) => void;
      children: ReactNode;
    }) => (
      <SelectContext.Provider value={{ value, disabled, onValueChange }}>
        <div>{children}</div>
      </SelectContext.Provider>
    ),
    SelectTrigger: ({ id, "aria-labelledby": ariaLabelledBy, children }: { id?: string; "aria-labelledby"?: string; children: ReactNode }) => (
      <button type="button" id={id} aria-labelledby={ariaLabelledBy} aria-haspopup="listbox">{children}</button>
    ),
    SelectValue: ({ children, placeholder }: { children?: ReactNode; placeholder?: string }) => (
      <span>{children ?? placeholder}</span>
    ),
    SelectContent: ({ children }: { children: ReactNode }) => <div role="listbox">{children}</div>,
    SelectItem: ({ value, children }: { value: string; children: ReactNode }) => {
      const ctx = React.useContext(SelectContext);
      return (
        <button type="button" role="option" aria-selected={ctx.value === value} disabled={ctx.disabled} onClick={() => ctx.onValueChange(value)}>
          {children}
        </button>
      );
    },
  };
});

const area: AreaListItem = {
  id: "area-1",
  projectId: "project-1",
  code: "AR-01",
  name: "Area Utama",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

function renderModal(overrides: Partial<Parameters<typeof AreaFormModal>[0]> = {}) {
  const onClose = vi.fn();
  const onSubmitCreate = vi.fn<(data: CreateAreaPayload) => void>();
  const onSubmitUpdate = vi.fn<(id: string, data: UpdateAreaPayload) => void>();
  const props = { isOpen: true, onClose, areaToEdit: null, onSubmitCreate, onSubmitUpdate, isSubmitting: false, ...overrides };
  return { ...render(<AreaFormModal {...props} />), onClose, onSubmitCreate, onSubmitUpdate };
}

describe("AreaFormModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.userQueryCalls = [];
    mocks.siteManagersQuery = {
      data: { data: [{ id: "sm-1", name: "Dayat", username: "dayat", jobTitle: "Site Manager", phone: "0812000001" }] },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    };
    mocks.supervisorsQuery = {
      data: { data: [
        { id: "supervisor-1", name: "Dina", username: "dina", jobTitle: "Supervisor", phone: "0812345678" },
        { id: "supervisor-2", name: "Raka", username: "raka", jobTitle: "Supervisor", phone: "0812345679" },
      ] },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    };
  });

  it("opens create form with empty manual selections ordered Site Manager above Supervisor and shows names only", () => {
    const onClose = vi.fn();
    const view = renderModal({ isOpen: false, onClose });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    view.rerender(<AreaFormModal isOpen onClose={onClose} areaToEdit={null} onSubmitCreate={vi.fn()} onSubmitUpdate={vi.fn()} isSubmitting={false} />);
    expect(screen.getByRole("heading", { name: "Tambah Area Baru" })).toBeInTheDocument();
    const smLabel = screen.getByText("Site Manager");
    const spvLabel = screen.getByText("Supervisor Aktif");
    expect(smLabel.tagName).toBe("SPAN");
    expect(spvLabel.tagName).toBe("SPAN");
    expect(smLabel.compareDocumentPosition(spvLabel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    expect(screen.getByText("Pilih Site Manager")).toBeInTheDocument();
    expect(screen.getByText("Pilih supervisor aktif")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Dayat" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Dina" })).toBeInTheDocument();
    expect(screen.queryByText(/@dayat|@dina/)).not.toBeInTheDocument();
    expect(screen.queryByText(/· Supervisor/)).not.toBeInTheDocument();
    expect(mocks.userQueryCalls.some(([p, o]) => (p as { role: string }).role === "SITE_MANAGER" && (o as { enabled: boolean }).enabled === true)).toBe(true);
    expect(mocks.userQueryCalls.some(([p, o]) =>
      (p as { role: string; unassignedOnly?: boolean; availableFrom?: string }).role === "SUPERVISOR" &&
      (p as { unassignedOnly?: boolean }).unassignedOnly === true &&
      Boolean((p as { availableFrom?: string }).availableFrom) &&
      (o as { enabled: boolean }).enabled === true,
    )).toBe(true);
  });

  it("validates create fields including required Site Manager & Supervisor and submits normalized payload", async () => {
    const { onSubmitCreate } = renderModal();
    fireEvent.change(screen.getByLabelText("Kode Area"), { target: { value: "Bad Code" } });
    fireEvent.click(screen.getByRole("button", { name: "Tambah Area" }));
    expect(await screen.findByText("Kode area hanya boleh huruf, angka, strip, atau underscore.")).toBeInTheDocument();
    expect(screen.getByText("Nama area wajib diisi.")).toBeInTheDocument();
    expect(onSubmitCreate).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Kode Area"), { target: { value: " ar-02 " } });
    fireEvent.change(screen.getByLabelText("Nama Area"), { target: { value: " Area Gudang " } });
    fireEvent.click(screen.getByRole("button", { name: "Tambah Area" }));
    expect(await screen.findByText("Pilih Site Manager awal untuk area ini.")).toBeInTheDocument();
    expect(screen.getByText("Pilih supervisor awal untuk area ini.")).toBeInTheDocument();
    expect(onSubmitCreate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("option", { name: "Dayat" }));
    fireEvent.click(screen.getByRole("option", { name: "Raka" }));
    fireEvent.change(screen.getByLabelText("Tanggal Mulai Penugasan"), { target: { value: "2026-12-15" } });
    fireEvent.click(screen.getByRole("button", { name: "Tambah Area" }));

    await waitFor(() => expect(onSubmitCreate).toHaveBeenCalledWith({
      code: "AR-02",
      name: "Area Gudang",
      initialSiteManagerId: "sm-1",
      initialSupervisorId: "supervisor-2",
      startDate: "2026-12-15",
    }));
  });

  it("shows only editable project-area fields in edit mode and disables staff queries", async () => {
    const { onSubmitUpdate } = renderModal({ areaToEdit: area });
    expect(screen.getByRole("heading", { name: "Ubah Data Area" })).toBeInTheDocument();
    expect(screen.queryByText("Site Manager")).not.toBeInTheDocument();
    expect(screen.queryByText("Supervisor Aktif")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Tanggal Mulai Penugasan")).not.toBeInTheDocument();
    expect(mocks.userQueryCalls.every(([, o]) => (o as { enabled: boolean }).enabled === false)).toBe(true);

    fireEvent.change(screen.getByLabelText("Kode Area"), { target: { value: "ar-10" } });
    fireEvent.change(screen.getByLabelText("Nama Area"), { target: { value: "Area Kolam" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Perubahan" }));
    await waitFor(() => expect(onSubmitUpdate).toHaveBeenCalledWith("area-1", { code: "AR-10", name: "Area Kolam" }));
  });

  it("shows empty, error retry, and loading states and disables submit while unavailable", () => {
    const refetchSm = vi.fn();
    mocks.siteManagersQuery = { data: undefined, isLoading: false, isError: true, refetch: refetchSm };
    mocks.supervisorsQuery = { data: { data: [] }, isLoading: false, isError: false, refetch: vi.fn() };
    const view = renderModal();
    expect(screen.getByText("Gagal memuat daftar Site Manager.")).toBeInTheDocument();
    expect(screen.getByText("Semua supervisor aktif sudah ditugaskan ke area lain.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tambah Area" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(refetchSm).toHaveBeenCalledOnce();

    mocks.siteManagersQuery = { data: undefined, isLoading: true, isError: false, refetch: vi.fn() };
    view.rerender(<AreaFormModal isOpen onClose={vi.fn()} areaToEdit={null} onSubmitCreate={vi.fn()} onSubmitUpdate={vi.fn()} isSubmitting={false} />);
    expect(screen.getByText("Memuat Site Manager...")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tambah Area" })).toBeDisabled();
  });

  it("shows role rules inside info popovers instead of below the dropdowns", () => {
    renderModal();
    expect(screen.queryByText("Site Manager dapat mengelola beberapa area sekaligus.")).not.toBeInTheDocument();
    expect(screen.queryByText("Setiap supervisor hanya dapat memegang satu area aktif pada satu waktu.")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Informasi Site Manager" }));
    expect(screen.getByText("Site Manager dapat mengelola beberapa area sekaligus.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Informasi Supervisor Aktif" }));
    expect(screen.getByText("Setiap supervisor hanya dapat memegang satu area aktif pada satu waktu.")).toBeInTheDocument();
  });
});
