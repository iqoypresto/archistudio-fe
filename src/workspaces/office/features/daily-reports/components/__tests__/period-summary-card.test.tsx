// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PeriodPdfSummaryCard } from "../PeriodPdfSummaryCard";
import type { ProjectDetail } from "../../../projects/types/project.types";
const project: ProjectDetail = { id: "p", code: "P", name: "Tower", location: "Jakarta", clientName: "Client", startDate: "2026-01-01", endDate: null, status: "BERJALAN", timezone: "Asia/Jakarta", routineHolidays: [0], createdAt: "2026-01-01", updatedAt: "2026-01-01", areas: [] };
describe("PDF content summary", () => {
  it("describes daily photo documentation before selecting a project", () => {
    render(<PeriodPdfSummaryCard isMonthly={false} />);
    expect(screen.getByText("-")).toBeVisible();
    expect(screen.getByText(/dokumentasi foto 2 kolom/)).toBeVisible();
    expect(screen.getByText(/Area tanpa laporan pada hari kerja/)).toBeVisible();
  });
  it("describes monthly required reporting and the selected project timezone", () => {
    render(<PeriodPdfSummaryCard project={project} isMonthly />);
    expect(screen.getByText("P · Tower")).toBeVisible();
    expect(screen.getByText("WIB")).toBeVisible();
    expect(screen.getByText(/Ringkasan hari wajib lapor/)).toBeVisible();
    expect(screen.getByText(/Hari libur rutin proyek tidak dihitung/)).toBeVisible();
  });
});
