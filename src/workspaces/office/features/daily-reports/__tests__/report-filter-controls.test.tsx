// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReportMobileSearchBar, ReportSecondaryFilterRow } from "../components/ReportFilterControls";

async function chooseOption(triggerName: string, optionName: string) {
  fireEvent.click(screen.getByRole("combobox", { name: triggerName }));
  const option = await screen.findByRole("option", { name: optionName });
  fireEvent.pointerDown(option, { pointerType: "mouse" });
  fireEvent.click(option);
}

describe("ReportMobileSearchBar", () => {
  it("renders the current search, active-filter count, and accessible panel state", () => {
    const onSearchChange = vi.fn();
    const onToggleOpen = vi.fn();
    const { rerender } = render(
      <ReportMobileSearchBar
        value="RPT-105"
        placeholder="Cari nomor laporan"
        panelId="report-filters"
        mobileOpen={false}
        activeCount={2}
        onSearchChange={onSearchChange}
        onToggleOpen={onToggleOpen}
      />,
    );

    expect(screen.getByRole("textbox", { name: "Cari laporan harian" })).toHaveValue("RPT-105");
    expect(screen.getByRole("textbox", { name: "Cari laporan harian" })).toHaveAttribute("maxLength", "100");
    const filterButton = screen.getByRole("button", { name: /Filter\s*2/ });
    expect(filterButton).toHaveAttribute("aria-expanded", "false");
    expect(filterButton).toHaveAttribute("aria-controls", "report-filters");

    fireEvent.change(screen.getByRole("textbox", { name: "Cari laporan harian" }), { target: { value: "RPT-106" } });
    expect(onSearchChange).toHaveBeenCalledWith("RPT-106");
    fireEvent.click(filterButton);
    expect(onToggleOpen).toHaveBeenCalledOnce();

    rerender(
      <ReportMobileSearchBar
        value="RPT-106"
        placeholder="Cari nomor laporan"
        panelId="report-filters"
        mobileOpen
        activeCount={0}
        onSearchChange={onSearchChange}
        onToggleOpen={onToggleOpen}
      />,
    );
    expect(screen.getByRole("button", { name: "Filter" })).toHaveAttribute("aria-expanded", "true");
  });
});

describe("ReportSecondaryFilterRow", () => {
  it("shows the active date/type/sort values and applies changed filters", async () => {
    const onApplyDateRange = vi.fn();
    const onReportTypeChange = vi.fn();
    const onSortOrderChange = vi.fn();
    render(
      <ReportSecondaryFilterRow
        dateFrom="2026-03-01"
        dateTo="2026-03-10"
        reportType="WORK"
        sortOrder="asc"
        typeAriaLabel="Filter tipe laporan"
        sortAriaLabel="Urutan laporan"
        onApplyDateRange={onApplyDateRange}
        onReportTypeChange={onReportTypeChange}
        onSortOrderChange={onSortOrderChange}
        onReset={vi.fn()}
      />,
    );

    const dateFrom = screen.getByLabelText("Dari tanggal");
    const dateTo = screen.getByLabelText("Sampai tanggal");
    expect(dateFrom).toHaveValue("2026-03-01");
    expect(dateTo).toHaveValue("2026-03-10");
    expect(screen.getByRole("combobox", { name: "Filter tipe laporan" })).toHaveTextContent("Ada Pekerjaan");
    expect(screen.getByRole("combobox", { name: "Urutan laporan" })).toHaveTextContent("Terlama dahulu");
    expect(screen.getByRole("button", { name: "Terapkan" })).toBeDisabled();

    fireEvent.change(dateFrom, { target: { value: "2026-03-02" } });
    fireEvent.change(dateTo, { target: { value: "2026-03-12" } });
    fireEvent.click(screen.getByRole("button", { name: "Terapkan" }));
    expect(onApplyDateRange).toHaveBeenCalledWith({ dateFrom: "2026-03-02", dateTo: "2026-03-12" });

    await chooseOption("Filter tipe laporan", "Tanpa Pekerjaan");
    expect(onReportTypeChange).toHaveBeenCalledWith("NO_WORK");
    await chooseOption("Urutan laporan", "Terbaru dahulu");
    expect(onSortOrderChange).toHaveBeenCalledWith("desc");
  });

  it("shows date-range validation and resets invalid drafts", async () => {
    const onReset = vi.fn();
    const onApplyDateRange = vi.fn();
    render(
      <ReportSecondaryFilterRow
        sortOrder="desc"
        typeAriaLabel="Filter tipe laporan"
        sortAriaLabel="Urutan laporan"
        onApplyDateRange={onApplyDateRange}
        onReportTypeChange={vi.fn()}
        onSortOrderChange={vi.fn()}
        onReset={onReset}
      />,
    );

    fireEvent.change(screen.getByLabelText("Dari tanggal"), { target: { value: "2026-04-20" } });
    fireEvent.change(screen.getByLabelText("Sampai tanggal"), { target: { value: "2026-04-10" } });
    expect(screen.getByRole("alert")).toHaveTextContent("Tanggal mulai tidak boleh melebihi tanggal selesai.");
    expect(screen.getByRole("button", { name: "Terapkan" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Reset Filter" }));
    expect(onReset).toHaveBeenCalledOnce();
    expect(screen.getByLabelText("Dari tanggal")).toHaveValue("");
    expect(screen.getByLabelText("Sampai tanggal")).toHaveValue("");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await waitFor(() => expect(onApplyDateRange).not.toHaveBeenCalled());
  });

  it("clears an active date range through an empty range submission", () => {
    const onApplyDateRange = vi.fn();
    render(
      <ReportSecondaryFilterRow
        dateFrom="2026-04-01"
        dateTo="2026-04-10"
        sortOrder="desc"
        typeAriaLabel="Filter tipe laporan"
        sortAriaLabel="Urutan laporan"
        onApplyDateRange={onApplyDateRange}
        onReportTypeChange={vi.fn()}
        onSortOrderChange={vi.fn()}
        onReset={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText("Dari tanggal"), { target: { value: "" } });
    fireEvent.change(screen.getByLabelText("Sampai tanggal"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Terapkan" }));
    expect(onApplyDateRange).toHaveBeenCalledWith({ dateFrom: undefined, dateTo: undefined });
  });
});
