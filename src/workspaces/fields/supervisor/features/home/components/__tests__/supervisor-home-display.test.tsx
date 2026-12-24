// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { AuthUserProfile } from "@/core/types/auth.types";
import type { DailyReportListItem } from "@/workspaces/fields/supervisor/features/reports/types/report.types";
import { useAuthStore } from "@/core/auth/auth.store";
import { SupervisorHomeAssignmentSummary } from "../SupervisorHomeAssignmentSummary";
import { SupervisorHomeHeader } from "../SupervisorHomeHeader";
import { SupervisorHomeReportList } from "../SupervisorHomeReportList";

function user(overrides: Partial<AuthUserProfile> = {}): AuthUserProfile {
  return {
    id: "user-1",
    name: "Siti Aminah",
    username: "siti",
    phone: "08123456789",
    role: "SUPERVISOR",
    jobTitle: "Supervisor",
    ...overrides,
  };
}

function report(overrides: Partial<DailyReportListItem> = {}): DailyReportListItem {
  return {
    archivedAt: null,
    id: "report-1",
    reportNumber: "LAP-2025-001",
    reportDate: "2025-08-09",
    reportType: "WORK",
    status: "SUBMITTED",
    isLate: false,
    lateLabel: null,
    submittedAt: null,
    signedByName: null,
    signedByTitle: null,
    photoCount: 0,
    area: { id: "area-1", code: "A1", name: "Area Utara" },
    project: { id: "project-1", code: "PRJ1", name: "Gedung Contoh", timezone: "Asia/Jakarta" },
    supervisor: { id: "user-1", name: "Siti Aminah", jobTitle: "Supervisor" },
    ...overrides,
  };
}

describe("supervisor home display components", () => {
  afterEach(() => {
    useAuthStore.setState({ user: null });
    vi.useRealTimers();
  });

  it.each([
    ["2025-01-01T02:59:00.000Z", "Selamat pagi"],
    ["2025-01-01T04:00:00.000Z", "Selamat siang"],
    ["2025-01-01T08:00:00.000Z", "Selamat sore"],
    ["2025-01-01T12:00:00.000Z", "Selamat malam"],
  ])("shows the %s-time greeting for Jakarta", (instant, greeting) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(instant));
    useAuthStore.setState({ user: user({ name: "  Siti Aminah  " }) });

    render(<SupervisorHomeHeader />);

    expect(screen.getByRole("heading", { name: "Siti Aminah" })).toBeInTheDocument();
    expect(screen.getByText(`${greeting},`)).toBeInTheDocument();
    expect(screen.getByText("SA")).toBeInTheDocument();
    expect(screen.getByText("Rabu, 1 Januari 2025")).toBeInTheDocument();
  });

  it("uses role and generic-name fallbacks and hides header text while loading", () => {
    const { rerender, container } = render(<SupervisorHomeHeader />);
    useAuthStore.setState({ user: user({ name: "   " }) });
    rerender(<SupervisorHomeHeader />);

    expect(screen.getByRole("heading", { name: "Supervisor" })).toBeInTheDocument();
    expect(screen.getByText("S", { selector: "span" })).toBeInTheDocument();

    useAuthStore.setState({ user: null });
    rerender(<SupervisorHomeHeader loading />);
    expect(container.querySelector(".spv-text-display")?.textContent?.trim()).toBe("");
    expect(screen.queryByText("Pengguna")).not.toBeInTheDocument();
  });

  it("renders assignment counts, unavailable values, loading skeletons, and retry state", () => {
    const retry = vi.fn();
    const { rerender } = render(<SupervisorHomeAssignmentSummary
      counts={{ onTime: 4, late: null, missing: 2 }} scopeLabel="2 area tugas aktif" loading={false} error={false} onRetry={retry}
    />);

    expect(screen.getByLabelText("Tepat Waktu: 4")).toBeInTheDocument();
    expect(screen.getByLabelText("Terlambat: data tidak tersedia")).toHaveTextContent("—");
    expect(screen.getByText("2 area tugas aktif")).toBeInTheDocument();

    rerender(<SupervisorHomeAssignmentSummary
      counts={{ onTime: 4, late: 1, missing: 2 }} scopeLabel="Area Utara / Gedung Contoh" loading error onRetry={retry}
    />);
    expect(screen.queryByText("Data analisis belum dapat dimuat.")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Tepat Waktu: 4")).not.toBeInTheDocument();
    expect(document.querySelector('[aria-busy="true"]')).toBeInTheDocument();

    rerender(<SupervisorHomeAssignmentSummary
      counts={{ onTime: 4, late: 1, missing: 2 }} scopeLabel="Area Utara / Gedung Contoh" loading={false} error onRetry={retry}
    />);
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it("shows report links with formatted or raw dates and handles empty, loading, and error states", () => {
    const retry = vi.fn();
    const { rerender } = render(<SupervisorHomeReportList
      reports={[report(), report({ id: "report-invalid", reportDate: "bad-date" })]}
      loading={false} failed={false} retry={retry}
    />);

    expect(screen.getByRole("link", { name: /9 Agu 2025/ })).toHaveAttribute("href", "/fields/supervisor/reports/report-1");
    expect(screen.getByRole("link", { name: /bad-date/ })).toHaveAttribute("href", "/fields/supervisor/reports/report-invalid");
    expect(screen.getByRole("button", { name: /Lihat semua/ })).toHaveAttribute("href", "/fields/supervisor/history");

    rerender(<SupervisorHomeReportList reports={[]} loading={false} failed={false} retry={retry} />);
    expect(screen.getByText("Belum ada laporan terkirim")).toBeInTheDocument();

    rerender(<SupervisorHomeReportList reports={undefined} loading failed={false} retry={retry} />);
    expect(screen.getByRole("status", { name: "Memuat konten halaman" })).toBeInTheDocument();

    rerender(<SupervisorHomeReportList reports={undefined} loading={false} failed error={new Error("Server error")} retry={retry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Server error");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(retry).toHaveBeenCalledOnce();
  });
});
