// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OfficeSiteManagerReportDetailView, OfficeSiteManagerReportListView } from "../OfficeSiteManagerReportViews";
vi.mock("../OfficeSiteManagerReportHistory", () => ({ OfficeSiteManagerReportHistory: () => <div>Report history</div> }));
vi.mock("../OfficeSiteManagerReportDetail", () => ({ OfficeSiteManagerReportDetail: ({ reportId }: { reportId: string }) => <div>Report {reportId}</div> }));
vi.mock("@/shared/components/ui/PageInfoDialog", () => ({ PageInfoDialog: ({ title }: { title: string }) => <button>{title}</button> }));
describe("Office Site Manager report routes", () => {
  it("places report history under its page heading and guidance", () => {
    render(<OfficeSiteManagerReportListView />);
    expect(screen.getByRole("heading", { name: "Laporan Site Manager" })).toBeVisible(); expect(screen.getByText("Report history")).toBeVisible();
    expect(screen.getByRole("button", { name: "Tentang Laporan Site Manager" })).toBeVisible();
  });
  it("forwards the requested report identity to its detail screen", () => {
    render(<OfficeSiteManagerReportDetailView reportId="report-123" />); expect(screen.getByText("Report report-123")).toBeVisible();
  });
});
