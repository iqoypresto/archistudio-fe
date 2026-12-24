import { describe, expect, it } from "vitest";
import { QUERY_KEYS, SUPERVISOR_HOME_REPORT_QUERY } from "../query-keys";

describe("QUERY_KEYS", () => {
  it("exposes stable keys for supervisor home, agent payments, and freelance contracts", () => {
    const params = { page: 2 };
    expect(SUPERVISOR_HOME_REPORT_QUERY).toEqual({ page: 1, pageSize: 3, sortBy: "submittedAt", sortOrder: "desc" });
    expect(QUERY_KEYS.supervisorHome.all).toEqual(["supervisor-home"]);
    expect(QUERY_KEYS.agentPayments.all).toEqual(["agent-payments"]);
    expect(QUERY_KEYS.agentPayments.list(params)).toEqual(["agent-payments", "list", params]);
    expect(QUERY_KEYS.agentPayments.detail(null)).toEqual(["agent-payments", "detail", null]);
    expect(QUERY_KEYS.agentPayments.payments("agent-1", params)).toEqual(["agent-payments", "payments", "agent-1", params]);
    expect(QUERY_KEYS.agentPayments.notes("agent-1", params)).toEqual(["agent-payments", "notes", "agent-1", params]);
    expect(QUERY_KEYS.agentPayments.notesByAgent("agent-1")).toEqual(["agent-payments", "notes", "agent-1"]);
    expect(QUERY_KEYS.freelanceContracts.all).toEqual(["freelance-contracts"]);
    expect(QUERY_KEYS.freelanceContracts.list(params)).toEqual(["freelance-contracts", "list", params]);
    expect(QUERY_KEYS.freelanceContracts.detail(null)).toEqual(["freelance-contracts", "detail", null]);
    expect(QUERY_KEYS.freelanceContracts.payments("payee-1", params)).toEqual(["freelance-contracts", "payments", "payee-1", params]);
    expect(QUERY_KEYS.freelanceContracts.notes("payee-1", params)).toEqual(["freelance-contracts", "notes", "payee-1", params]);
    expect(QUERY_KEYS.freelanceContracts.notesByPayee("payee-1")).toEqual(["freelance-contracts", "notes", "payee-1"]);
  });

  it("keys auth, areas, communications, dashboard, drawings, and expenses", () => {
    const params = { page: 1 };
    expect(QUERY_KEYS.auth.all).toEqual(["auth"]);
    expect(QUERY_KEYS.auth.me()).toEqual(["auth", "me"]);
    expect(QUERY_KEYS.areas.all).toEqual(["areas"]);
    expect(QUERY_KEYS.areas.projectBase).toEqual(["areas", "project"]);
    expect(QUERY_KEYS.areas.assignmentsBase).toEqual(["areas", "assignments"]);
    expect(QUERY_KEYS.areas.project("office", "p1")).toEqual(["areas", "project", "office", "p1"]);
    expect(QUERY_KEYS.areas.assignments(null)).toEqual(["areas", "assignments", null]);
    expect(QUERY_KEYS.comms.all).toEqual(["project-comms"]);
    expect(QUERY_KEYS.comms.project("office", "p1")).toEqual(["project-comms", "office", "p1"]);
    expect(QUERY_KEYS.comms.entries("office", "p1")).toEqual(["project-comms", "office", "p1", {}]);
    expect(QUERY_KEYS.comms.entries("office", "p1", params)).toEqual(["project-comms", "office", "p1", params]);
    expect(QUERY_KEYS.dashboard.all).toEqual(["dashboard"]);
    expect(QUERY_KEYS.dashboard.summary(params)).toEqual(["dashboard", "summary", params]);
    expect(QUERY_KEYS.dashboard.supervisorLateness(params)).toEqual(["dashboard", "supervisor-lateness", params]);
    expect(QUERY_KEYS.drawings.all).toEqual(["drawings"]);
    expect(QUERY_KEYS.drawings.project("fields", "p1")).toEqual(["drawings", "fields", "p1"]);
    expect(QUERY_KEYS.drawings.list("fields", "p1")).toEqual(["drawings", "fields", "p1", {}]);
    expect(QUERY_KEYS.expenses.all).toEqual(["expenses"]);
    expect(QUERY_KEYS.expenses.list("fields", "p1", 3)).toEqual(["expenses", "fields", "p1", 3]);
    expect(QUERY_KEYS.expenses.summary("fields", "p1", "2026-12-21")).toEqual(["expenses", "summary", "fields", "p1", "2026-12-21"]);
    expect(QUERY_KEYS.expenses.officeList(params)).toEqual(["expenses", "office", "list", params]);
    expect(QUERY_KEYS.expenses.officeSummary(params)).toEqual(["expenses", "office", "summary", params]);
  });

  it("keys bootstrap, payments, documents, projects, report obligations, and reports", () => {
    const params = { search: "alpha" };
    expect(QUERY_KEYS.fieldBootstrap.all).toEqual(["field", "bootstrap"]);
    expect(QUERY_KEYS.payments.all).toEqual(["payments"]);
    expect(QUERY_KEYS.payments.people(params)).toEqual(["payments", "people", params]);
    expect(QUERY_KEYS.payments.records(null)).toEqual(["payments", "records", null, {}]);
    expect(QUERY_KEYS.payments.records("person-1", params)).toEqual(["payments", "records", "person-1", params]);
    expect(QUERY_KEYS.projectDocuments.all).toEqual(["project-documents"]);
    expect(QUERY_KEYS.projectDocuments.project("p1")).toEqual(["project-documents", "p1"]);
    expect(QUERY_KEYS.projectDocuments.list("p1")).toEqual(["project-documents", "p1", {}]);
    expect(QUERY_KEYS.projectDocuments.list("p1", params)).toEqual(["project-documents", "p1", params]);
    expect(QUERY_KEYS.projects.all).toEqual(["projects"]);
    expect(QUERY_KEYS.projects.list("office", params)).toEqual(["projects", "office", params]);
    expect(QUERY_KEYS.projects.detail("office", "p1")).toEqual(["projects", "office", "detail", "p1"]);
    expect(QUERY_KEYS.reportObligations.myAreasStatus).toEqual(["reports", "my-areas-status"]);
    expect(QUERY_KEYS.reportObligations.myWorkItems).toEqual(["reports", "my-work-items"]);
    expect(QUERY_KEYS.reportObligations.workItems(params)).toEqual(["reports", "my-work-items", params]);
    expect(QUERY_KEYS.reports.all).toEqual(["reports"]);
    expect(QUERY_KEYS.reports.fieldHistory).toEqual(["reports", "field", "history"]);
    expect(QUERY_KEYS.reports.officeArchive(params)).toEqual(["reports", "office", "archive", params]);
    expect(QUERY_KEYS.reports.detail("fields", undefined)).toEqual(["reports", "fields", "detail", undefined]);
    expect(QUERY_KEYS.reports.fieldHistoryList(params)).toEqual(["reports", "field", "history", params]);
    expect(QUERY_KEYS.reports.officeList(params)).toEqual(["reports", "office", "list", params]);
    expect(QUERY_KEYS.reports.fieldDetail("r1")).toEqual(["reports", "field", "detail", "r1"]);
  });

  it("keys site-manager reports and users", () => {
    const params = { page: 2 };
    expect(QUERY_KEYS.siteManagerReports.all).toEqual(["site-manager", "reports"]);
    expect(QUERY_KEYS.siteManagerReports.obligations).toEqual(["site-manager", "reports", "obligations"]);
    expect(QUERY_KEYS.siteManagerReports.history("fields/site-manager", 2, 10)).toEqual(["site-manager", "reports", "fields/site-manager", "history", 2, 10]);
    expect(QUERY_KEYS.siteManagerReports.officeHistory(params)).toEqual(["site-manager", "reports", "office", "history", params]);
    expect(QUERY_KEYS.siteManagerReports.detail("fields/site-manager", "r1")).toEqual(["site-manager", "reports", "fields/site-manager", "detail", "r1"]);
    expect(QUERY_KEYS.users.all).toEqual(["users"]);
    expect(QUERY_KEYS.users.list(params)).toEqual(["users", params]);
  });
});
