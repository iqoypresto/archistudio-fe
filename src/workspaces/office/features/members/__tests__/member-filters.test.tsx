// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemberFilters } from "../components/MemberFilters";

async function chooseOption(triggerName: string, optionName: string) {
  fireEvent.click(screen.getByRole("combobox", { name: triggerName }));
  const option = await screen.findByRole("option", { name: optionName });
  fireEvent.pointerDown(option, { pointerType: "mouse" });
  fireEvent.click(option);
}

describe("MemberFilters", () => {
  it("renders current search, status, and sort values with a reset action", () => {
    render(
      <MemberFilters
        filters={{ search: "Dina", isActive: true, sortBy: "createdAt", sortOrder: "desc" }}
        onFilterChange={vi.fn()}
        onReset={vi.fn()}
      />,
    );

    expect(screen.getByRole("textbox", { name: "Cari anggota tim" })).toHaveValue("Dina");
    expect(screen.getByRole("radio", { name: "Aktif" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("combobox", { name: "Urutkan anggota" })).toHaveTextContent("Terbaru ditambahkan");
    expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
  });

  it("emits status and sort updates with the page reset", async () => {
    const onFilterChange = vi.fn();
    render(
      <MemberFilters
        filters={{ isActive: true, sortBy: "createdAt", sortOrder: "desc" }}
        onFilterChange={onFilterChange}
        onReset={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("radio", { name: "Nonaktif" }));
    expect(onFilterChange).toHaveBeenCalledWith({ isActive: false, page: 1 });

    await chooseOption("Urutkan anggota", "Username A–Z");
    expect(onFilterChange).toHaveBeenCalledWith({ sortBy: "username", sortOrder: "asc", page: 1 });
  });

  it("trims a changed search before sending its debounced update", async () => {
    const onFilterChange = vi.fn();
    render(
      <MemberFilters filters={{}} onFilterChange={onFilterChange} onReset={vi.fn()} />,
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Cari anggota tim" }), {
      target: { value: "  Rina  " },
    });
    await waitFor(() => expect(onFilterChange).toHaveBeenCalledWith({ search: "Rina", page: 1 }), { timeout: 1500 });
  });

  it("calls reset and clears the displayed search", () => {
    const onReset = vi.fn();
    render(
      <MemberFilters filters={{ search: "Dina" }} onFilterChange={vi.fn()} onReset={onReset} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(onReset).toHaveBeenCalledOnce();
    expect(screen.getByRole("textbox", { name: "Cari anggota tim" })).toHaveValue("");
  });
});
