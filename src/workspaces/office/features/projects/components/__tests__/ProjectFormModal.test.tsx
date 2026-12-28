// @vitest-environment jsdom

import type { UseFormRegister } from "react-hook-form";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectFormValues } from "@/workspaces/office/features/projects/schemas/project.validation";
import type { CreateProjectPayload, ProjectListItem, UpdateProjectPayload } from "@/workspaces/office/features/projects/types/project.types";
import { ProjectFormModal } from "../ProjectFormModal";

const mocks = vi.hoisted(() => ({ role: "OWNER" }));

vi.mock("@/core/auth/auth.store", () => ({
  useAuthStore: (selector: (state: { user: { role: string } }) => unknown) => selector({ user: { role: mocks.role } }),
}));

vi.mock("../ProjectScheduleSection", () => ({
  ProjectScheduleSection: ({
    register,
    allowCompletedStatus,
    isFieldsDisabled,
    showOperationalStartDate,
  }: {
    register: UseFormRegister<ProjectFormValues>;
    allowCompletedStatus: boolean;
    isFieldsDisabled: boolean;
    showOperationalStartDate?: boolean;
  }) => (
    <section aria-label="Jadwal project">
      <label htmlFor="startDate">Tanggal Mulai</label>
      <input id="startDate" type="date" disabled={isFieldsDisabled} {...register("startDate")} />
      <label htmlFor="endDate">Target Selesai</label>
      <input id="endDate" type="date" disabled={isFieldsDisabled} {...register("endDate")} />
      <label htmlFor="project-status">Status Proyek</label>
      <select id="project-status" aria-label="Status Proyek" {...register("status")}>
        <option value="PERSIAPAN">Persiapan</option>
        <option value="BERJALAN">Berjalan</option>
        <option value="SELESAI" disabled={!allowCompletedStatus}>Selesai</option>
      </select>
      {showOperationalStartDate && (
        <>
          <label htmlFor="operationalStartDate">Tanggal Mulai Berjalan</label>
          <input id="operationalStartDate" type="date" {...register("operationalStartDate")} />
        </>
      )}
    </section>
  ),
}));

const project: ProjectListItem = {
  id: "project-1",
  code: "PRJ-01",
  name: "Villa Melati",
  location: "Bandung",
  clientName: "PT Contoh",
  startDate: "2026-12-01T00:00:00.000Z",
  endDate: "2027-01-01T00:00:00.000Z",
  status: "BERJALAN",
  timezone: "Asia/Jakarta",
  routineHolidays: [0],
  createdAt: "2026-11-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

function renderModal(overrides: Partial<Parameters<typeof ProjectFormModal>[0]> = {}) {
  const onClose = vi.fn();
  const onSubmitCreate = vi.fn<(data: CreateProjectPayload) => void>();
  const onSubmitUpdate = vi.fn<(id: string, data: UpdateProjectPayload) => void>();
  const props = {
    isOpen: true,
    onClose,
    projectToEdit: null,
    onSubmitCreate,
    onSubmitUpdate,
    isSubmitting: false,
    ...overrides,
  };
  return { ...render(<ProjectFormModal {...props} />), onClose, onSubmitCreate, onSubmitUpdate };
}

describe("ProjectFormModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.role = "OWNER";
  });

  it("renders create defaults, validates required fields, and submits normalized values", async () => {
    const { onSubmitCreate } = renderModal();
    expect(screen.getByRole("heading", { name: "Tambah Project Baru" })).toBeInTheDocument();
    expect(screen.getByLabelText("Kode Project")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Selesai" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Buat Project" }));
    expect(await screen.findByText("Kode project minimal 2 karakter.")).toBeInTheDocument();
    expect(screen.getByText("Nama project wajib diisi.")).toBeInTheDocument();
    expect(screen.getByText("Lokasi project wajib diisi.")).toBeInTheDocument();
    expect(screen.getByText("Nama client wajib diisi.")).toBeInTheDocument();
    expect(onSubmitCreate).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Kode Project"), { target: { value: "prj-10" } });
    fireEvent.change(screen.getByLabelText("Nama Project"), { target: { value: "Villa Baru" } });
    fireEvent.change(screen.getByLabelText("Nama Klien"), { target: { value: "PT Contoh" } });
    fireEvent.change(screen.getByLabelText("Lokasi Proyek"), { target: { value: "Bandung" } });
    fireEvent.change(screen.getByLabelText("Tanggal Mulai"), { target: { value: "2026-12-20" } });
    fireEvent.change(screen.getByLabelText("Target Selesai"), { target: { value: "2027-01-10" } });
    fireEvent.change(screen.getByLabelText("Status Proyek"), { target: { value: "BERJALAN" } });
    fireEvent.click(screen.getByRole("button", { name: "Buat Project" }));
    await waitFor(() => expect(onSubmitCreate).toHaveBeenCalledOnce());
    expect(onSubmitCreate).toHaveBeenCalledWith({
      code: "PRJ-10",
      name: "Villa Baru",
      clientName: "PT Contoh",
      location: "Bandung",
      startDate: "2026-12-20",
      endDate: "2027-01-10",
      status: "BERJALAN",
      timezone: "Asia/Jakarta",
      routineHolidays: [0],
    });
  });

  it("loads edit values and submits updates for an active project", async () => {
    mocks.role = "ADMIN";
    const { onSubmitUpdate } = renderModal({ projectToEdit: project });

    expect(screen.getByRole("heading", { name: "Edit Project" })).toBeInTheDocument();
    expect(screen.getByLabelText("Nama Project")).toHaveValue("Villa Melati");
    expect(screen.getByLabelText("Tanggal Mulai")).toHaveValue("2026-12-01");
    expect(screen.getByRole("option", { name: "Selesai" })).toBeDisabled();

    fireEvent.change(screen.getByLabelText("Nama Project"), { target: { value: "Villa Melati Barat" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Perubahan" }));
    await waitFor(() => expect(onSubmitUpdate).toHaveBeenCalledWith("project-1", expect.objectContaining({
      code: "PRJ-01",
      name: "Villa Melati Barat",
      status: "BERJALAN",
    })));
  });

  it("locks completed project fields until an owner changes its status", async () => {
    const completedProject = { ...project, status: "SELESAI" as const };
    const { onSubmitUpdate } = renderModal({ projectToEdit: completedProject });

    expect(screen.getByRole("status")).toHaveTextContent("berstatus Selesai bersifat baca saja");
    expect(screen.getByLabelText("Kode Project")).toBeDisabled();
    expect(screen.getByLabelText("Nama Project")).toBeDisabled();
    expect(screen.getByRole("option", { name: "Selesai" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Simpan Perubahan" })).toBeDisabled();

    fireEvent.change(screen.getByLabelText("Status Proyek"), { target: { value: "PERSIAPAN" } });
    expect(screen.getByRole("button", { name: "Simpan Perubahan" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Simpan Perubahan" }));
    await waitFor(() => expect(onSubmitUpdate).toHaveBeenCalledWith("project-1", { status: "PERSIAPAN" }));
  });

  it("shows operationalStartDate only when activating from PERSIAPAN to BERJALAN", async () => {
    const preparingProject = { ...project, status: "PERSIAPAN" as const };
    const { onSubmitUpdate } = renderModal({ projectToEdit: preparingProject });
    expect(screen.queryByLabelText("Tanggal Mulai Berjalan")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Status Proyek"), { target: { value: "BERJALAN" } });
    const input = screen.getByLabelText("Tanggal Mulai Berjalan");
    expect(input).toBeInTheDocument();
    fireEvent.change(input, { target: { value: "2026-12-20" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Perubahan" }));
    await waitFor(() => expect(onSubmitUpdate).toHaveBeenCalledWith("project-1", expect.objectContaining({
      status: "BERJALAN",
      operationalStartDate: "2026-12-20",
    })));
  });

  it("does not allow an admin to select completed status and blocks close actions while submitting", () => {
    mocks.role = "ADMIN";
    const onClose = vi.fn();
    const pending = renderModal({ projectToEdit: { ...project, status: "SELESAI" }, isSubmitting: true, onClose });

    expect(screen.getByRole("option", { name: "Selesai" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Batal" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Menyimpan..." })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onClose).not.toHaveBeenCalled();
    pending.unmount();

    const idle = renderModal({ onClose });
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onClose).toHaveBeenCalledOnce();
    idle.unmount();
  });
});
