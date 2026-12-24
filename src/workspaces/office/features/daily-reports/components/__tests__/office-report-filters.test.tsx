// @vitest-environment jsdom

import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AreaListItem } from "@/workspaces/office/features/projects/types/area.types";
import type { ProjectListItem } from "@/workspaces/office/features/projects/types/project.types";
import type { ListReportsQuery } from "@/workspaces/office/features/daily-reports/types/report.types";
import { OfficeReportFilters } from "../OfficeReportFilters";

const mocks = vi.hoisted(() => ({
  useProjectsQuery: vi.fn(),
  useProjectAreasQuery: vi.fn(),
}));

vi.mock("@/workspaces/office/features/projects/hooks/project.hooks", () => ({ useProjectsQuery: mocks.useProjectsQuery }));
vi.mock("@/workspaces/office/features/projects/hooks/area.hooks", () => ({ useProjectAreasQuery: mocks.useProjectAreasQuery }));

const projects: ProjectListItem[] = [
  {
    id: "project-1", code: "PRJ-01", name: "Gedung Utama", location: "Bandung", clientName: "PT Contoh",
    startDate: "2026-01-01", endDate: null, status: "BERJALAN", timezone: "Asia/Jakarta", routineHolidays: [],
    createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "project-2", code: "PRJ-02", name: "Gudang Barat", location: "Jakarta", clientName: "PT Contoh",
    startDate: "2026-02-01", endDate: null, status: "PERSIAPAN", timezone: "Asia/Jakarta", routineHolidays: [],
    createdAt: "2026-02-01T00:00:00.000Z", updatedAt: "2026-02-01T00:00:00.000Z",
  },
];

const areas: AreaListItem[] = [
  {
    id: "area-1", projectId: "project-1", code: "A-01", name: "Area Barat",
    createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "area-2", projectId: "project-1", code: "A-02", name: "Area Timur",
    createdAt: "2026-01-02T00:00:00.000Z", updatedAt: "2026-01-02T00:00:00.000Z",
  },
];

async function chooseOption(triggerName: string, optionName: string) {
  fireEvent.click(screen.getByRole("combobox", { name: triggerName }));
  const option = await screen.findByRole("option", { name: optionName });
  fireEvent.pointerDown(option, { pointerType: "mouse" });
  fireEvent.click(option);
}

function setup(filters: ListReportsQuery = {}, onChange = vi.fn(), onReset = vi.fn()) {
  const projectAreasQuery = vi.fn((projectId: string) => ({
    data: projectId === "project-1" ? areas : [],
    isLoading: false,
  }));
  mocks.useProjectsQuery.mockReturnValue({ data: { data: projects } });
  mocks.useProjectAreasQuery.mockImplementation(projectAreasQuery);
  const view = render(<OfficeReportFilters filters={filters} onChange={onChange} onReset={onReset} />);
  return { view, onChange, onReset, projectAreasQuery };
}

describe("OfficeReportFilters", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => vi.useRealTimers());

  it("debounces and normalizes the desktop search value", () => {
    vi.useFakeTimers();
    const { onChange } = setup();
    const search = screen.getAllByRole("textbox", { name: "Cari laporan harian" })[1];

    fireEvent.change(search, { target: { value: "  RPT-021  " } });
    act(() => vi.advanceTimersByTime(299));
    expect(onChange).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onChange).toHaveBeenCalledWith({ search: "RPT-021" });
  });

  it("syncs external search changes without echoing them back", () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    const { view } = setup({}, onChange);

    view.rerender(<OfficeReportFilters filters={{ search: "server query" }} onChange={onChange} onReset={vi.fn()} />);
    expect(screen.getAllByRole("textbox", { name: "Cari laporan harian" })[1]).toHaveValue("server query");
    act(() => vi.advanceTimersByTime(300));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("selects a project and clears the previous area filter", async () => {
    const onChange = vi.fn();
    const { projectAreasQuery } = setup({ projectId: "project-1", areaId: "area-1" }, onChange);

    expect(screen.getByRole("combobox", { name: "Filter proyek" })).toHaveTextContent("PRJ-01 · Gedung Utama");
    await chooseOption("Filter proyek", "PRJ-02 · Gudang Barat");
    expect(onChange).toHaveBeenCalledWith({ projectId: "project-2", areaId: undefined });
    expect(projectAreasQuery).toHaveBeenLastCalledWith("project-1");
  });

  it("disables area selection without a project and while area data loads", () => {
    const { view } = setup();
    expect(screen.getByRole("combobox", { name: "Filter area" })).toBeDisabled();

    mocks.useProjectAreasQuery.mockReturnValue({ data: undefined, isLoading: true });
    view.rerender(
      <OfficeReportFilters filters={{ projectId: "project-1" }} onChange={vi.fn()} onReset={vi.fn()} />,
    );
    expect(screen.getByRole("combobox", { name: "Filter area" })).toBeDisabled();
    view.rerender(<OfficeReportFilters filters={{ projectId: "project-1", areaId: "area-1" }} onChange={vi.fn()} onReset={vi.fn()} />);
    expect(screen.getByRole("combobox", { name: "Filter area" })).toBeDisabled();
  });

  it("selects or clears an area and clears both project and area with the all-project option", async () => {
    const onChange = vi.fn();
    setup({ projectId: "project-1", areaId: "area-1" }, onChange);

    await chooseOption("Filter area", "A-02 · Area Timur");
    expect(onChange).toHaveBeenCalledWith({ areaId: "area-2" });
    await chooseOption("Filter proyek", "Semua Proyek");
    expect(onChange).toHaveBeenLastCalledWith({ projectId: undefined, areaId: undefined });
  });

  it("counts active filters, toggles the mobile panel, and forwards date/type/sort changes", async () => {
    const onChange = vi.fn();
    const onReset = vi.fn();
    setup({
      projectId: "project-1", areaId: "area-1", dateFrom: "2026-12-01", dateTo: "2026-12-03", reportType: "WORK", sortOrder: "asc",
    }, onChange, onReset);

    const mobileFilter = screen.getByRole("button", { name: /Filter\s*5/ });
    expect(mobileFilter).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(mobileFilter);
    expect(screen.getByRole("button", { name: /Filter\s*5/ })).toHaveAttribute("aria-expanded", "true");

    fireEvent.change(screen.getByLabelText("Dari tanggal"), { target: { value: "2026-12-02" } });
    fireEvent.change(screen.getByLabelText("Sampai tanggal"), { target: { value: "2026-12-04" } });
    fireEvent.click(screen.getByRole("button", { name: "Terapkan" }));
    expect(onChange).toHaveBeenCalledWith({ dateFrom: "2026-12-02", dateTo: "2026-12-04" });

    await chooseOption("Filter tipe laporan", "Tanpa Pekerjaan");
    expect(onChange).toHaveBeenCalledWith({ reportType: "NO_WORK" });
    await chooseOption("Urutan laporan", "Terbaru dahulu");
    expect(onChange).toHaveBeenCalledWith({ sortOrder: "desc" });

    fireEvent.click(screen.getByRole("button", { name: "Reset Filter" }));
    expect(onReset).toHaveBeenCalledOnce();
  });

  it("clears the controlled search and suppresses a stale debounced update on reset", () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    const onReset = vi.fn();
    setup({ search: "existing" }, onChange, onReset);
    const search = screen.getAllByRole("textbox", { name: "Cari laporan harian" })[1];
    fireEvent.change(search, { target: { value: "new pending search" } });
    fireEvent.click(screen.getByRole("button", { name: "Reset Filter" }));

    expect(onReset).toHaveBeenCalledOnce();
    expect(screen.getAllByRole("textbox", { name: "Cari laporan harian" })[1]).toHaveValue("");
    act(() => vi.advanceTimersByTime(300));
    expect(onChange).toHaveBeenCalledOnce();
    expect(onChange).toHaveBeenCalledWith({ search: undefined });
  });
});
