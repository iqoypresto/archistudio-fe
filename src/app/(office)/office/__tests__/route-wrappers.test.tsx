import { isValidElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const routed = vi.hoisted(() => ({
  redirect: vi.fn(),
  auth: () => null,
  shell: () => null,
  loading: () => null,
  dashboard: () => null,
  reports: () => null,
  reportDetail: () => null,
  finance: () => null,
  payment: () => null,
  members: () => null,
  projects: () => null,
  projectDetail: () => null,
  comms: () => null,
  periodReports: () => null,
  documentOut: () => null,
  drawings: () => null,
  siteManagerReports: () => null,
  siteManagerReportDetail: () => null,
}));

vi.mock("next/navigation", () => ({ redirect: routed.redirect }));
vi.mock("@/app/auth/AuthBootstrap", () => ({ AuthBootstrap: routed.auth }));
vi.mock("@/workspaces/office/shell/OfficeAppShell", () => ({ OfficeAppShell: routed.shell }));
vi.mock("@/workspaces/office/shell/OfficeRouteLoading", () => ({ OfficeRouteLoading: routed.loading }));
vi.mock("@/workspaces/office/features/dashboard/components/DashboardContent", () => ({ DashboardContent: routed.dashboard }));
vi.mock("@/workspaces/office/features/daily-reports/components/OfficeReportListContent", () => ({ OfficeReportListContent: routed.reports }));
vi.mock("@/workspaces/office/features/daily-reports/components/ReportDetailContent", () => ({ ReportDetailContent: routed.reportDetail }));
vi.mock("@/workspaces/office/features/finance/components/OfficeFinanceContent", () => ({ OfficeFinanceContent: routed.finance }));
vi.mock("@/workspaces/office/features/agent-payments/components/AgentPaymentWorkspace", () => ({ AgentPaymentWorkspace: routed.payment }));
vi.mock("@/workspaces/office/features/members/components/MemberContent", () => ({ MemberContent: routed.members }));
vi.mock("@/workspaces/office/features/projects/components/ProjectListContent", () => ({ ProjectListContent: routed.projects }));
vi.mock("@/workspaces/office/features/projects/components/ProjectDetailContent", () => ({ ProjectDetailContent: routed.projectDetail }));
vi.mock("@/workspaces/office/features/projects/components/comms/CommsContent", () => ({ CommsContent: routed.comms }));
vi.mock("@/workspaces/office/features/daily-reports/components/PeriodPdfExportContent", () => ({ PeriodPdfExportContent: routed.periodReports }));
vi.mock("@/workspaces/office/features/projects/components/document-out/DocumentOutContent", () => ({ DocumentOutContent: routed.documentOut }));
vi.mock("@/workspaces/office/features/projects/components/drawing/DrawingGalleryContent", () => ({ DrawingGalleryContent: routed.drawings }));
vi.mock("@/workspaces/office/features/site-manager-reports/components/OfficeSiteManagerReportViews", () => ({
  OfficeSiteManagerReportListView: routed.siteManagerReports,
  OfficeSiteManagerReportDetailView: routed.siteManagerReportDetail,
}));

import OfficeRootPage from "../page";
import DashboardPage from "../dashboard/page";
import OfficeReportsPage from "../reports/page";
import OfficeReportDetailPage from "../reports/[reportId]/page";
import OfficeFinancePage from "../finance/page";
import OfficeLoading from "../../loading";
import OfficeGroupLayout from "../../layout";
import AgentPaymentPage from "../hr/agent/payment/page";
import FreelancePaymentPage from "../hr/freelance/payment/page";
import MembersPage from "../members/page";
import OfficeProjectsPage from "../projects/page";
import ProjectDetailPage from "../projects/[projectId]/page";
import ProjectCommsInPage from "../projects/[projectId]/comms/in/page";
import ProjectCommsOutPage from "../projects/[projectId]/comms/out/page";
import ProjectDailyReportsPage from "../projects/[projectId]/document-in/reports/daily/page";
import ProjectMonthlyReportsPage from "../projects/[projectId]/document-in/reports/monthly/page";
import ProjectDocumentsPage from "../projects/[projectId]/document-out/page";
import DrawingsPage from "../projects/[projectId]/drawings/page";
import OfficeSiteManagerReportsPage from "../site-manager-reports/page";
import OfficeSiteManagerReportDetailPage from "../site-manager-reports/[reportId]/page";

describe("Office Next route wrappers", () => {
  beforeEach(() => vi.clearAllMocks());

  it("redirects the Office root and maps leaf routes to the correct feature component", async () => {
    OfficeRootPage();
    expect(routed.redirect).toHaveBeenCalledWith("/office/dashboard");
    expect(DashboardPage().type).toBe(routed.dashboard);
    expect(OfficeReportsPage().type).toBe(routed.reports);
    expect(OfficeFinancePage().type).toBe(routed.finance);

    const detail = await OfficeReportDetailPage({ params: Promise.resolve({ reportId: "daily-9" }) });
    expect(detail.type).toBe(routed.reportDetail);
    expect(detail.props).toEqual({ reportId: "daily-9", backHref: "/office/reports" });
  });

  it("wraps the Office layout in Office auth scope and selects its loading component", () => {
    const child = <span>route child</span>;
    const layout = OfficeGroupLayout({ children: child });
    expect(isValidElement(layout)).toBe(true);
    expect(layout.type).toBe(routed.auth);
    expect(layout.props.scope).toBe("office");
    expect(layout.props.children.type).toBe(routed.shell);
    expect(layout.props.children.props.children.props.fallback).toBeDefined();
    expect(OfficeLoading().type).toBe(routed.loading);
  });

  it("routes HR payment and member pages to their matching features", () => {
    expect(AgentPaymentPage().type).toBe(routed.payment);
    expect(AgentPaymentPage().props).toEqual({ payeeType: "AGENT" });
    expect(FreelancePaymentPage().type).toBe(routed.payment);
    expect(FreelancePaymentPage().props).toEqual({ payeeType: "FREELANCE" });
    expect(MembersPage().type).toBe(routed.members);
    expect(OfficeProjectsPage().type).toBe(routed.projects);
  });

  it("passes project IDs and route-specific direction or export mode to project features", async () => {
    const project = await ProjectDetailPage({ params: Promise.resolve({ projectId: "p-4" }) });
    const commsIn = await ProjectCommsInPage({ params: Promise.resolve({ projectId: "p-4" }) });
    const commsOut = await ProjectCommsOutPage({ params: Promise.resolve({ projectId: "p-4" }) });
    const daily = await ProjectDailyReportsPage({ params: Promise.resolve({ projectId: "p-4" }) });
    const monthly = await ProjectMonthlyReportsPage({ params: Promise.resolve({ projectId: "p-4" }) });
    const documents = await ProjectDocumentsPage({ params: Promise.resolve({ projectId: "p-4" }) });
    const drawings = await DrawingsPage({ params: Promise.resolve({ projectId: "p-4" }) });

    expect(project.type).toBe(routed.projectDetail);
    expect(project.props).toEqual({ projectId: "p-4" });
    expect(commsIn.type).toBe(routed.comms);
    expect(commsIn.props).toEqual({ projectId: "p-4", fixedDirection: "INBOUND" });
    expect(commsOut.type).toBe(routed.comms);
    expect(commsOut.props).toEqual({ projectId: "p-4", fixedDirection: "OUTBOUND" });
    expect(daily.type).toBe(routed.periodReports);
    expect(daily.props).toEqual({ projectId: "p-4", mode: "daily" });
    expect(monthly.type).toBe(routed.periodReports);
    expect(monthly.props).toEqual({ projectId: "p-4", mode: "monthly" });
    expect(documents.type).toBe(routed.documentOut);
    expect(documents.props).toEqual({ projectId: "p-4" });
    expect(drawings.type).toBe(routed.drawings);
    expect(drawings.props).toEqual({ projectId: "p-4" });
  });

  it("maps the Site Manager report list and detail routes to their views", async () => {
    expect(OfficeSiteManagerReportsPage().type).toBe(routed.siteManagerReports);
    const detail = await OfficeSiteManagerReportDetailPage({ params: Promise.resolve({ reportId: "sm-3" }) });
    expect(detail.type).toBe(routed.siteManagerReportDetail);
    expect(detail.props).toEqual({ reportId: "sm-3" });
  });
});
