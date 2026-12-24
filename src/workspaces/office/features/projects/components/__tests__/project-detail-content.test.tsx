// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectDetail } from "@/workspaces/office/features/projects/types/project.types";
import type { AreaListItem } from "@/workspaces/office/features/projects/types/area.types";
import { ProjectDetailContent } from "../ProjectDetailContent";

const mocks = vi.hoisted(() => ({
  projectQuery: vi.fn(),
  areasQuery: vi.fn(),
  updateProjectMutation: vi.fn(),
  createAreaMutation: vi.fn(),
  updateAreaMutation: vi.fn(),
  assignSupervisorMutation: vi.fn(),
  assignSiteManagerMutation: vi.fn(),
  role: "OWNER",
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.ComponentProps<"a"> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

vi.mock("@/core/auth/auth.store", () => ({
  useAuthStore: (selector: (state: { user: { role: string } }) => unknown) => selector({ user: { role: mocks.role } }),
}));

vi.mock("@/workspaces/office/features/projects/hooks/project.hooks", () => ({
  useProjectDetailQuery: mocks.projectQuery,
  useUpdateProjectMutation: mocks.updateProjectMutation,
}));

vi.mock("@/workspaces/office/features/projects/hooks/area.hooks", () => ({
  useProjectAreasQuery: mocks.areasQuery,
  useCreateAreaMutation: mocks.createAreaMutation,
  useUpdateAreaMutation: mocks.updateAreaMutation,
  useAssignSupervisorMutation: mocks.assignSupervisorMutation,
  useAssignSiteManagerMutation: mocks.assignSiteManagerMutation,
}));

vi.mock("../ProjectStorageGate", () => ({
  ProjectStorageGate: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("../AreaCard", () => ({
  AreaCard: ({
    area,
    canEditArea,
    canViewHistory,
    onEdit,
    onAssignSupervisor,
    onAssignSiteManager,
    onViewHistory,
  }: {
    area: AreaListItem;
    canEditArea: boolean;
    canViewHistory: boolean;
    onEdit: (area: AreaListItem) => void;
    onAssignSupervisor: (area: AreaListItem) => void;
    onAssignSiteManager: (area: AreaListItem) => void;
    onViewHistory: (area: AreaListItem) => void;
  }) => (
    <article>
      <h3>{area.name}</h3>
      {canEditArea && <>
        <button type="button" onClick={() => onEdit(area)}>Edit {area.name}</button>
        <button type="button" onClick={() => onAssignSupervisor(area)}>Assign supervisor {area.name}</button>
        <button type="button" onClick={() => onAssignSiteManager(area)}>Assign manager {area.name}</button>
      </>}
      {canViewHistory && <button type="button" onClick={() => onViewHistory(area)}>History {area.name}</button>}
    </article>
  ),
}));

vi.mock("../ProjectFormModal", () => ({
  ProjectFormModal: ({
    isOpen,
    onClose,
    onSubmitUpdate,
  }: {
    isOpen: boolean;
    onClose: () => void;
    onSubmitUpdate: (id: string, payload: { name: string }) => void;
  }) => isOpen ? (
    <div role="dialog">
      <button type="button" onClick={() => { onSubmitUpdate("project-1", { name: "Renamed project" }); onClose(); }}>Save project modal</button>
      <button type="button" onClick={onClose}>Close project modal</button>
    </div>
  ) : null,
}));

vi.mock("../AreaFormModal", () => ({
  AreaFormModal: ({ isOpen, areaToEdit, onClose, onSubmitCreate, onSubmitUpdate }: { isOpen: boolean; areaToEdit: AreaListItem | null; onClose: () => void; onSubmitCreate: (payload: { name: string }) => void; onSubmitUpdate: (id: string, payload: { name: string }) => void }) =>
    isOpen ? <div role="dialog"><p>{areaToEdit ? `Edit area ${areaToEdit.code}` : "Create area modal"}</p>
      <button type="button" onClick={() => {
        if (areaToEdit) onSubmitUpdate(areaToEdit.id, { name: "Updated area" });
        else onSubmitCreate({ name: "New area" });
        onClose();
      }}>Save area</button>
      <button type="button" onClick={onClose}>Close area</button></div> : null,
}));

vi.mock("../AssignSupervisorModal", () => ({
  AssignSupervisorModal: ({ isOpen, targetArea, onClose, onSubmit }: { isOpen: boolean; targetArea: AreaListItem | null; onClose: () => void; onSubmit: (id: string, data: { supervisorId: string }) => void }) =>
    isOpen ? <div role="dialog"><button type="button" onClick={() => { if (targetArea) onSubmit(targetArea.id, { supervisorId: "supervisor-2" }); onClose(); }}>Save supervisor</button><button type="button" onClick={onClose}>Close supervisor</button></div> : null,
}));
vi.mock("../AssignSiteManagerModal", () => ({
  AssignSiteManagerModal: ({ isOpen, area, onClose, onSubmit }: { isOpen: boolean; area: AreaListItem | null; onClose: () => void; onSubmit: (id: string, payload: { managerId: string }) => void }) =>
    isOpen ? <div role="dialog"><button type="button" onClick={() => { if (area) onSubmit(area.id, { managerId: "manager-2" }); onClose(); }}>Save manager</button><button type="button" onClick={onClose}>Close manager</button></div> : null,
}));

vi.mock("../AssignmentHistoryDrawer", () => ({
  AssignmentHistoryDrawer: ({ isOpen, targetArea, onClose }: { isOpen: boolean; targetArea: AreaListItem | null; onClose: () => void }) =>
    isOpen ? <div role="dialog">History drawer {targetArea?.code}<button type="button" onClick={onClose}>Close history</button></div> : null,
}));

const project: ProjectDetail = {
  id: "project-1",
  code: "PRJ-01",
  name: "Gedung Utama",
  location: "Bandung",
  clientName: "PT Contoh",
  startDate: "2026-12-01T00:00:00.000Z",
  endDate: null,
  status: "BERJALAN",
  timezone: "Asia/Jakarta",
  routineHolidays: [],
  createdAt: "2026-11-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
  areas: [],
  _count: { areas: 1, drawings: 2, commsEntries: 3, documents: 4 },
};

const area: AreaListItem = {
  id: "area-1",
  projectId: project.id,
  code: "A-01",
  name: "Area Barat",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

function setProjectQuery(overrides: Record<string, unknown> = {}) {
  mocks.projectQuery.mockReturnValue({ data: project, isError: false, refetch: vi.fn(), ...overrides });
}

function setAreasQuery(overrides: Record<string, unknown> = {}) {
  mocks.areasQuery.mockReturnValue({ data: [], isLoading: false, isError: false, refetch: vi.fn(), ...overrides });
}

describe("ProjectDetailContent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.role = "OWNER";
    setProjectQuery();
    setAreasQuery();
    mocks.updateProjectMutation.mockReturnValue({ mutate: vi.fn(), isPending: false });
    mocks.createAreaMutation.mockReturnValue({ mutate: vi.fn(), isPending: false });
    mocks.updateAreaMutation.mockReturnValue({ mutate: vi.fn(), isPending: false });
    mocks.assignSupervisorMutation.mockReturnValue({ mutate: vi.fn(), isPending: false });
    mocks.assignSiteManagerMutation.mockReturnValue({ mutate: vi.fn(), isPending: false });
  });

  it("shows the project query error and retries the request", () => {
    const refetch = vi.fn();
    setProjectQuery({ isError: true, error: new Error("Project service failed"), refetch });

    render(<ProjectDetailContent projectId="project-1" />);

    expect(screen.getByRole("alert")).toHaveTextContent("Project service failed");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(refetch).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Kembali ke Semua Project" })).toHaveAttribute("href", "/office/projects");
  });

  it("uses the generic project error message when the query rejects with a non-Error value", () => {
    setProjectQuery({ isError: true, error: "Access denied" });

    render(<ProjectDetailContent projectId="project-1" />);

    expect(screen.getByRole("alert")).toHaveTextContent("Gagal memuat detail project.");
  });

  it("allows owner project controls while keeping a completed project's areas read-only", () => {
    setProjectQuery({ data: { ...project, status: "SELESAI" } });
    setAreasQuery({ data: [area] });

    render(<ProjectDetailContent projectId="project-1" />);

    expect(screen.getByRole("button", { name: "Edit Project" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Proyek ini berstatus Selesai");
    expect(screen.queryByRole("button", { name: "Tambah Area" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit Area Barat" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "History Area Barat" })).toBeInTheDocument();
  });

  it("keeps project detail read-only for a supervisor and hides owner-only document actions", () => {
    mocks.role = "SUPERVISOR";
    setAreasQuery({ data: [area] });

    render(<ProjectDetailContent projectId="project-1" />);

    expect(screen.getByRole("status")).toHaveTextContent("Mode baca saja");
    expect(screen.queryByRole("button", { name: "Edit Project" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Document Out/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tambah Area" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "History Area Barat" })).not.toBeInTheDocument();
  });

  it("renders empty areas and lets an owner open project and area creation flows", () => {
    const updateMutation = vi.fn();
    mocks.updateProjectMutation.mockReturnValue({ mutate: updateMutation, isPending: false });

    render(<ProjectDetailContent projectId="project-1" />);

    expect(screen.getByRole("heading", { name: "Gedung Utama" })).toBeInTheDocument();
    expect(screen.getByText("Project belum memiliki area")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Drawing aktif: 2/ })).toHaveAttribute("href", "/office/projects/project-1/drawings");
    expect(screen.getByRole("link", { name: /Document Out: 4/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Edit Project" }));
    fireEvent.click(screen.getByRole("button", { name: "Save project modal" }));
    expect(updateMutation).toHaveBeenCalledWith({ id: "project-1", payload: { name: "Renamed project" } });
    fireEvent.click(screen.getByRole("button", { name: "Edit Project" }));
    fireEvent.click(screen.getByRole("button", { name: "Close project modal" }));
    expect(screen.queryByRole("button", { name: "Save project modal" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tambah Area" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("Create area modal");
    fireEvent.click(screen.getByRole("button", { name: "Close area" }));
    expect(screen.queryByText("Create area modal")).not.toBeInTheDocument();
  });

  it("renders area cards and forwards edit and history selections", () => {
    setAreasQuery({ data: [area] });
    const updateArea = vi.fn(); const createArea = vi.fn(); const assignSupervisor = vi.fn(); const assignManager = vi.fn();
    mocks.updateAreaMutation.mockReturnValue({ mutate: updateArea, isPending: false });
    mocks.createAreaMutation.mockReturnValue({ mutate: createArea, isPending: false });
    mocks.assignSupervisorMutation.mockReturnValue({ mutate: assignSupervisor, isPending: false });
    mocks.assignSiteManagerMutation.mockReturnValue({ mutate: assignManager, isPending: false });

    render(<ProjectDetailContent projectId="project-1" />);

    expect(screen.getByRole("heading", { name: "Daftar Area & Pengawas Lapangan" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Area Barat" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit Area Barat" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("Edit area A-01");
    fireEvent.click(screen.getByRole("button", { name: "Save area" }));
    expect(updateArea).toHaveBeenCalledWith({ areaId: "area-1", payload: { name: "Updated area" } });

    fireEvent.click(screen.getByRole("button", { name: "Assign supervisor Area Barat" }));
    fireEvent.click(screen.getByRole("button", { name: "Save supervisor" }));
    expect(assignSupervisor).toHaveBeenCalledWith({ areaId: "area-1", payload: { supervisorId: "supervisor-2" } });
    fireEvent.click(screen.getByRole("button", { name: "Assign manager Area Barat" }));
    fireEvent.click(screen.getByRole("button", { name: "Save manager" }));
    expect(assignManager).toHaveBeenCalledWith({ areaId: "area-1", payload: { managerId: "manager-2" } });

    fireEvent.click(screen.getByRole("button", { name: "History Area Barat" }));
    expect(screen.getByText("History drawer A-01")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close history" }));
    expect(screen.queryByText("History drawer A-01")).not.toBeInTheDocument();
  });

  it("shows area request errors with a retry action", () => {
    const refetch = vi.fn();
    setAreasQuery({ data: undefined, isError: true, error: new Error("Area service failed"), refetch });

    render(<ProjectDetailContent projectId="project-1" />);

    expect(screen.getByRole("alert")).toHaveTextContent("Area service failed");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(refetch).toHaveBeenCalledOnce();
  });
});
