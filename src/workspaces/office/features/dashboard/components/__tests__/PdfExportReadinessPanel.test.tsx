// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type {
  AreaDailyStatusType,
  DashboardAreaStatusItem,
  DashboardSummaryResponse,
} from "@/workspaces/office/features/dashboard/types/dashboard.types";
import { PdfExportReadinessPanel } from "../PdfExportReadinessPanel";

const mocks = vi.hoisted(() => ({
  queryResult: {} as Record<string, unknown>,
  calls: [] as unknown[][],
}));

vi.mock("@/workspaces/office/features/dashboard/hooks/dashboard.hooks", () => ({
  useDashboardSummary: (...args: unknown[]) => {
    mocks.calls.push(args);
    return mocks.queryResult;
  },
}));

const area = (status: AreaDailyStatusType, areaName: string, index: number): DashboardAreaStatusItem => ({
  areaId: `area-${index}`,
  areaCode: `A-${String(index).padStart(2, "2")}`,
  areaName,
  projectId: "project-1",
  projectCode: "PRJ-01",
  projectName: "Villa Melati",
  projectTimezone: "Asia/Jakarta",
  supervisor: null,
  status,
  reportId: status === "TERKIRIM" ? `report-${index}` : null,
  reportNumber: null,
  submittedAt: null,
  isLate: status === "TERLAMBAT",
});

const summary = (areas: DashboardAreaStatusItem[]): DashboardSummaryResponse => ({
  metrics: {
    totalProjects: 1,
    activeAreas: areas.length,
    reportsSubmittedToday: 2,
    lateReports: 1,
    unreportedCount: 3,
    requiredToday: 5,
  },
  targetDate: "2026-12-23",
  areas,
});

function setup({
  projectId = "project-1",
  date = "2026-12-23",
  projectStatus,
  data = summary([]),
  hasData = true,
  isLoading = false,
}: {
  projectId?: string;
  date?: string;
  projectStatus?: "PERSIAPAN" | "BERJALAN" | "SELESAI";
  data?: DashboardSummaryResponse | undefined;
  hasData?: boolean;
  isLoading?: boolean;
} = {}) {
  mocks.queryResult = { data: hasData ? data : undefined, isLoading };
  mocks.calls = [];
  const view = render(<PdfExportReadinessPanel projectId={projectId} date={date} projectStatus={projectStatus} />);
  return { ...view };
}

describe("PdfExportReadinessPanel", () => {
  beforeEach(() => vi.clearAllMocks());

  it("asks for both project and date before checking report readiness", () => {
    setup({ projectId: "", date: "2026-12-23" });

    expect(screen.getByText("Pilih proyek dan tanggal terlebih dahulu untuk mengecek kelengkapan laporan tiap area.")).toBeInTheDocument();
    expect(mocks.calls[0]).toEqual([{}, { enabled: false }]);
  });

  it("explains preparation and completed projects without running the dashboard query", () => {
    const view = setup({ projectStatus: "PERSIAPAN" });
    expect(screen.getByText("Persiapan")).toBeInTheDocument();
    expect(screen.getByText(/belum masuk pemantauan harian aktif/)).toBeInTheDocument();
    expect(mocks.calls[0]).toEqual([{ projectId: "project-1", date: "2026-12-23" }, { enabled: false }]);

    view.rerender(<PdfExportReadinessPanel projectId="project-1" date="2026-12-23" projectStatus="SELESAI" />);
    expect(screen.getByText("Selesai")).toBeInTheDocument();
    expect(screen.getByText(/Ekspor PDF historis tetap diproses oleh server sesuai laporan/)).toBeInTheDocument();
    expect(mocks.calls.at(-1)?.[1]).toEqual({ enabled: false });
  });

  it("shows a loading message while the readiness query has no data", () => {
    setup({ data: undefined, hasData: false, isLoading: true, projectStatus: "BERJALAN" });
    expect(screen.getByText("Memeriksa kelengkapan laporan area...")).toBeInTheDocument();
    expect(mocks.calls[0]).toEqual([{ projectId: "project-1", date: "2026-12-23" }, { enabled: true }]);
  });

  it("shows empty-area guidance and zeroed counts when no areas exist", () => {
    const emptyData = summary([]);
    emptyData.metrics = { ...emptyData.metrics, reportsSubmittedToday: 0, requiredToday: 0, unreportedCount: 0 };
    setup({ data: emptyData, projectStatus: "BERJALAN" });
    expect(screen.getByText("0 / 0 area terkirim")).toBeInTheDocument();
    expect(screen.getByText("Belum ada area aktif terdaftar pada proyek ini.")).toBeInTheDocument();
  });

  it("shows submitted, late, missing, holiday, unassigned and out-of-schedule rows with counts", () => {
    const areas = [
      area("TERKIRIM", "Area Terkirim", 1),
      area("TERLAMBAT", "Area Terlambat", 2),
      area("BELUM_LAPOR", "Area Belum Lapor", 3),
      area("LIBUR_RUTIN", "Area Libur", 4),
      area("BELUM_DITUGASKAN", "Area Belum Ditugaskan", 5),
      area("DI_LUAR_JADWAL", "Area Di Luar Jadwal", 6),
    ];
    setup({ data: summary(areas), projectStatus: "BERJALAN" });

    expect(screen.getByText("2 / 5 area terkirim")).toBeInTheDocument();
    for (const label of ["Terkirim", "Terlambat", "Belum Lapor", "Libur Rutin", "Belum Ditugaskan", "Di Luar Jadwal"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    for (const name of areas.map((item) => item.areaName)) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
  });
});
