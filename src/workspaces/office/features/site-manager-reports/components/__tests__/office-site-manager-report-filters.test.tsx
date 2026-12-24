// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectListItem } from "@/workspaces/office/features/projects/types/project.types";
import { OfficeSiteManagerReportFilters } from "../OfficeSiteManagerReportFilters";

const mocks = vi.hoisted(() => ({ useProjectsQuery: vi.fn() }));

vi.mock("@/workspaces/office/features/projects/hooks/project.hooks", () => ({ useProjectsQuery: mocks.useProjectsQuery }));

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

async function chooseOption(triggerName: string, optionName: string) {
  fireEvent.click(screen.getByRole("combobox", { name: triggerName }));
  const option = await screen.findByRole("option", { name: optionName });
  fireEvent.pointerDown(option, { pointerType: "mouse" });
  fireEvent.click(option);
}

function setup(props: Partial<React.ComponentProps<typeof OfficeSiteManagerReportFilters>> = {}) {
  const callbacks = {
    onProjectChange: vi.fn(),
    onTypeChange: vi.fn(),
    onApplyDateRange: vi.fn(),
    onReset: vi.fn(),
    ...props,
  };
  const view = render(<OfficeSiteManagerReportFilters {...callbacks} />);
  return { callbacks, view };
}

describe("OfficeSiteManagerReportFilters", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useProjectsQuery.mockReturnValue({ data: { data: projects } });
  });

  it("renders the selected project and forwards project changes or clearing", async () => {
    const { callbacks } = setup({ projectId: "project-1" });

    expect(screen.getByRole("combobox", { name: "Filter proyek" })).toHaveTextContent("PRJ-01 · Gedung Utama");
    await chooseOption("Filter proyek", "PRJ-02 · Gudang Barat");
    expect(callbacks.onProjectChange).toHaveBeenCalledWith("project-2");
    await chooseOption("Filter proyek", "Semua Proyek");
    expect(callbacks.onProjectChange).toHaveBeenLastCalledWith(undefined);
  });

  it("maps all report type options and clears the selected type", async () => {
    const { callbacks } = setup({ type: "WEEKLY" });

    expect(screen.getByRole("combobox", { name: "Filter tipe laporan Site Manager" })).toHaveTextContent("Rutin Mingguan");
    await chooseOption("Filter tipe laporan Site Manager", "Mendesak");
    expect(callbacks.onTypeChange).toHaveBeenCalledWith("URGENT");
    await chooseOption("Filter tipe laporan Site Manager", "Semua Tipe");
    expect(callbacks.onTypeChange).toHaveBeenLastCalledWith(undefined);
  });

  it("requires an actual date change before applying a valid range", () => {
    const { callbacks } = setup({ dateFrom: "2026-05-01", dateTo: "2026-05-10" });

    expect(screen.getByLabelText("Dari tanggal")).toHaveValue("2026-05-01");
    expect(screen.getByLabelText("Sampai tanggal")).toHaveValue("2026-05-10");
    expect(screen.getByRole("button", { name: "Terapkan" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Dari tanggal"), { target: { value: "2026-05-02" } });
    fireEvent.click(screen.getByRole("button", { name: "Terapkan" }));

    expect(callbacks.onApplyDateRange).toHaveBeenCalledWith({ dateFrom: "2026-05-02", dateTo: "2026-05-10" });
  });

  it("shows invalid date ordering and blocks submission", () => {
    const { callbacks } = setup();

    fireEvent.change(screen.getByLabelText("Dari tanggal"), { target: { value: "2026-06-20" } });
    fireEvent.change(screen.getByLabelText("Sampai tanggal"), { target: { value: "2026-06-10" } });
    expect(screen.getByRole("alert")).toHaveTextContent("Tanggal mulai tidak boleh melebihi tanggal selesai.");
    expect(screen.getByRole("button", { name: "Terapkan" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Terapkan" }));
    expect(callbacks.onApplyDateRange).not.toHaveBeenCalled();
  });

  it("syncs changed external dates into the draft", () => {
    const { view } = setup();

    view.rerender(
      <OfficeSiteManagerReportFilters
        projectId="project-1"
        dateFrom="2026-07-01"
        dateTo="2026-07-05"
        onProjectChange={vi.fn()}
        onTypeChange={vi.fn()}
        onApplyDateRange={vi.fn()}
        onReset={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("Dari tanggal")).toHaveValue("2026-07-01");
    expect(screen.getByLabelText("Sampai tanggal")).toHaveValue("2026-07-05");
  });

  it("disables reset with no applied filters or draft and clears active dates on reset", () => {
    const { callbacks, view } = setup();
    const reset = screen.getByRole("button", { name: "Reset Filter" });
    expect(reset).toBeDisabled();

    fireEvent.change(screen.getByLabelText("Dari tanggal"), { target: { value: "2026-08-01" } });
    expect(reset).toBeEnabled();
    fireEvent.click(reset);
    expect(callbacks.onReset).toHaveBeenCalledOnce();
    expect(screen.getByLabelText("Dari tanggal")).toHaveValue("");
    expect(screen.getByLabelText("Sampai tanggal")).toHaveValue("");

    view.rerender(
      <OfficeSiteManagerReportFilters
        type="URGENT"
        dateFrom="2026-08-01"
        onProjectChange={callbacks.onProjectChange}
        onTypeChange={callbacks.onTypeChange}
        onApplyDateRange={callbacks.onApplyDateRange}
        onReset={callbacks.onReset}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Reset Filter" }));
    expect(callbacks.onReset).toHaveBeenCalledTimes(2);
  });
});
