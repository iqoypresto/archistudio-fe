// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DashboardKpiCards } from "../DashboardKpiCards";
import { DashboardSystemOverviewPanel } from "../DashboardSystemOverviewPanel";
import { countDashboardSystemAlerts, DashboardSystemStatusBanner } from "../DashboardSystemStatusBanner";
import type { DashboardSystemOverview } from "../../types/dashboard.types";
function overview(): DashboardSystemOverview {
  return {
    projects: { running: 2, preparing: 1, completed: 3, archivedManual: 0, areasWithoutSiteManager: 0 },
    team: { totalActive: 8, inactiveCount: 1, ownerCount: 1, adminCount: 1, siteManagerCount: 2, supervisorCount: 4, unassignedAreasCount: 0, areasWithInactiveSupervisorCount: 0 },
    recentActivity: { days: 7, commsInCount: 2, commsOutCount: 3, drawingsCount: 4, documentsCount: null },
    payments: null,
  };
}
const metrics = { totalProjects: 2, activeAreas: 5, reportsSubmittedToday: 3, lateReports: 0 };
describe("Dashboard summary panels", () => {
  it("defaults optional metrics and clamps progress to accessible bounds", () => {
    const { rerender } = render(<DashboardKpiCards metrics={metrics} areas={[]} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByText("Tidak ada laporan terlambat")).toBeVisible();
    rerender(<DashboardKpiCards metrics={{ ...metrics, progressPct: 150, lateReports: 2, onTimeCount: 1, unreportedCount: 2, holidayCount: 1, unassignedCount: 1, requiredToday: 5 }} areas={[]} systemOverview={overview()} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByText(/1 belum di-plot.*1 libur rutin/)).toBeVisible();
    expect(screen.getByText("Terlambat tetap dapat dikirim")).toBeVisible();
    rerender(<DashboardKpiCards metrics={{ ...metrics, progressPct: -20 }} areas={[]} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });
  it("totals configuration alerts and opens the system tab", () => {
    expect(countDashboardSystemAlerts()).toBe(0);
    const data = overview();
    expect(countDashboardSystemAlerts(data)).toBe(0);
    data.projects.areasWithoutSiteManager = 1;
    data.team.unassignedAreasCount = 2;
    data.team.areasWithInactiveSupervisorCount = 3;
    data.payments = { unpaidCount: 4, overdueUnpaidCount: 4, totalUnpaidAmount: 1000, freelanceUnpaidCount: 2, agentUnpaidCount: 2 };
    expect(countDashboardSystemAlerts(data)).toBe(10);
    const open = vi.fn();
    const { rerender } = render(<DashboardSystemStatusBanner overview={data} alertCount={10} onOpenSystemTab={open} />);
    fireEvent.click(screen.getByRole("button", { name: "10 perhatian sistem" }));
    expect(open).toHaveBeenCalledOnce();
    expect(screen.getByText("5 comms")).toBeVisible();
    for (const count of [0, 1]) {
      data.payments.overdueUnpaidCount = 0; data.payments.unpaidCount = count;
      rerender(<DashboardSystemStatusBanner overview={data} alertCount={0} onOpenSystemTab={open} />);
      expect(screen.getByRole("button", { name: "Lihat ringkasan sistem" })).toBeVisible();
    }
    data.payments = null;
    rerender(<DashboardSystemStatusBanner overview={data} alertCount={0} onOpenSystemTab={open} />);
    expect(screen.queryByText(/Tagihan HR belum lunas/)).not.toBeInTheDocument();
  });
  it("shows healthy status and conditionally displays documents and payments", () => {
    const data = overview();
    const { rerender } = render(<DashboardSystemOverviewPanel overview={data} />);
    expect(screen.getByText(/Tidak ada temuan konfigurasi/)).toBeVisible();
    expect(screen.queryByText("Document Out (Quotation/BAST/Invoice)")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Kelola Proyek/ })).toHaveAttribute("href", "/office/projects");
    expect(screen.getByRole("link", { name: /Anggota Tim/ })).toHaveAttribute("href", "/office/members");
    data.recentActivity.documentsCount = 2;
    data.payments = { unpaidCount: 1, overdueUnpaidCount: 1, totalUnpaidAmount: 1000, freelanceUnpaidCount: 1, agentUnpaidCount: 0 };
    rerender(<DashboardSystemOverviewPanel overview={data} />);
    expect(screen.queryByText(/Tidak ada temuan konfigurasi/)).not.toBeInTheDocument();
    expect(screen.getByText("Document Out (Quotation/BAST/Invoice)")).toBeVisible();
    expect(screen.getByRole("link", { name: "Freelance" })).toHaveAttribute("href", "/office/hr/freelance/payment");
    data.payments.totalUnpaidAmount = 0; data.payments.overdueUnpaidCount = 0;
    for (const key of ["areasWithoutSiteManager", "unassignedAreasCount", "areasWithInactiveSupervisorCount"] as const) {
      data.projects.areasWithoutSiteManager = key === "areasWithoutSiteManager" ? 1 : 0;
      data.team.unassignedAreasCount = key === "unassignedAreasCount" ? 1 : 0;
      data.team.areasWithInactiveSupervisorCount = key === "areasWithInactiveSupervisorCount" ? 1 : 0;
      rerender(<DashboardSystemOverviewPanel overview={data} />);
      expect(screen.queryByText(/Tidak ada temuan konfigurasi/)).not.toBeInTheDocument();
    }
  });
});
