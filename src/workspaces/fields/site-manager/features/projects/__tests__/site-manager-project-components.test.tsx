// @vitest-environment jsdom
import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ManagedProject, ManagedProjectSummary } from "../api/manager-project.api";
import { SiteManagerProjectList } from "../components/SiteManagerProjectList";
import { SiteManagerProjectDetailContent } from "../components/SiteManagerProjectDetailContent";
import { ManagerProjectFiles } from "../components/ManagerProjectFiles";

const state = vi.hoisted(() => ({
  listPage: 0, listPages: [] as number[], listQuery: {} as Record<string, unknown>, detailQuery: {} as Record<string, unknown>, filesQuery: {} as Record<string, unknown>,
  fileCalls: [] as unknown[][], tabChange: undefined as ((value: string) => void) | undefined,
}));
vi.mock("next/link", () => ({ default: ({ href, children, ...props }: { href: string; children: ReactNode; [key: string]: unknown }) => <a href={href} {...props}>{children}</a> }));
vi.mock("../hooks/manager-project.hooks", () => ({
  useManagedProjects: (page: number) => { state.listPage = page; state.listPages.push(page); return state.listQuery; },
  useManagedProject: () => state.detailQuery,
  useManagerProjectFiles: (...args: unknown[]) => { state.fileCalls.push(args); return state.filesQuery; },
}));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerAsyncStateView", () => ({
  ManagerAsyncStateView: ({ isLoading, isError, error, data, isEmpty, onRetry, children, emptyTitle }: {
    isLoading?: boolean; isError?: boolean; error?: unknown; data?: unknown; isEmpty?: (data: never) => boolean; onRetry?: () => void; emptyTitle?: string;
    children: (data: never) => ReactNode;
  }) => {
    if (isLoading) return <p role="status">Project loading</p>;
    if (isError) return <div><p role="alert">{error instanceof Error ? error.message : "Project failed"}</p><button onClick={onRetry}>Retry project</button></div>;
    if (data === undefined) return <p>{emptyTitle ?? "No data"}</p>;
    if (isEmpty?.(data as never)) return <p>{emptyTitle ?? "Empty results"}</p>;
    return <div data-testid="project-data">{children(data as never)}</div>;
  },
}));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerFilePreview", () => ({
  ManagerFilePreview: ({ file, onClose }: { file: { fileName: string } | null; onClose: () => void }) => file ? <div role="dialog"><p>{file.fileName}</p><button onClick={onClose}>Close file preview</button></div> : null,
}));
vi.mock("@/shared/components/files/project-file.utils", () => ({ openProjectFile: (file: unknown, setPreview: (file: unknown) => void) => setPreview(file) }));
vi.mock("@/shared/components/ui/tabs", () => ({
  Tabs: ({ value, onValueChange, children }: { value: string; onValueChange: (value: string) => void; children: ReactNode }) => { state.tabChange = onValueChange; return <div data-direction={value}>{children}</div>; },
  TabsList: ({ children }: { children: ReactNode }) => <div role="tablist">{children}</div>,
  TabsTrigger: ({ value, children }: { value: string; children: ReactNode }) => <button role="tab" onClick={() => state.tabChange?.(value)}>{children}</button>,
}));

function projectSummary(overrides: Partial<ManagedProjectSummary> = {}): ManagedProjectSummary {
  return { id: "project-1", code: "P-01", name: "Project Satu", status: "BERJALAN", areaCount: 2, supervisorCount: 2, unassignedSupervisorCount: 0, ...overrides };
}
function managedProject(overrides: Partial<ManagedProject> = {}): ManagedProject {
  return {
    ...projectSummary(), drawingCount: 3, commsCount: 4,
    clientName: "PT Karya Jaya", location: "Jl. Sudirman No. 12", operationalStartDate: "2026-01-10", routineHolidays: [0], routineHolidayLabels: ["Minggu"],
    areas: [
      { assignmentId: "a1", startsOn: "2026-01-01", endsOn: null, area: { id: "area-1", code: "A-01", name: "Area Satu", project: { id: "project-1", code: "P-01", name: "Project Satu", status: "BERJALAN", timezone: "Asia/Jakarta" } }, supervisor: { id: "s1", name: "Ayu" } },
      { assignmentId: "a2", startsOn: "2026-02-01", endsOn: null, area: { id: "area-2", code: "A-02", name: "Area Dua", project: { id: "project-1", code: "P-01", name: "Project Satu", status: "BERJALAN", timezone: "Asia/Jakarta" } }, supervisor: null },
    ],
    ...overrides,
  };
}
function queryList(data: ManagedProjectSummary[] = [projectSummary()], meta: Record<string, unknown> = {}) {
  return { isPlaceholderData: false, isFetching: false, isLoading: false, isError: false, error: null, refetch: vi.fn(), data: { data, meta: { page: 1, totalPages: 1, hasPreviousPage: false, hasNextPage: false, ...meta } } };
}
function queryItems(data: { id: string; fileName: string; sizeBytes: number }[] = []) {
  return { isPlaceholderData: false, isFetching: false, isLoading: false, isError: false, error: null, refetch: vi.fn(), data };
}
beforeEach(() => { state.listPage = 0; state.listPages = []; state.fileCalls = []; state.tabChange = undefined; });

describe("site manager project screens", () => {
  it("navigates to the previous project page and disables pagination during refresh", () => {
    state.listQuery = queryList([projectSummary()], { page: 1, totalPages: 3, hasPreviousPage: false, hasNextPage: true });
    const view = render(<SiteManagerProjectList />);
    fireEvent.click(screen.getByRole("button", { name: "Halaman berikutnya" }));
    state.listQuery = queryList([projectSummary()], { page: 2, totalPages: 3, hasPreviousPage: true, hasNextPage: true });
    view.rerender(<SiteManagerProjectList />);
    fireEvent.click(screen.getByRole("button", { name: "Halaman sebelumnya" }));
    expect(state.listPages.at(-1)).toBe(1);
    state.listQuery = { ...state.listQuery, isFetching: true };
    view.rerender(<SiteManagerProjectList />);
    expect(screen.getByLabelText("Halaman sebelumnya")).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByLabelText("Halaman berikutnya")).toHaveAttribute("aria-disabled", "true");
  });

  it("shows project list loading and retry states", () => {
    state.listQuery = { isLoading: true, isError: false, isFetching: false, isPlaceholderData: false };
    const view = render(<SiteManagerProjectList />);
    expect(screen.getByRole("status")).toHaveTextContent("Project loading");
    const refetch = vi.fn(); state.listQuery = { ...queryList(), isLoading: false, isError: true, error: new Error("offline"), refetch };
    view.rerender(<SiteManagerProjectList />);
    fireEvent.click(screen.getByRole("button", { name: "Retry project" }));
    expect(refetch).toHaveBeenCalledOnce();
  });

  it("renders an empty project list and compact clickable cards without internal codes", () => {
    state.listQuery = queryList([], { totalPages: 1 });
    const view = render(<SiteManagerProjectList />);
    expect(screen.getByText("Belum ada proyek")).toBeInTheDocument();
    state.listQuery = queryList([projectSummary({ unassignedSupervisorCount: 0 })], { totalPages: 3, hasNextPage: true });
    view.rerender(<SiteManagerProjectList />);
    expect(screen.getByRole("link", { name: "Lihat detail proyek Project Satu" })).toHaveAttribute("href", "/fields/site-manager/projects/project-1");
    expect(screen.queryByText(/P-01/)).not.toBeInTheDocument();
    expect(screen.getByText("Berjalan")).toBeInTheDocument();
    expect(screen.queryByText(/belum ada Supervisor/)).not.toBeInTheDocument();
    expect(screen.getByText("2 Area")).toBeInTheDocument();
    expect(screen.getByText("2 Supervisor")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Halaman berikutnya" }));
    expect(state.listPages).toContain(2);
  });

  it("shows the unassigned supervisor warning only when count is positive", () => {
    state.listQuery = queryList([projectSummary({ unassignedSupervisorCount: 1 })]);
    render(<SiteManagerProjectList />);
    expect(screen.getByText("1 area belum ada Supervisor")).toBeInTheDocument();
  });

  it("renders project details, file routes, and assigned/unassigned areas without internal codes", () => {
    state.detailQuery = { isLoading: false, isError: false, data: managedProject(), refetch: vi.fn() };
    render(<SiteManagerProjectDetailContent projectId="project-1" />);
    expect(screen.getByRole("heading", { name: "Project Satu" })).toBeInTheDocument();
    expect(screen.queryByText(/P-01/)).not.toBeInTheDocument();
    expect(screen.queryByText(/A-01/)).not.toBeInTheDocument();
    expect(screen.getByText("PT Karya Jaya")).toBeInTheDocument();
    expect(screen.getByText("Jl. Sudirman No. 12")).toBeInTheDocument();
    expect(screen.getByText(/10 Jan 2026/)).toBeInTheDocument();
    expect(screen.getByText("Minggu")).toBeInTheDocument();
    expect(screen.getByText("Area Satu")).toBeInTheDocument();
    expect(screen.getByText("Ayu")).toBeInTheDocument();
    expect(screen.getByText("Belum ditugaskan")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Drawing/ })).toHaveAttribute("href", "/fields/site-manager/projects/project-1/drawings");
    expect(screen.getByRole("link", { name: /Comms/ })).toHaveAttribute("href", "/fields/site-manager/projects/project-1/comms");
  });

  it("shows fallbacks when optional project metadata is missing", () => {
    state.detailQuery = { isLoading: false, isError: false, data: managedProject({ clientName: null, location: null, operationalStartDate: null, routineHolidayLabels: [] }), refetch: vi.fn() };
    render(<SiteManagerProjectDetailContent projectId="project-1" />);
    expect(screen.getAllByText("—")).toHaveLength(2);
    expect(screen.getByText("Belum dimulai")).toBeInTheDocument();
    expect(screen.getByText("Tidak ada")).toBeInTheDocument();
  });

  it("retries project detail errors", () => {
    const refetch = vi.fn(); state.detailQuery = { isLoading: false, isError: true, error: new Error("missing"), refetch };
    render(<SiteManagerProjectDetailContent projectId="missing" />);
    fireEvent.click(screen.getByRole("button", { name: "Retry project" }));
    expect(refetch).toHaveBeenCalledOnce();
  });

  it("searches drawings and opens then closes a file preview", () => {
    const file = { id: "file-1", fileName: "Drawing A.pdf", sizeBytes: 1600 };
    state.filesQuery = queryItems([file]);
    render(<ManagerProjectFiles projectId="project-1" kind="drawings" />);
    expect(screen.getByRole("heading", { name: "Drawing aktif" })).toBeInTheDocument();
    expect(screen.getByText("2 KB")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Cari dokumen" }), { target: { value: "Drawing A" } });
    expect(state.fileCalls.at(-1)).toEqual(["project-1", "drawings", "INBOUND", "Drawing A"]);
    fireEvent.click(screen.getByRole("button", { name: "Buka dokumen" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("Drawing A.pdf");
    fireEvent.click(screen.getByRole("button", { name: "Close file preview" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("switches comms direction, clears the search, and reports missing files", () => {
    state.filesQuery = queryItems([]);
    const view = render(<ManagerProjectFiles projectId="project-1" kind="comms" />);
    expect(screen.getByRole("heading", { name: "Dokumen Comms" })).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Cari dokumen" }), { target: { value: "invoice" } });
    fireEvent.click(screen.getByRole("tab", { name: "Comms Out" }));
    expect(state.fileCalls.at(-1)).toEqual(["project-1", "comms", "OUTBOUND", ""]);
    expect(screen.getByRole("textbox", { name: "Cari dokumen" })).toHaveValue("");
    fireEvent.click(screen.getByRole("tab", { name: "Comms In" }));
    expect(state.fileCalls.at(-1)).toEqual(["project-1", "comms", "INBOUND", ""]);
    state.filesQuery = { ...queryItems(), isLoading: false, isError: true, error: new Error("offline") };
    view.rerender(<ManagerProjectFiles projectId="project-1" kind="comms" />);
    expect(screen.getByRole("alert")).toHaveTextContent("offline");
    fireEvent.click(screen.getByRole("button", { name: "Retry project" }));
    expect(state.filesQuery.refetch).toHaveBeenCalledOnce();
  });
});
