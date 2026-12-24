// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CommsFiltersBar } from "../CommsFiltersBar";
function props() { return { search: "", dateFrom: "", dateTo: "", direction: "" as "" | "INBOUND" | "OUTBOUND", onSearchChange: vi.fn(), onDateFromChange: vi.fn(), onDateToChange: vi.fn(), onDirectionChange: vi.fn(), onReset: vi.fn() }; }
async function choose(name: string) {
  fireEvent.click(screen.getByRole("combobox", { name: "Filter arah komunikasi" }));
  const option = await screen.findByRole("option", { name });
  fireEvent.pointerDown(option, { pointerType: "mouse" }); fireEvent.click(option);
}
describe("Comms list filters", () => {
  it("forwards search, date and direction selections and reset", async () => {
    const p = props();
    const { rerender } = render(<CommsFiltersBar {...p} />);
    expect(screen.queryByRole("button", { name: "Reset" })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Cari subjek atau isi catatan komunikasi"), { target: { value: "drawing" } });
    expect(p.onSearchChange).toHaveBeenCalledWith("drawing");
    fireEvent.change(screen.getByLabelText("Dari tanggal"), { target: { value: "2026-02-01" } });
    fireEvent.change(screen.getByLabelText("Sampai tanggal"), { target: { value: "2026-02-28" } });
    expect(p.onDateFromChange).toHaveBeenCalledWith("2026-02-01");
    expect(p.onDateToChange).toHaveBeenCalledWith("2026-02-28");
    await choose("Masuk");
    expect(p.onDirectionChange).toHaveBeenCalledWith("INBOUND");
    rerender(<CommsFiltersBar {...p} direction="INBOUND" dateFrom="2026-02-01" dateTo="2026-02-28" />);
    expect(screen.getByLabelText("Dari tanggal")).toHaveAttribute("max", "2026-02-28");
    expect(screen.getByLabelText("Sampai tanggal")).toHaveAttribute("min", "2026-02-01");
    await choose("Keluar");
    expect(p.onDirectionChange).toHaveBeenCalledWith("OUTBOUND");
    rerender(<CommsFiltersBar {...p} direction="OUTBOUND" />);
    await choose("Semua Arah");
    expect(p.onDirectionChange).toHaveBeenCalledWith("");
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(p.onReset).toHaveBeenCalledOnce();
  });
  it("hides a fixed direction filter but still permits reset of search filters", () => {
    const p = props();
    const { rerender } = render(<CommsFiltersBar {...p} hideDirectionFilter direction="INBOUND" />);
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    rerender(<CommsFiltersBar {...p} hideDirectionFilter search="a" />);
    expect(screen.getByRole("button", { name: "Reset" })).toBeVisible();
  });
});
