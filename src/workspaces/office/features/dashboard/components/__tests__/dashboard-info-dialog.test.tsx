// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DashboardInfoDialog } from "../DashboardInfoDialog";
describe("Dashboard guidance", () => {
  it("explains status monitoring, filtering, discipline and PDF exports", () => {
    render(<DashboardInfoDialog />);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("heading", { name: "Tentang Dashboard Monitoring" })).toBeVisible();
    expect(screen.getByText("Status laporan hari ini untuk setiap area.")).toBeVisible();
    expect(screen.getByText("Filter project dan status untuk mempersempit daftar area.")).toBeVisible();
    expect(screen.getByText("Rekap laporan tepat waktu dan terlambat untuk setiap Supervisor.")).toBeVisible();
    expect(screen.getByText("Export PDF laporan berdasarkan project dan tanggal pilihan.")).toBeVisible();
  });
});
