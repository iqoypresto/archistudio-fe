// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SupervisorProjectContent } from "../SupervisorProjectContent";
import { SupervisorDrawingList } from "../SupervisorDrawingList";
import { SupervisorProjectDetailContent } from "../SupervisorProjectDetailContent";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
vi.mock("@/workspaces/fields/supervisor/shell/SupervisorMainMenu", () => ({ SupervisorMainMenu: () => null }));
const state = vi.hoisted(() => ({
  role: "SUPERVISOR", list: vi.fn(), drawings: vi.fn(), comms: vi.fn(), areas: vi.fn(), detail: vi.fn(), open: vi.fn(),
  projects: { data: undefined as unknown, isLoading: false, isError: false, error: null as Error | null, refetch: vi.fn() },
  drawing: { data: undefined as unknown, isLoading: false, isError: false, error: null as Error | null, refetch: vi.fn() },
  project: { data: undefined as unknown, isLoading: false, isError: false, error: null as Error | null, refetch: vi.fn() },
  area: { data: undefined as unknown, isLoading: false, isError: false, error: null as Error | null, refetch: vi.fn() },
  comm: { data: undefined as unknown, refetch: vi.fn() },
}));
vi.mock("../../hooks/project.hooks", () => ({ useProjectsQuery: (...args: unknown[]) => { state.list(...args); return state.projects; }, useProjectDetailQuery: (...args: unknown[]) => { state.detail(...args); return state.project; } }));
vi.mock("../../hooks/drawing.hooks", () => ({ useProjectDrawingsQuery: (...args: unknown[]) => { state.drawings(...args); return state.drawing; } }));
vi.mock("../../hooks/area.hooks", () => ({ useProjectAreasQuery: (...args: unknown[]) => { state.areas(...args); return state.area; } }));
vi.mock("../../hooks/comms.hooks", () => ({ useProjectCommsQuery: (...args: unknown[]) => { state.comms(...args); return state.comm; } }));
vi.mock("@/core/auth/auth.store", () => ({ useAuthStore: (select: (value: unknown) => unknown) => select({ user: { role: state.role } }) }));
vi.mock("@/shared/components/files/project-file.utils", () => ({ openProjectFile: state.open }));
vi.mock("@/shared/components/files/ProjectFileCard", () => ({ ProjectFileCard: ({ file, onOpen }: { file: ProjectFilePreviewItem; onOpen: (file: ProjectFilePreviewItem) => void }) => <button onClick={() => onOpen(file)}>{file.fileName}</button> }));
vi.mock("@/workspaces/fields/supervisor/components/SupervisorFilePreview", () => ({ SupervisorFilePreview: ({ file, onClose }: { file: ProjectFilePreviewItem | null; onClose: () => void }) => file && <div role="dialog">{file.fileName}<button onClick={onClose}>Close preview</button></div> }));
vi.mock("../SupervisorProjectList", () => ({ SupervisorProjectList: ({ onPageChange }: { onPageChange: (page: number) => void }) => <button onClick={() => onPageChange(2)}>Next project page</button>, SupervisorProjectListSkeleton: () => <div>Project skeleton</div> }));
describe("Supervisor project query screens", () => {
  beforeEach(() => {
    state.role = "SUPERVISOR";
    for (const query of [state.projects, state.project, state.drawing, state.area]) Object.assign(query, { data: undefined, isLoading: false, isError: false, error: null });
    state.comm.data = undefined;
    state.open.mockImplementation((file: ProjectFilePreviewItem, preview: (file: ProjectFilePreviewItem) => void) => preview(file));
  });
  it("handles loading, errors, retry and project list pagination", () => {
    state.projects.isLoading = true;
    const view = render(<SupervisorProjectContent />);
    expect(screen.getByText("Project skeleton")).toBeVisible();
    Object.assign(state.projects, { isLoading: false, isError: true, error: new Error("Unavailable") });
    view.rerender(<SupervisorProjectContent />);
    fireEvent.click(screen.getByRole("button", { name: /coba/i })); expect(state.projects.refetch).toHaveBeenCalledOnce();
    Object.assign(state.projects, { isError: false, data: { data: [], meta: {} } });
    view.rerender(<SupervisorProjectContent />);
    fireEvent.click(screen.getByText("Next project page"));
    expect(state.list).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }), { surface: "fields/supervisor", keepPreviousData: true });
  });
  it("searches drawings and opens/closes preview files", () => {
    const file = { id: "f", fileName: "plan.png", mimeType: "image/png", sizeBytes: 4, uploadedAt: null, contentPath: "/f" };
    state.project.data = { name: "Tower" }; state.drawing.data = [file];
    render(<SupervisorDrawingList projectId="p" />);
    expect(screen.getByRole("heading", { name: "Tower" })).toBeVisible();
    fireEvent.change(screen.getByLabelText("Cari nama file gambar"), { target: { value: "plan" } });
    expect(state.drawings).toHaveBeenLastCalledWith("p", { search: "plan", archiveStatus: "ACTIVE" }, undefined, "fields/supervisor");
    fireEvent.click(screen.getByRole("button", { name: "plan.png" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("plan.png");
    fireEvent.click(screen.getByText("Close preview")); expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it("explains empty and filtered drawing results and retries errors", () => {
    state.drawing.data = [];
    const view = render(<SupervisorDrawingList projectId="p" />);
    expect(screen.getByText("Belum ada gambar di project ini")).toBeVisible();
    fireEvent.change(screen.getByLabelText("Cari nama file gambar"), { target: { value: "missing" } });
    expect(screen.getByText("File tidak ditemukan")).toBeVisible();
    state.drawing.isError = true; state.drawing.error = new Error("Offline");
    view.rerender(<SupervisorDrawingList projectId="p" />);
    fireEvent.click(screen.getByRole("button", { name: /coba/i })); expect(state.drawing.refetch).toHaveBeenCalledOnce();
  });
  it("retries all permitted project detail queries", () => {
    state.project.isError = true; state.project.error = new Error("Offline");
    render(<SupervisorProjectDetailContent projectId="p" />);
    fireEvent.click(screen.getByRole("button", { name: /coba/i }));
    expect(state.project.refetch).toHaveBeenCalledOnce(); expect(state.area.refetch).toHaveBeenCalledOnce(); expect(state.drawing.refetch).toHaveBeenCalledOnce();
    expect(state.comms).toHaveBeenCalledWith("p", { attachmentsOnly: true }, { enabled: true }, "fields/supervisor");
    expect(state.comm.refetch).toHaveBeenCalledOnce();
  });
});
