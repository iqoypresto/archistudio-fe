// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DashboardAreaToolbar, DashboardSupervisorToolbar } from "../DashboardPanelToolbars";
import { DashboardFilterBar } from "../DashboardFilterBar";
const state = vi.hoisted(() => ({ projects: undefined as { data: { id: string; code: string; name: string }[] } | undefined }));
vi.mock("../../../projects/hooks/project.hooks", () => ({ useProjectsQuery: () => ({ data: state.projects }) }));
async function choose(name: string) {
  fireEvent.click(screen.getByRole("combobox", { name: "Filter proyek" }));
  const option = await screen.findByRole("option", { name });
  fireEvent.pointerDown(option, { pointerType: "mouse" }); fireEvent.click(option);
}
describe("Dashboard filtering controls", () => {
  it("forwards area search and status selections", () => {
    const search = vi.fn(), status = vi.fn();
    render(<DashboardAreaToolbar search="" onSearchChange={search} statusFilter="ALL" onStatusFilterChange={status} />);
    fireEvent.change(screen.getByLabelText("Cari kode area, proyek, atau supervisor"), { target: { value: "Tower" } });
    expect(search).toHaveBeenCalledWith("Tower");
    fireEvent.click(screen.getByRole("radio", { name: "Belum Lapor" }));
    expect(status).toHaveBeenCalledWith("UNREPORTED");
    fireEvent.click(screen.getByRole("radio", { name: "Terlambat" }));
    expect(status).toHaveBeenCalledWith("LATE");
  });
  it("forwards supervisor period and discipline selections", () => {
    const from = vi.fn(), to = vi.fn(), tier = vi.fn();
    const { rerender } = render(<DashboardSupervisorToolbar dateFrom="" dateTo="" onDateFromChange={from} onDateToChange={to} tierFilter="ALL" onTierFilterChange={tier} />);
    fireEvent.change(screen.getByLabelText("Dari tanggal"), { target: { value: "2026-01-01" } });
    fireEvent.change(screen.getByLabelText("Sampai tanggal"), { target: { value: "2026-02-01" } });
    expect(from).toHaveBeenCalledWith("2026-01-01"); expect(to).toHaveBeenCalledWith("2026-02-01");
    fireEvent.click(screen.getByRole("radio", { name: "< 60%" })); expect(tier).toHaveBeenCalledWith("LOW");
    rerender(<DashboardSupervisorToolbar dateFrom="2026-01-01" dateTo="2026-02-01" onDateFromChange={from} onDateToChange={to} tierFilter="LOW" onTierFilterChange={tier} />);
    expect(screen.getByLabelText("Dari tanggal")).toHaveAttribute("max", "2026-02-01");
    expect(screen.getByLabelText("Sampai tanggal")).toHaveAttribute("min", "2026-01-01");
  });
  it("selects project scopes, changes business date and opens PDF export", async () => {
    const change = vi.fn(), date = vi.fn(), exportPdf = vi.fn();
    const props = { projectId: "", onProjectChange: change, targetDate: "2026-02-01", onTargetDateChange: date, onOpenExportDialog: exportPdf };
    state.projects = undefined;
    const { rerender } = render(<DashboardFilterBar {...props} />);
    expect(screen.getByRole("combobox")).toHaveTextContent("Semua Proyek");
    state.projects = { data: [{ id: "p", code: "P", name: "Tower" }] };
    rerender(<DashboardFilterBar {...props} />);
    await choose("P · Tower"); expect(change).toHaveBeenCalledWith("p");
    rerender(<DashboardFilterBar {...props} projectId="p" />);
    expect(screen.getByRole("combobox")).toHaveTextContent("P · Tower");
    await choose("Semua Proyek"); expect(change).toHaveBeenCalledWith("");
    fireEvent.change(screen.getByLabelText("Tanggal bisnis"), { target: { value: "2026-02-02" } });
    expect(date).toHaveBeenCalledWith("2026-02-02");
    fireEvent.click(screen.getByRole("button", { name: /Export PDF/ }));
    expect(exportPdf).toHaveBeenCalledOnce();
  });
});
