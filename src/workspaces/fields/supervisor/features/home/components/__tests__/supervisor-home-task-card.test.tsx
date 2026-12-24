// @vitest-environment jsdom
import { createElement, type HTMLAttributes } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { SupervisorAreaTaskStatus } from "@/workspaces/fields/supervisor/features/reports/types/report-obligation.types";
import { SupervisorHomeTaskCard } from "../SupervisorHomeTaskCard";

const motionState = vi.hoisted(() => ({ reduced: false }));

vi.mock("motion/react", () => ({
  motion: {
    span: ({ children, animate, transition, initial, ...props }: HTMLAttributes<HTMLSpanElement> & Record<string, unknown>) =>
      createElement("span", { ...props, "data-animate": JSON.stringify(animate), "data-transition": JSON.stringify(transition), "data-initial": String(initial) }, children),
  },
  useReducedMotion: () => motionState.reduced,
}));

function area(overrides: Partial<SupervisorAreaTaskStatus> = {}): SupervisorAreaTaskStatus {
  return {
    areaId: "area-1",
    areaCode: "A-1",
    areaName: "Area Utama",
    projectId: "project-1",
    projectCode: "P-1",
    projectName: "Project Satu",
    projectLocation: "Jakarta",
    timezone: "Asia/Jakarta",
    routineHolidays: [],
    assignmentStartDate: "2026-01-01",
    assignmentEndDate: null,
    nextAllowedReportDate: null,
    wouldBeLate: false,
    pendingDates: [],
    overdueDates: [],
    todayDate: "2026-12-22",
    isTodayRestDay: false,
    isTodaySubmitted: false,
    ...overrides,
  };
}

describe("SupervisorHomeTaskCard", () => {
  it("shows loading state and retries failed summary requests", () => {
    const retry = vi.fn();
    const { rerender } = render(<SupervisorHomeTaskCard areas={undefined} loading failed={false} retry={retry} />);
    expect(screen.getByLabelText("Memuat status laporan")).toBeInTheDocument();
    rerender(<SupervisorHomeTaskCard areas={undefined} loading={false} failed retry={retry} />);
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it("shows an empty state when there are no assigned areas", () => {
    render(<SupervisorHomeTaskCard areas={[]} loading={false} failed={false} retry={vi.fn()} />);
    expect(screen.getByText("Belum ada project aktif")).toBeInTheDocument();
  });

  it("offers the report action when an area has pending dates", () => {
    motionState.reduced = false;
    const { container } = render(<SupervisorHomeTaskCard areas={[area({ pendingDates: ["2026-12-22"] })]} loading={false} failed={false} retry={vi.fn()} />);
    expect(screen.getByText("Ada laporan yang perlu diisi")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Isi Laporan Sekarang/ })).toHaveAttribute("href", "/fields/supervisor/reports");
    expect(container.querySelector("[data-animate]")?.getAttribute("data-animate")).toBe('{"opacity":[1,0.55,1]}');
  });

  it("uses a static status icon when reduced motion is requested", () => {
    motionState.reduced = true;
    const { container } = render(<SupervisorHomeTaskCard areas={[area({ pendingDates: ["2026-12-22"] })]} loading={false} failed={false} retry={vi.fn()} />);
    expect(container.querySelector("[data-animate]")?.getAttribute("data-animate")).toBe('{"opacity":1}');
    motionState.reduced = false;
  });

  it("distinguishes rest days, completed reports, and the no-waiting fallback", () => {
    const { rerender } = render(<SupervisorHomeTaskCard areas={[area({ isTodayRestDay: true })]} loading={false} failed={false} retry={vi.fn()} />);
    expect(screen.getByText("Tidak ada laporan yang perlu diisi")).toBeInTheDocument();
    rerender(<SupervisorHomeTaskCard areas={[area({ isTodaySubmitted: true })]} loading={false} failed={false} retry={vi.fn()} />);
    expect(screen.getByText("Tidak ada laporan lagi yang perlu diisi")).toBeInTheDocument();
    rerender(<SupervisorHomeTaskCard areas={[area({ isTodaySubmitted: false, isTodayRestDay: false })]} loading={false} failed={false} retry={vi.fn()} />);
    expect(screen.getByText(/saat ini tidak ada laporan yang menunggu/)).toBeInTheDocument();
  });
});
