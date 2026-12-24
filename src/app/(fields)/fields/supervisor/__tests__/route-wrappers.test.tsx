import { Suspense } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const routed = vi.hoisted(() => ({
  redirect: vi.fn(),
  auth: () => null,
  shell: () => null,
  loading: () => null,
  home: () => null,
  obligations: () => null,
  reportDetail: () => null,
  reportForm: () => null,
  finance: () => null,
  account: () => null,
  expenseDetail: () => null,
  expenseNew: () => null,
  help: () => null,
  history: () => null,
  projects: () => null,
  projectDetail: () => null,
  comms: () => null,
  drawings: () => null,
}));

vi.mock("next/navigation", () => ({ redirect: routed.redirect }));
vi.mock("@/app/auth/AuthBootstrap", () => ({ AuthBootstrap: routed.auth }));
vi.mock("@/workspaces/fields/supervisor/shell/SupervisorAppShell", () => ({ SupervisorAppShell: routed.shell }));
vi.mock("@/workspaces/fields/supervisor/shell/SupervisorRouteLoading", () => ({ SupervisorRouteLoading: routed.loading }));
vi.mock("@/workspaces/fields/supervisor/features/home/components/SupervisorHomeContent", () => ({ SupervisorHomeContent: routed.home }));
vi.mock("@/workspaces/fields/supervisor/features/reports/components/obligations/SupervisorReportObligationsContent", () => ({ SupervisorReportObligationsContent: routed.obligations }));
vi.mock("@/workspaces/fields/supervisor/features/reports/components/detail/SupervisorReportDetailContent", () => ({ SupervisorReportDetailContent: routed.reportDetail }));
vi.mock("@/workspaces/fields/supervisor/features/reports/components/editor/SupervisorDailyReportFormShell", () => ({ SupervisorDailyReportFormShell: routed.reportForm }));
vi.mock("@/workspaces/fields/supervisor/features/finance/components/SupervisorFinancePage", () => ({ SupervisorFinancePage: routed.finance }));
vi.mock("@/workspaces/fields/supervisor/features/account/SupervisorAccountPage", () => ({ SupervisorAccountPage: routed.account }));
vi.mock("@/workspaces/fields/supervisor/features/finance/components/SupervisorExpenseDetailPage", () => ({ SupervisorExpenseDetailPage: routed.expenseDetail }));
vi.mock("@/workspaces/fields/supervisor/features/finance/components/SupervisorExpenseNewPage", () => ({ SupervisorExpenseNewPage: routed.expenseNew }));
vi.mock("@/workspaces/fields/supervisor/features/account/SupervisorHelpPage", () => ({ SupervisorHelpPage: routed.help }));
vi.mock("@/workspaces/fields/supervisor/features/reports/components/history/SupervisorHistoryContent", () => ({ SupervisorHistoryContent: routed.history }));
vi.mock("@/workspaces/fields/supervisor/features/projects/components/SupervisorProjectContent", () => ({ SupervisorProjectContent: routed.projects }));
vi.mock("@/workspaces/fields/supervisor/features/projects/components/SupervisorProjectDetailContent", () => ({ SupervisorProjectDetailContent: routed.projectDetail }));
vi.mock("@/workspaces/fields/supervisor/features/projects/components/SupervisorCommsList", () => ({ SupervisorCommsList: routed.comms }));
vi.mock("@/workspaces/fields/supervisor/features/projects/components/SupervisorDrawingList", () => ({ SupervisorDrawingList: routed.drawings }));

import SupervisorRootPage from "../page";
import SupervisorHomePage from "../home/page";
import SupervisorReportsPage from "../reports/page";
import SupervisorReportDetailPage from "../reports/[reportId]/page";
import NewSupervisorReportPage from "../reports/new/page";
import SupervisorFinancePage from "../finance/page";
import SupervisorLoading from "../loading";
import SupervisorLayout from "../layout";
import SupervisorAccountPage from "../account/page";
import SupervisorExpenseDetailPage from "../finance/[expenseId]/page";
import SupervisorExpenseNewPage from "../finance/new/page";
import SupervisorHelpPage from "../help/page";
import SupervisorHistoryPage from "../history/page";
import SupervisorProjectsPage from "../projects/page";
import SupervisorProjectDetailPage from "../projects/[projectId]/page";
import SupervisorProjectCommsPage from "../projects/[projectId]/comms/page";
import SupervisorProjectDrawingsPage from "../projects/[projectId]/drawings/page";

describe("Supervisor Next route wrappers", () => {
  beforeEach(() => vi.clearAllMocks());

  it("redirects the workspace root and maps home/detail pages to the intended features", async () => {
    SupervisorRootPage();
    expect(routed.redirect).toHaveBeenCalledWith("/fields/supervisor/home");
    expect(SupervisorHomePage().type).toBe(routed.home);

    const detail = await SupervisorReportDetailPage({ params: Promise.resolve({ reportId: "report-7" }) });
    expect(detail.type).toBe(routed.reportDetail);
    expect(detail.props).toEqual({ reportId: "report-7", backHref: "/fields/supervisor/history" });
  });

  it("selects the correct loading-wrapped reports, form and finance components", () => {
    const reports = SupervisorReportsPage();
    expect(reports.type).toBe(Suspense);
    expect(reports.props.fallback.type).toBe(routed.loading);
    expect(reports.props.children.type).toBe(routed.obligations);

    const form = NewSupervisorReportPage();
    expect(form.type).toBe(Suspense);
    expect(form.props.children.type).toBe(routed.reportForm);
    expect(SupervisorFinancePage().props.children.type).toBe(routed.finance);
    expect(SupervisorLoading().type).toBe(routed.loading);
  });

  it("wraps the field workspace in supervisor auth scope", () => {
    const child = <span>route child</span>;
    const layout = SupervisorLayout({ children: child });
    expect(layout.type).toBe(routed.auth);
    expect(layout.props.scope).toBe("supervisor");
    expect(layout.props.children.type).toBe(routed.shell);
    expect(layout.props.children.props.children).toBe(child);
  });

  it("maps account, help, expense, history, project, communication and drawing pages correctly", async () => {
    expect(SupervisorAccountPage().type).toBe(routed.account);
    expect(SupervisorExpenseNewPage().type).toBe(routed.expenseNew);
    expect(SupervisorHelpPage().type).toBe(routed.help);
    expect(SupervisorHistoryPage().type).toBe(routed.history);
    expect(SupervisorProjectsPage().type).toBe(routed.projects);

    const expense = await SupervisorExpenseDetailPage({ params: Promise.resolve({ expenseId: "expense-6" }) });
    expect(expense.type).toBe(routed.expenseDetail);
    expect(expense.props).toEqual({ expenseId: "expense-6" });

    const project = await SupervisorProjectDetailPage({ params: Promise.resolve({ projectId: "p-6" }) });
    const comms = await SupervisorProjectCommsPage({ params: Promise.resolve({ projectId: "p-6" }) });
    const drawings = await SupervisorProjectDrawingsPage({ params: Promise.resolve({ projectId: "p-6" }) });
    expect(project.type).toBe(routed.projectDetail);
    expect(project.props).toEqual({ projectId: "p-6" });
    expect(comms.type).toBe(routed.comms);
    expect(comms.props).toEqual({ projectId: "p-6" });
    expect(drawings.type).toBe(routed.drawings);
    expect(drawings.props).toEqual({ projectId: "p-6" });
  });
});
