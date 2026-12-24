import { isValidElement, Suspense } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const routed = vi.hoisted(() => ({
  redirect: vi.fn(),
  auth: () => null,
  shell: () => null,
  loading: () => null,
  home: () => null,
  reportHub: () => null,
  reportDetail: () => null,
  reportForm: () => null,
  finance: () => null,
  account: () => null,
  help: () => null,
  projectList: () => null,
  projectDetail: () => null,
  projectFiles: () => null,
  supervisorReports: () => null,
  supervisorReportDetail: () => null,
}));

vi.mock("next/navigation", () => ({ redirect: routed.redirect }));
vi.mock("@/app/auth/AuthBootstrap", () => ({ AuthBootstrap: routed.auth }));
vi.mock("@/workspaces/fields/site-manager/shell/SiteManagerAppShell", () => ({ SiteManagerAppShell: routed.shell }));
vi.mock("@/workspaces/fields/site-manager/shell/SiteManagerRouteLoading", () => ({ SiteManagerRouteLoading: routed.loading }));
vi.mock("@/workspaces/fields/site-manager/features/home/components/SiteManagerHomeContent", () => ({ SiteManagerHomeContent: routed.home }));
vi.mock("@/workspaces/fields/site-manager/features/reports/components/ManagerReportHub", () => ({ ManagerReportHub: routed.reportHub }));
vi.mock("@/workspaces/fields/site-manager/features/reports/components/SiteManagerReportDetail", () => ({ SiteManagerReportDetail: routed.reportDetail }));
vi.mock("@/workspaces/fields/site-manager/features/reports/components/SiteManagerReportForm", () => ({ SiteManagerReportForm: routed.reportForm }));
vi.mock("@/workspaces/fields/site-manager/features/finance/SiteManagerFinancePage", () => ({ SiteManagerFinancePage: routed.finance }));
vi.mock("@/workspaces/fields/site-manager/features/home/components/ManagerAccount", () => ({ ManagerAccount: routed.account }));
vi.mock("@/workspaces/fields/site-manager/features/home/components/ManagerHelp", () => ({ ManagerHelp: routed.help }));
vi.mock("@/workspaces/fields/site-manager/features/projects/components/SiteManagerProjectList", () => ({ SiteManagerProjectList: routed.projectList }));
vi.mock("@/workspaces/fields/site-manager/features/projects/components/SiteManagerProjectDetailContent", () => ({ SiteManagerProjectDetailContent: routed.projectDetail }));
vi.mock("@/workspaces/fields/site-manager/features/projects/components/ManagerProjectFiles", () => ({ ManagerProjectFiles: routed.projectFiles }));
vi.mock("@/workspaces/fields/site-manager/features/supervisor-reports/components/SupervisorReportList", () => ({ SupervisorReportList: routed.supervisorReports }));
vi.mock("@/workspaces/fields/site-manager/features/supervisor-reports/components/SiteManagerSupervisorReportDetail", () => ({ SiteManagerSupervisorReportDetail: routed.supervisorReportDetail }));

import SiteManagerRootPage from "../page";
import SiteManagerHomePage from "../home/page";
import SiteManagerReportsPage from "../reports/page";
import SiteManagerReportDetailPage from "../reports/[reportId]/page";
import NewSiteManagerReportPage from "../reports/new/page";
import SiteManagerFinancePage from "../finance/page";
import SiteManagerAccountPage from "../account/page";
import SiteManagerHelpPage from "../help/page";
import SiteManagerHistoryPage from "../history/page";
import SiteManagerProjectsPage from "../projects/page";
import SiteManagerProjectDetailPage from "../projects/[projectId]/page";
import SiteManagerProjectCommsPage from "../projects/[projectId]/comms/page";
import SiteManagerProjectDrawingsPage from "../projects/[projectId]/drawings/page";
import SiteManagerSupervisorReportsPage from "../supervisor-reports/page";
import SiteManagerSupervisorReportDetailPage from "../supervisor-reports/[reportId]/page";
import SiteManagerLoading from "../loading";
import SiteManagerLayout from "../layout";

describe("Site Manager Next route wrappers", () => {
  beforeEach(() => vi.clearAllMocks());

  it("redirects the workspace root and maps leaf pages to their feature components", async () => {
    SiteManagerRootPage();
    expect(routed.redirect).toHaveBeenCalledWith("/fields/site-manager/home");

    expect(SiteManagerHomePage().type).toBe(routed.home);
    expect(SiteManagerFinancePage().type).toBe(routed.finance);
    expect(SiteManagerAccountPage().type).toBe(routed.account);

    const detail = await SiteManagerReportDetailPage({ params: Promise.resolve({ reportId: "r-42" }) });
    expect(detail.type).toBe(routed.reportDetail);
    expect(detail.props).toEqual({ reportId: "r-42" });
  });

  it("keeps report list behind Suspense and normalizes new report query parameters", async () => {
    const list = SiteManagerReportsPage();
    expect(list.type).toBe(Suspense);
    expect(list.props.fallback.type).toBe(routed.loading);
    expect(list.props.children.type).toBe(routed.reportHub);

    const weekly = await NewSiteManagerReportPage({ searchParams: Promise.resolve({ type: "OTHER", areaId: "area-1", weekStart: "2026-12-21" }) });
    expect(weekly.type).toBe(routed.reportForm);
    expect(weekly.props).toEqual({ type: "WEEKLY", areaId: "area-1", weekStart: "2026-12-21" });

    const urgent = await NewSiteManagerReportPage({ searchParams: Promise.resolve({ type: "URGENT" }) });
    expect(urgent.props).toEqual({ type: "URGENT", areaId: undefined, weekStart: undefined });
  });

  it("wraps workspace layout with auth scope and routes its loading fallback", () => {
    const child = <span>route child</span>;
    const layout = SiteManagerLayout({ children: child });
    expect(isValidElement(layout)).toBe(true);
    expect(layout.type).toBe(routed.auth);
    expect(layout.props.scope).toBe("site-manager");
    expect(layout.props.children.type).toBe(routed.shell);
    expect(layout.props.children.props.children).toBe(child);
    expect(SiteManagerLoading().type).toBe(routed.loading);
  });

  it("maps help, project, project-file, and Supervisor report routes to their feature components", async () => {
    expect(SiteManagerHelpPage().type).toBe(routed.help);
    expect(SiteManagerProjectsPage().type).toBe(routed.projectList);

    const project = await SiteManagerProjectDetailPage({ params: Promise.resolve({ projectId: "p-9" }) });
    expect(project.type).toBe(routed.projectDetail);
    expect(project.props).toEqual({ projectId: "p-9" });

    const comms = await SiteManagerProjectCommsPage({ params: Promise.resolve({ projectId: "p-9" }) });
    const drawings = await SiteManagerProjectDrawingsPage({ params: Promise.resolve({ projectId: "p-9" }) });
    expect(comms.type).toBe(routed.projectFiles);
    expect(comms.props).toEqual({ projectId: "p-9", kind: "comms" });
    expect(drawings.type).toBe(routed.projectFiles);
    expect(drawings.props).toEqual({ projectId: "p-9", kind: "drawings" });

    const supervisorList = SiteManagerSupervisorReportsPage();
    expect(supervisorList.props.children.type).toBe(routed.supervisorReports);
    expect(supervisorList.props.fallback.type).toBe(routed.loading);
    const supervisorDetail = await SiteManagerSupervisorReportDetailPage({ params: Promise.resolve({ reportId: "spv-4" }) });
    expect(supervisorDetail.type).toBe(routed.supervisorReportDetail);
    expect(supervisorDetail.props).toEqual({ reportId: "spv-4", backHref: "/fields/site-manager/supervisor-reports" });
  });

  it("redirects legacy history queries with allowed values and drops invalid values", async () => {
    const validProject = "d53a9fc0-ffbd-4a59-b4b0-fef27dc4d9c1";
    await SiteManagerHistoryPage({ searchParams: Promise.resolve({ projectId: validProject, page: "4", type: "URGENT" }) });
    expect(routed.redirect).toHaveBeenLastCalledWith(`/fields/site-manager/reports?tab=history&projectId=${validProject}&page=4&type=URGENT`);

    await SiteManagerHistoryPage({ searchParams: Promise.resolve({ projectId: "bad", page: "4.1", type: "DAILY" }) });
    expect(routed.redirect).toHaveBeenLastCalledWith("/fields/site-manager/reports?tab=history");
  });
});
