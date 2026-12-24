// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MonthYearSelect } from "../MonthYearSelect";
async function choose(trigger: string, option: string) {
  fireEvent.click(screen.getByRole("combobox", { name: trigger }));
  const item = await screen.findByRole("option", { name: option });
  fireEvent.pointerDown(item, { pointerType: "mouse" });
  fireEvent.click(item);
}
describe("Report month and year selection", () => {
  it("changes month while preserving an out-of-range selected year", async () => {
    const change = vi.fn();
    render(<MonthYearSelect value="2000-02" onChange={change} />);
    expect(screen.getByRole("combobox", { name: "Pilih bulan kalender" })).toHaveTextContent("Februari");
    expect(screen.getByRole("combobox", { name: "Pilih tahun kalender" })).toHaveTextContent("2000");
    await choose("Pilih bulan kalender", "Maret");
    expect(change).toHaveBeenCalledWith("2000-03");
  });
  it("uses January and the current year for an invalid value and changes year", async () => {
    const change = vi.fn();
    render(<MonthYearSelect value="invalid-99" onChange={change} />);
    expect(screen.getByRole("combobox", { name: "Pilih bulan kalender" })).toHaveTextContent("Januari");
    const year = new Date().getFullYear();
    expect(screen.getByRole("combobox", { name: "Pilih tahun kalender" })).toHaveTextContent(String(year));
    await choose("Pilih tahun kalender", String(year - 1));
    expect(change).toHaveBeenCalledWith(`${year - 1}-01`);
  });
});
