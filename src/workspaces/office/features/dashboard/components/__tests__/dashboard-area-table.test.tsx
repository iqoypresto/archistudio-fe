// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DashboardAreaTable } from "../DashboardAreaTable";
import type { DashboardAreaStatusItem } from "../../types/dashboard.types";
const area: DashboardAreaStatusItem = {
  areaId: "a", areaCode: "A", areaName: "Lobby", projectId: "p", projectCode: "P", projectName: "Tower", projectTimezone: "Asia/Jakarta",
  supervisor: { id: "s", name: "Budi", jobTitle: "Pengawas", role: "SUPERVISOR", isActive: true },
  status: "TERKIRIM", reportId: "r", reportNumber: "RPT-1", submittedAt: "2026-02-01T03:00:00Z", isLate: false,
};
describe("Dashboard area status", () => {
  it("explains empty filtered results", () => {
    render(<DashboardAreaTable areas={[]} />);
    expect(screen.getByText("Tidak ada area yang cocok dengan filter yang dipilih.")).toBeVisible();
  });
  it("renders responsive details and links with active supervisor information", () => {
    render(<DashboardAreaTable areas={[area]} />);
    expect(screen.getAllByText("Tepat Waktu")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Lihat Detail" })).toHaveAttribute("href", "/office/reports/r");
    expect(screen.getByRole("link", { name: "Detail" })).toHaveAttribute("href", "/office/reports/r");
    expect(screen.getAllByText(/10:00.*RPT-1/)).toHaveLength(2);
  });
  it("shows absent assignments and missing reports without detail links", () => {
    render(<DashboardAreaTable areas={[{ ...area, supervisor: null, status: "BELUM_LAPOR", reportId: null, reportNumber: null, submittedAt: null }]} />);
    expect(screen.getByText("Supervisor belum ditugaskan")).toBeVisible();
    expect(screen.getByText("Belum ditugaskan")).toBeVisible();
    expect(screen.getByText("Belum mengirim laporan.")).toBeVisible();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
  it("flags inactive supervisors, late reports, and legacy supervisors without roles", () => {
    render(<DashboardAreaTable areas={[{ ...area, supervisor: { ...area.supervisor!, role: undefined, isActive: false }, status: "TERLAMBAT", isLate: true, submittedAt: null }]} />);
    expect(screen.getByText("Akun pengawas nonaktif · perlu diganti")).toBeVisible();
    expect(screen.getByText("Akun nonaktif · perlu diganti")).toBeVisible();
    expect(screen.getAllByText("Diunggah Terlambat")).toHaveLength(2);
    expect(screen.getByText("Dikirim setelah batas waktu")).toBeVisible();
    expect(screen.getAllByText("RPT-1")).toHaveLength(2);
  });
});
