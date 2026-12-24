// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { SiteManagerReportListItem } from "../../types/site-manager-report.types";
import { ManagerRoutineReportDetail } from "../ManagerRoutineReportDetail";

vi.mock("@/shared/components/reports/SiteManagerPdfButton", () => ({ SiteManagerPdfButton: ({ reportId, surface, label }: { reportId: string; surface: string; label: string }) => <button>{`${label} ${surface} ${reportId}`}</button> }));
vi.mock("../ManagerReportRecord", () => ({ ManagerReportRecord: ({ backLabel, action, onBack, children }: { backLabel: string; action: ReactNode; onBack: () => void; children: ReactNode }) => <article><button onClick={onBack}>{backLabel}</button>{action}{children}</article> }));
vi.mock("../ManagerReportPdfButton", () => ({ ManagerReportPdfButton: ({ reportId, reportLabel }: { reportId: string; reportLabel: string }) => <button>{`PDF ${reportId} ${reportLabel}`}</button> }));
vi.mock("../ManagerRoutineReportSummary", () => ({ ManagerRoutineReportSummary: ({ report }: { report: SiteManagerReportListItem }) => <h2>{report.area.name}</h2> }));
vi.mock("../ManagerReportPhotoSection", () => ({ ManagerReportPhotoSection: ({ photos }: { photos: unknown[] }) => <p>{photos.length} photos</p> }));

const report = {
  id: "report-1", type: "URGENT", area: { name: "Area Barat" }, bodyBlocks: [{ type: "bullet", text: "Perbaikan dimulai." }, { type: "paragraph", text: "Material tiba." }], photos: undefined,
} as unknown as SiteManagerReportListItem;

describe("ManagerRoutineReportDetail", () => {
  it("renders a Site Manager PDF action and maps bullet and paragraph blocks", () => {
    const onBack = vi.fn();
    render(<ManagerRoutineReportDetail report={report} surface="fields/site-manager" onBack={onBack} />);
    expect(screen.getByRole("button", { name: "PDF report-1 Laporan Mendesak: Area Barat" })).toBeInTheDocument();
    expect(screen.getByText("•")).toBeInTheDocument();
    expect(screen.getByText("Perbaikan dimulai.")).toBeInTheDocument();
    expect(screen.getByText("Material tiba.")).toBeInTheDocument();
    expect(screen.getByText("0 photos")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Kembali ke Riwayat Laporan" }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  it("uses the Office PDF action for an empty routine report", () => {
    render(<ManagerRoutineReportDetail report={{ ...report, type: "WEEKLY", bodyBlocks: [], photos: [] } as unknown as SiteManagerReportListItem} surface="office" onBack={vi.fn()} />);
    expect(screen.getByRole("button", { name: "PDF office report-1" })).toBeInTheDocument();
    expect(screen.queryByText("•")).not.toBeInTheDocument();
    expect(screen.getByText("0 photos")).toBeInTheDocument();
  });
});
