// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectListItem } from "@/workspaces/office/features/projects/types/project.types";
import { ProjectListContent } from "../ProjectListContent";

const mocks = vi.hoisted(() => ({
  role: "ADMIN" as string | undefined,
  query: {} as Record<string, unknown>,
  push: vi.fn(),
  refetch: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("@/core/auth/auth.store", () => ({
  useAuthStore: (selector: (state: { user: { role: string } | null }) => unknown) =>
    selector({ user: mocks.role ? { role: mocks.role } : null }),
}));
vi.mock("@/workspaces/office/features/projects/hooks/project.hooks", () => ({
  useProjectsQuery: () => ({ ...mocks.query, refetch: mocks.refetch }),
  useCreateProjectMutation: (onSuccess: (project: { id: string }) => void) => ({
    isPending: false,
    mutate: () => onSuccess({ id: "created-project" }),
  }),
  useUpdateProjectMutation: (onSuccess: () => void) => ({
    isPending: false,
    mutate: () => onSuccess(),
  }),
}));
vi.mock("@/shared/components/ui/PageHeader", () => ({
  PageHeader: ({ title, action }: { title: string; action?: ReactNode }) => <header><h1>{title}</h1>{action}</header>,
}));
vi.mock("@/shared/components/ui/PageInfoDialog", () => ({ PageInfoDialog: () => null }));
vi.mock("@/shared/components/ui/UnderlineTabsNav", () => ({
  UnderlineTabsBar: ({ items, activeValue, onChange }: { items: Array<{ value: string; label: string; count?: number }>; activeValue: string; onChange: (value: string) => void }) => (
    <nav aria-label="Filter status proyek">
      {items.map((item) => <button key={item.value} aria-pressed={activeValue === item.value} onClick={() => onChange(item.value)}>{item.label}{item.count === undefined ? "" : ` (${item.count})`}</button>)}
    </nav>
  ),
}));
vi.mock("../ProjectFilters", () => ({
  ProjectFilters: ({ filters, onReset }: { filters: { search?: string }; onFilterChange: (updates: object) => void; onReset: () => void }) => (
    <div><span>Query: {filters.search ?? "kosong"}</span><button onClick={onReset}>Reset filter proyek</button></div>
  ),
}));
vi.mock("../ProjectTable", () => ({
  ProjectTable: ({ projects, onPageChange, onPageSizeChange, onEdit }: { projects: ProjectListItem[]; onPageChange: (page: number) => void; onPageSizeChange: (size: number) => void; onEdit: (project: ProjectListItem) => void }) => (
    <section aria-label="Daftar proyek">
      {projects.map((project) => <p key={project.id}>{project.name}<button onClick={() => onEdit(project)}>Edit {project.name}</button></p>)}
      <button onClick={() => onPageChange(2)}>Halaman berikutnya proyek</button>
      <button onClick={() => onPageSizeChange(25)}>25 proyek per halaman</button>
    </section>
  ),
}));
vi.mock("../ProjectFormModal", () => ({
  ProjectFormModal: ({ isOpen, projectToEdit, onClose, onSubmitCreate, onSubmitUpdate }: { isOpen: boolean; projectToEdit: ProjectListItem | null; onClose: () => void; onSubmitCreate: (data: object) => void; onSubmitUpdate: (id: string, data: object) => void }) => isOpen ? (
    <div role="dialog" aria-label={projectToEdit ? "Edit proyek" : "Tambah proyek"}>
      <button onClick={() => projectToEdit ? onSubmitUpdate(projectToEdit.id, {}) : onSubmitCreate({})}>Submit {projectToEdit ? "update" : "create"}</button>
      <button onClick={onClose}>Tutup modal</button>
    </div>
  ) : null,
}));
vi.mock("@/shared/components/ui/AsyncStateView", () => ({
  AsyncStateView: ({ isLoading, isError, error, data, onRetry, emptyTitle, children }: { isLoading: boolean; isError: boolean; error?: Error; data?: { data: ProjectListItem[] }; onRetry: () => void; emptyTitle: string; children: (result: NonNullable<typeof data>) => ReactNode }) => {
    if (isLoading) return <div role="status">Memuat proyek</div>;
    if (isError) return <div><p>{error?.message ?? "Gagal memuat"}</p><button onClick={onRetry}>Coba lagi</button></div>;
    if (!data || data.data.length === 0) return <p>{emptyTitle}</p>;
    return <>{children(data)}</>;
  },
}));

const project: ProjectListItem = {
  id: "project-1", code: "PRJ-001", name: "Jembatan Utara", clientName: "PT Contoh", location: "Jakarta",
  startDate: "2026-01-01", endDate: null, status: "BERJALAN", timezone: "Asia/Jakarta", routineHolidays: [],
  createdAt: "2026-01-01", updatedAt: "2026-01-01",
};

beforeEach(() => {
  mocks.role = "ADMIN";
  mocks.query = { isLoading: false, isError: false, data: { data: [project], meta: { page: 1, pageSize: 10, totalItems: 1, totalPages: 1, hasNextPage: false, hasPreviousPage: false }, statusCounts: { all: 1, BERJALAN: 1, PERSIAPAN: 0, SELESAI: 0 } } };
  mocks.push.mockReset();
  mocks.refetch.mockReset();
});

describe("ProjectListContent", () => {
  it("renders loading, error retry, and empty query states", () => {
    mocks.query = { isLoading: true, isError: false };
    const { rerender } = render(<ProjectListContent />);
    expect(screen.getByRole("status")).toHaveTextContent("Memuat proyek");

    mocks.query = { isLoading: false, isError: true, error: new Error("Server bermasalah") };
    rerender(<ProjectListContent />);
    expect(screen.getByText("Server bermasalah")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(mocks.refetch).toHaveBeenCalledOnce();

    mocks.query = { isLoading: false, isError: false, data: { data: [], meta: { page: 1, pageSize: 10, totalItems: 0, totalPages: 0, hasNextPage: false, hasPreviousPage: false } } };
    rerender(<ProjectListContent />);
    expect(screen.getByText("Belum ada proyek")).toBeInTheDocument();
  });

  it("updates status and paging filters, opens edit/create forms, and routes after create success", () => {
    render(<ProjectListContent />);
    expect(screen.getByRole("heading", { name: "Semua Project" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tambah Project" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Berjalan (1)" }));
    expect(screen.getByRole("button", { name: "Berjalan (1)" })).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: "Halaman berikutnya proyek" }));
    fireEvent.click(screen.getByRole("button", { name: "25 proyek per halaman" }));
    fireEvent.click(screen.getByRole("button", { name: "Edit Jembatan Utara" }));
    expect(screen.getByRole("dialog", { name: "Edit proyek" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Submit update" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tambah Project" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit create" }));
    expect(mocks.push).toHaveBeenCalledWith("/office/projects/created-project");
  });

  it("hides project management actions for a read-only role", () => {
    mocks.role = "SUPERVISOR";
    render(<ProjectListContent />);
    expect(screen.queryByRole("button", { name: "Tambah Project" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit Jembatan Utara" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
