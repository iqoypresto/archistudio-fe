// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AreaListItem, CreateAreaPayload, UpdateAreaPayload } from "@/workspaces/office/features/projects/types/area.types";
import { AreaFormModal } from "../AreaFormModal";

const mocks = vi.hoisted(() => ({
  usersQueryResult: {} as Record<string, unknown>,
  userQueryCalls: [] as unknown[][],
}));

vi.mock("@/workspaces/office/features/members/hooks/user.hooks", () => ({
  useUsersQuery: (...args: unknown[]) => {
    mocks.userQueryCalls.push(args);
    return mocks.usersQueryResult;
  },
}));

vi.mock("@/shared/components/ui/select", () => ({
  Select: ({ value, disabled, onValueChange, children }: {
    value: string;
    disabled?: boolean;
    onValueChange: (value: string | null) => void;
    children: ReactNode;
  }) => (
    <select id="initialSupervisorId" aria-label="Supervisor Aktif" value={value} disabled={disabled}
      onChange={(event) => onValueChange(event.target.value)}>
      <option value="">Pilih supervisor aktif</option>
      {children}
    </select>
  ),
  SelectTrigger: () => null,
  SelectValue: () => null,
  SelectContent: ({ children }: { children: ReactNode }) => <>{children}</>,
  SelectItem: ({ value, children }: { value: string; children: ReactNode }) => <option value={value}>{children}</option>,
}));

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
  const props = {
    isOpen: true,
    onClose,
    areaToEdit: null,
    onSubmitCreate,
    onSubmitUpdate,
    isSubmitting: false,
    ...overrides,
  };
  return { ...render(<AreaFormModal {...props} />), onClose, onSubmitCreate, onSubmitUpdate };
}

describe("AreaFormModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.userQueryCalls = [];
    mocks.usersQueryResult = {
      data: { data: [
        { id: "supervisor-1", name: "Dina", username: "dina", jobTitle: "Supervisor", phone: "0812345678" },
        { id: "supervisor-2", name: "Raka", username: "raka", jobTitle: "Supervisor", phone: "0812345679" },
      ] },
      isLoading: false,
    };
  });

  it("shows the create form when opened and selects the first active supervisor", () => {
    const onClose = vi.fn();
    const view = renderModal({ isOpen: false, onClose });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    view.rerender(
      <AreaFormModal isOpen onClose={onClose} areaToEdit={null} onSubmitCreate={vi.fn()} onSubmitUpdate={vi.fn()} isSubmitting={false} />,
    );
    expect(screen.getByRole("heading", { name: "Tambah Area Baru" })).toBeInTheDocument();
    expect(screen.getByLabelText("Kode Area")).toBeInTheDocument();
    expect(screen.getByLabelText("Nama Area")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Supervisor Aktif" })).toHaveValue("supervisor-1");
    expect(mocks.userQueryCalls.at(-1)?.[1]).toEqual({ enabled: true });
  });

  it("validates create fields and submits a normalized area with its initial assignment", async () => {
    const { onSubmitCreate } = renderModal();
    fireEvent.change(screen.getByLabelText("Kode Area"), { target: { value: "Bad Code" } });
    fireEvent.click(screen.getByRole("button", { name: "Tambah Area" }));
    expect(await screen.findByText("Kode area hanya boleh huruf, angka, strip, atau underscore.")).toBeInTheDocument();
    expect(screen.getByText("Nama area wajib diisi.")).toBeInTheDocument();
    expect(onSubmitCreate).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Kode Area"), { target: { value: " ar-02 " } });
    fireEvent.change(screen.getByLabelText("Nama Area"), { target: { value: " Area Gudang " } });
    fireEvent.change(screen.getByLabelText("Tanggal Mulai Penugasan"), { target: { value: "2026-12-15" } });
    fireEvent.click(screen.getByRole("button", { name: "Tambah Area" }));

    await waitFor(() => expect(onSubmitCreate).toHaveBeenCalledWith({
      code: "AR-02",
      name: "Area Gudang",
      initialSupervisorId: "supervisor-1",
      startDate: "2026-12-15",
    }));
  });

  it("shows only editable project-area fields and submits an update", async () => {
    const { onSubmitUpdate } = renderModal({ areaToEdit: area });

    expect(screen.getByRole("heading", { name: "Ubah Data Area" })).toBeInTheDocument();
    expect(screen.getByLabelText("Kode Area")).toHaveValue("AR-01");
    expect(screen.getByLabelText("Nama Area")).toHaveValue("Area Utama");
    expect(screen.queryByLabelText("Supervisor Aktif")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Tanggal Mulai Penugasan")).not.toBeInTheDocument();
    expect(mocks.userQueryCalls.at(-1)?.[1]).toEqual({ enabled: false });

    fireEvent.change(screen.getByLabelText("Kode Area"), { target: { value: "ar-10" } });
    fireEvent.change(screen.getByLabelText("Nama Area"), { target: { value: "Area Kolam" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Perubahan" }));
    await waitFor(() => expect(onSubmitUpdate).toHaveBeenCalledWith("area-1", { code: "AR-10", name: "Area Kolam" }));
  });

  it("allows cancellation when idle and disables form actions while submitting", () => {
    const onClose = vi.fn();
    const idle = renderModal({ onClose });
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onClose).toHaveBeenCalledOnce();
    idle.unmount();

    const pending = renderModal({ isSubmitting: true, onClose });
    expect(screen.getByRole("button", { name: "Batal" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Menyimpan..." })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onClose).toHaveBeenCalledOnce();
    pending.unmount();
  });

  it("reports a missing initial supervisor after valid area fields", async () => {
    mocks.usersQueryResult = { data: { data: [] }, isLoading: false };
    const { onSubmitCreate } = renderModal();
    fireEvent.change(screen.getByLabelText("Kode Area"), { target: { value: "AR-03" } });
    fireEvent.change(screen.getByLabelText("Nama Area"), { target: { value: "Area Depan" } });
    fireEvent.click(screen.getByRole("button", { name: "Tambah Area" }));

    expect(await screen.findByText("Pilih supervisor awal untuk area ini.")).toBeInTheDocument();
    expect(onSubmitCreate).not.toHaveBeenCalled();
  });

  it("shows loading supervisor state and maps a null selection to an empty value", () => {
    mocks.usersQueryResult = { data: undefined, isLoading: true };
    renderModal();
    const select = screen.getByRole("combobox", { name: "Supervisor Aktif" });
    expect(select).toBeDisabled();
    expect(select).toHaveValue("");
    fireEvent.change(select, { target: { value: "" } });
    expect(select).toHaveValue("");
  });
});
