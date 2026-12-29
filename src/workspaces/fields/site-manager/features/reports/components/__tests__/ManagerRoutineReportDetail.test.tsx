// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { SiteManagerReportListItem } from "../../types/site-manager-report.types";
import { ManagerRoutineReportDetail } from "../ManagerRoutineReportDetail";

vi.mock("../ManagerReportRecord", () => ({ ManagerReportRecord: ({ backLabel, action, onBack, children }: { backLabel: string; action: ReactNode; onBack: () => void; children: ReactNode }) => <article><button onClick={onBack}>{backLabel}</button>{action}{children}</article> }));
vi.mock("../ManagerReportPdfButton", () => ({ ManagerReportPdfButton: ({ reportId, reportLabel }: { reportId: string; reportLabel: string }) => <button>{`PDF ${reportId} ${reportLabel}`}</button> }));
vi.mock("../ManagerRoutineReportSummary", () => ({ ManagerRoutineReportSummary: ({ report }: { report: SiteManagerReportListItem }) => <h2>{report.area.name}</h2> }));
vi.mock("../ManagerReportPhotoSection", () => ({ ManagerReportPhotoSection: ({ photos, viewerSubtitle }: { photos: unknown[]; viewerSubtitle?: string }) => <p>{photos.length} photos{viewerSubtitle ? ` · ${viewerSubtitle}` : ""}</p> }));

const report = {
  id: "report-1", type: "URGENT", periodLabel: "28 Des 2026", author: { id: "u-1", name: "Dayat" }, area: { name: "Area Barat" }, bodyBlocks: [{ type: "bullet", text: "Perbaikan dimulai." }, { type: "paragraph", text: "Material tiba." }], photos: undefined,
} as unknown as SiteManagerReportListItem;

describe("ManagerRoutineReportDetail", () => {
  it("renders a Site Manager PDF action, narrative card, viewer subtitle, and bullet/paragraph blocks", () => {
    const onBack = vi.fn();
    render(<ManagerRoutineReportDetail report={report} onBack={onBack} />);
    expect(screen.getByRole("button", { name: "PDF report-1 Laporan Mendesak: Area Barat" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Isi Laporan" })).toBeInTheDocument();
    expect(screen.getByText("•")).toBeInTheDocument();
    expect(screen.getByText("Perbaikan dimulai.")).toBeInTheDocument();
    expect(screen.getByText("Material tiba.")).toBeInTheDocument();
    expect(screen.getByText("0 photos · Dayat · 28 Des 2026")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Kembali ke Riwayat Laporan" }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  it("renders an empty routine report without office coupling", () => {
    render(<ManagerRoutineReportDetail report={{ ...report, type: "WEEKLY", author: undefined, periodLabel: null, bodyBlocks: [], photos: [] } as unknown as SiteManagerReportListItem} onBack={vi.fn()} />);
    expect(screen.getByRole("button", { name: "PDF report-1 Laporan Rutin: Area Barat" })).toBeInTheDocument();
    expect(screen.queryByText("•")).not.toBeInTheDocument();
    expect(screen.getByText("0 photos")).toBeInTheDocument();
  });
});
