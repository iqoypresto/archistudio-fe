// @vitest-environment jsdom

import type { ReactNode } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { GeneratedPdfFile } from "@/workspaces/office/features/daily-reports/api/pdf-export.api";
import { PeriodPdfExportContent } from "../PeriodPdfExportContent";

const mocks = vi.hoisted(() => ({
  projectQuery: vi.fn(),
  monthly: { mutate: vi.fn(), reset: vi.fn(), isPending: false as boolean, isError: false as boolean, error: null as unknown },
  daily: { mutate: vi.fn(), reset: vi.fn(), isPending: false as boolean, isError: false as boolean, error: null as unknown },
}));

vi.mock("@/workspaces/office/features/projects/hooks/project.hooks", () => ({ useProjectDetailQuery: mocks.projectQuery }));
vi.mock("@/workspaces/office/features/dashboard/hooks/dashboard.hooks", () => ({
  useFetchMonthlyReportPdfMutation: () => mocks.monthly,
  useFetchDailyReportRangePdfMutation: () => mocks.daily,
}));

vi.mock("@/workspaces/office/features/projects/components/ProjectChildBackLink", () => ({
  ProjectChildBackLink: ({ projectId }: { projectId: string }) => <a href={`/office/projects/${projectId}`}>Kembali ke project</a>,
}));

vi.mock("@/shared/components/ui/PageHeader", () => ({
  PageHeader: ({ title, kicker, titleSuffix }: { title: string; kicker?: ReactNode; titleSuffix?: ReactNode }) => (
    <header><p>{kicker}</p><h1>{title}</h1>{titleSuffix}</header>
  ),
}));
vi.mock("@/shared/components/ui/PageInfoDialog", () => ({ PageInfoDialog: ({ title }: { title: string }) => <button type="button">{title}</button> }));

vi.mock("../MonthYearSelect", () => ({
  MonthYearSelect: ({ value, onChange }: { value: string; onChange: (value: string) => void }) => (
    <input aria-label="Bulan kalender" type="month" value={value} onChange={(event) => onChange(event.target.value)} />
  ),
}));

vi.mock("../PeriodPdfSummaryCard", () => ({
  PeriodPdfSummaryCard: ({ isMonthly }: { isMonthly: boolean }) => <aside>{isMonthly ? "Monthly summary" : "Daily summary"}</aside>,
}));
vi.mock("../PeriodReportPreviewPanel", () => ({
  PeriodMonthlyPreviewPanel: ({ projectId, month }: { projectId: string; month: string }) => <section>Monthly preview {projectId} {month}</section>,
  PeriodDailyPreviewPanel: ({ projectId, fromDate, toDate, validRange }: { projectId: string; fromDate: string; toDate: string; validRange: boolean }) => (
    <section>Daily preview {projectId} {fromDate} {toDate} valid={String(validRange)}</section>
  ),
}));
vi.mock("@/shared/components/files/ProjectFilePreviewDialog", () => ({
  ProjectFilePreviewDialog: ({ file, onClose }: { file: { id: string; fileName: string; sizeBytes: number; mimeType: string } | null; onClose: () => void }) => file ? (
    <div role="dialog" aria-label="PDF preview">
      <p>{file.id} · {file.fileName} · {file.sizeBytes} bytes · {file.mimeType}</p>
      <button type="button" onClick={onClose}>Close PDF preview</button>
    </div>
  ) : null,
}));

const project = { id: "project-1", code: "PRJ-01", name: "Gedung Utama", timezone: "Asia/Jakarta" };

function runPdfSuccess(mutation: { mutate: ReturnType<typeof vi.fn> }, generated: GeneratedPdfFile) {
  const call = mutation.mutate.mock.calls.at(-1);
  const options = call?.[1] as { onSuccess: (file: GeneratedPdfFile) => void } | undefined;
  if (!options) throw new Error("PDF success callback was not provided");
  act(() => options.onSuccess(generated));
}

describe("PeriodPdfExportContent", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-23T03:00:00.000Z"));
    vi.clearAllMocks();
    Object.assign(mocks.monthly, { isPending: false, isError: false, error: null });
    Object.assign(mocks.daily, { isPending: false, isError: false, error: null });
    mocks.projectQuery.mockReturnValue({ data: project });
  });

  afterEach(() => vi.useRealTimers());

  it("shows the monthly mode, presets the month, and submits the selected period", () => {
    render(<PeriodPdfExportContent projectId="project-1" mode="monthly" />);

    expect(screen.getByRole("heading", { name: "Laporan Bulanan" })).toBeInTheDocument();
    expect(screen.getByText("PRJ-01 · Gedung Utama")).toBeInTheDocument();
    expect(screen.getByLabelText("Bulan kalender")).toHaveValue("2026-12");
    expect(screen.getByText("Monthly preview project-1 2026-12")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Bulan Lalu" }));
    expect(screen.getByLabelText("Bulan kalender")).toHaveValue("2026-11");
    expect(mocks.monthly.reset).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Pratinjau & Unduh PDF Bulanan" }));
    expect(mocks.monthly.mutate).toHaveBeenCalledWith({ projectId: "project-1", month: "2026-11" }, expect.objectContaining({ onSuccess: expect.any(Function) }));
  });

  it("applies all daily range presets and resets the range mutation", () => {
    render(<PeriodPdfExportContent projectId="project-1" mode="daily" />);
    const fromDate = screen.getByLabelText("Tanggal Awal");
    const toDate = screen.getByLabelText("Tanggal Akhir");
    expect(fromDate).toHaveValue("2026-12-17");
    expect(toDate).toHaveValue("2026-12-23");
    expect(screen.getByText(/7 hari kalender/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Minggu Ini" }));
    expect(fromDate).toHaveValue("2026-12-21");
    expect(toDate).toHaveValue("2026-12-23");
    fireEvent.click(screen.getByRole("button", { name: "Minggu Lalu" }));
    expect(fromDate).toHaveValue("2026-12-14");
    expect(toDate).toHaveValue("2026-12-20");
    fireEvent.click(screen.getByRole("button", { name: "7 Hari Terakhir" }));
    expect(fromDate).toHaveValue("2026-12-17");
    expect(toDate).toHaveValue("2026-12-23");
    expect(mocks.daily.reset).toHaveBeenCalledTimes(3);
  });

  it("blocks reversed and overlong daily ranges with distinct explanations", () => {
    render(<PeriodPdfExportContent projectId="project-1" mode="daily" />);
    fireEvent.change(screen.getByLabelText("Tanggal Awal"), { target: { value: "2026-12-24" } });
    expect(screen.getByRole("alert")).toHaveTextContent("Tanggal mulai tidak boleh lebih akhir dari tanggal selesai.");
    expect(screen.getByRole("button", { name: "Pratinjau & Unduh PDF Rentang" })).toBeDisabled();

    fireEvent.change(screen.getByLabelText("Tanggal Awal"), { target: { value: "2026-12-01" } });
    expect(screen.getByRole("alert")).toHaveTextContent("Rentang terpilih 23 hari melebihi batas maksimal 7 hari kalender.");
    expect(screen.getByRole("button", { name: "Pratinjau & Unduh PDF Rentang" })).toBeDisabled();
  });

  it("submits a valid daily range and opens the generated PDF preview", () => {
    const blob = new Blob(["pdf bytes"], { type: "application/pdf" });
    render(<PeriodPdfExportContent projectId="project-1" mode="daily" />);
    fireEvent.click(screen.getByRole("button", { name: "Pratinjau & Unduh PDF Rentang" }));

    expect(mocks.daily.mutate).toHaveBeenCalledWith(
      { projectId: "project-1", fromDate: "2026-12-17", toDate: "2026-12-23" },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    runPdfSuccess(mocks.daily, { blob, fileName: "daily-range.pdf" });
    expect(screen.getByRole("dialog", { name: "PDF preview" })).toHaveTextContent("daily:project-1:");
    expect(screen.getByRole("dialog", { name: "PDF preview" })).toHaveTextContent("daily-range.pdf · 9 bytes · application/pdf");
    fireEvent.click(screen.getByRole("button", { name: "Close PDF preview" }));
    expect(screen.queryByRole("dialog", { name: "PDF preview" })).not.toBeInTheDocument();
  });

  it("shows active mutation errors and a pending preview state", () => {
    Object.assign(mocks.monthly, { isError: true, error: new Error("PDF server failed") });
    const { rerender } = render(<PeriodPdfExportContent projectId="project-1" mode="monthly" />);
    expect(screen.getByRole("alert")).toHaveTextContent("PDF server failed");
    expect(screen.getByRole("heading", { name: "PDF tidak dapat dibuat" })).toBeInTheDocument();

    Object.assign(mocks.monthly, { isError: false, error: null, isPending: true });
    rerender(<PeriodPdfExportContent projectId="project-1" mode="monthly" />);
    expect(screen.getByRole("button", { name: "Menyiapkan Pratinjau PDF..." })).toBeDisabled();
  });
});
