// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProjectFilters } from "../components/ProjectFilters";

async function chooseOption(triggerName: string, optionName: string) {
  fireEvent.click(screen.getByRole("combobox", { name: triggerName }));
  const option = await screen.findByRole("option", { name: optionName });
  fireEvent.pointerDown(option, { pointerType: "mouse" });
  fireEvent.click(option);
}

describe("ProjectFilters", () => {
  it("renders current search and sort values with reset available for active filters", () => {
    render(
      <ProjectFilters
        filters={{ search: "PRJ-21", status: "BERJALAN", sortBy: "code", sortOrder: "asc" }}
        onFilterChange={vi.fn()}
        onReset={vi.fn()}
      />,
    );

    expect(screen.getByRole("textbox", { name: "Cari proyek" })).toHaveValue("PRJ-21");
    expect(screen.getByRole("combobox", { name: "Urutkan proyek" })).toHaveTextContent("Kode A–Z");
    expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
  });

  it("maps the selected sort preset to the project sort patch", async () => {
    const onFilterChange = vi.fn();
    render(
      <ProjectFilters filters={{}} onFilterChange={onFilterChange} onReset={vi.fn()} />,
    );

    await chooseOption("Urutkan proyek", "Tanggal mulai terbaru");
    expect(onFilterChange).toHaveBeenCalledWith({ sortBy: "startDate", sortOrder: "desc", page: 1 });
  });

  it("trims a changed search before sending its debounced update", async () => {
    const onFilterChange = vi.fn();
    render(<ProjectFilters filters={{}} onFilterChange={onFilterChange} onReset={vi.fn()} />);

    fireEvent.change(screen.getByRole("textbox", { name: "Cari proyek" }), {
      target: { value: "  Gedung Timur " },
    });
    await waitFor(() => expect(onFilterChange).toHaveBeenCalledWith({ search: "Gedung Timur", page: 1 }), { timeout: 1500 });
  });

  it("calls reset and clears the displayed search", () => {
    const onReset = vi.fn();
    render(
      <ProjectFilters filters={{ search: "PRJ-21" }} onFilterChange={vi.fn()} onReset={onReset} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(onReset).toHaveBeenCalledOnce();
    expect(screen.getByRole("textbox", { name: "Cari proyek" })).toHaveValue("");
  });
});
