// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SupervisorProjectList, SupervisorProjectListSkeleton } from "../SupervisorProjectList";
import { SupervisorProjectDetail } from "../SupervisorProjectDetail";
import type { ProjectDetail } from "../../types/project.types";
const project: ProjectDetail = { id: "p", code: "P", name: "Tower", location: "Jakarta", clientName: "Client", startDate: "2026-01-01", endDate: null, status: "BERJALAN", timezone: "Asia/Jakarta", routineHolidays: [0], createdAt: "2026-01-01", updatedAt: "2026-01-01", areas: [] };
const meta = { page: 1, pageSize: 10, totalItems: 21, totalPages: 3, hasPreviousPage: false, hasNextPage: true };
describe("Supervisor project display", () => {
  it("explains empty assignments and renders loading skeletons", () => {
    const view = render(<SupervisorProjectList projects={[]} meta={meta} onPageChange={() => {}} />);
    expect(screen.getByText("Belum ada project yang ditugaskan kepadamu.")).toBeVisible();
    view.rerender(<SupervisorProjectListSkeleton />);
    expect(view.container.querySelector('[aria-busy="true"]')).not.toBeNull();
  });
  it("shows each lifecycle status, detail links, and pagination", () => {
    const page = vi.fn();
    render(<SupervisorProjectList projects={[project, { ...project, id: "prep", status: "PERSIAPAN" }, { ...project, id: "done", status: "SELESAI" }]} meta={meta} onPageChange={page} />);
    expect(screen.getAllByRole("link", { name: "Masuk ke Project" }).map(link => link.getAttribute("href"))).toEqual(["/fields/supervisor/projects/p", "/fields/supervisor/projects/prep", "/fields/supervisor/projects/done"]);
    for (const label of ["Berjalan", "Persiapan", "Selesai"]) expect(screen.getByText(label)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /berikut/i }));
    expect(page).toHaveBeenCalledWith(2);
  });
  it.each(["BERJALAN", "PERSIAPAN", "SELESAI"] as const)("shows %s project identity and assigned-area destinations", status => {
    render(<SupervisorProjectDetail project={{ ...project, status, endDate: "2026-12-31" }} areas={[{ id: "a", code: "A", name: "Lobby" }]} drawingCount={2} commsCount={3} isLoading={false} isError={false} error={null} onRetry={() => {}} canAccessComms isSiteManager />);
    expect(screen.getByRole("heading", { name: "Tower" })).toBeVisible();
    expect(screen.getByRole("link", { name: /Gambar/ })).toHaveAttribute("href", "/fields/supervisor/projects/p/drawings");
    expect(screen.getByRole("link", { name: /Comms/ })).toHaveAttribute("href", "/fields/supervisor/projects/p/comms");
    expect(screen.getByRole("link", { name: "Lobby" })).toHaveAttribute("href", "/fields/supervisor/reports");
    expect(screen.getByRole("region", { name: "Daftar Area Project" })).toBeVisible();
  });
  it("omits missing project information and unauthorized comms destinations", () => {
    render(<SupervisorProjectDetail project={{ ...project, location: "", clientName: "", startDate: "", endDate: null }} drawingCount={null} commsCount={null} isLoading={false} isError={false} error={null} onRetry={() => {}} canAccessComms={false} isSiteManager={false} />);
    expect(screen.queryByRole("link", { name: /Comms/ })).not.toBeInTheDocument();
    expect(screen.getByText("— file")).toBeVisible();
    expect(screen.getByText("Belum ada area aktif yang tersedia.")).toBeVisible();
    expect(screen.getByRole("region", { name: "Area Tugas Saya" })).toBeVisible();
  });
  it("shows missing project and permits retry after errors", () => {
    const retry = vi.fn();
    const props = { drawingCount: null, commsCount: null, isLoading: false, isError: false, error: null, onRetry: retry, canAccessComms: false, isSiteManager: false };
    const view = render(<SupervisorProjectDetail {...props} />);
    expect(screen.getByText("Project tidak ditemukan")).toBeVisible();
    view.rerender(<SupervisorProjectDetail {...props} isError error={new Error("Unavailable")} />);
    fireEvent.click(screen.getByRole("button", { name: /coba/i }));
    expect(retry).toHaveBeenCalledOnce();
  });
});
