export const SUPERVISOR_HOME_REPORT_QUERY = { page: 1, pageSize: 3, sortBy: "submittedAt", sortOrder: "desc" } as const;

type QuerySurface = string;

export const QUERY_KEYS = {
  supervisorHome: { all: ["supervisor-home"] as const },
  agentPayments: {
    all: ["agent-payments"] as const,
    list: (params: unknown) => ["agent-payments", "list", params] as const,
    detail: (agentId: string | null) => ["agent-payments", "detail", agentId] as const,
    payments: (agentId: string | null, params: unknown) =>
      ["agent-payments", "payments", agentId, params] as const,
    notes: (agentId: string | null, params: unknown) =>
      ["agent-payments", "notes", agentId, params] as const,
    notesByAgent: (agentId: string | null) => ["agent-payments", "notes", agentId] as const,
  },
  freelanceContracts: {
    all: ["freelance-contracts"] as const,
    list: (params: unknown) => ["freelance-contracts", "list", params] as const,
    detail: (payeeId: string | null) => ["freelance-contracts", "detail", payeeId] as const,
    payments: (payeeId: string | null, params: unknown) =>
      ["freelance-contracts", "payments", payeeId, params] as const,
    notes: (payeeId: string | null, params: unknown) =>
      ["freelance-contracts", "notes", payeeId, params] as const,
    notesByPayee: (payeeId: string | null) => ["freelance-contracts", "notes", payeeId] as const,
  },
  auth: {
    all: ["auth"] as const,
    me: () => ["auth", "me"] as const,
  },
  areas: {
    all: ["areas"] as const,
    projectBase: ["areas", "project"] as const,
    assignmentsBase: ["areas", "assignments"] as const,
    project: (surface: QuerySurface, projectId: string) =>
      ["areas", "project", surface, projectId] as const,
    assignments: (areaId: string | null) => ["areas", "assignments", areaId] as const,
  },
  comms: {
    all: ["project-comms"] as const,
    project: (surface: QuerySurface, projectId: string) =>
      ["project-comms", surface, projectId] as const,
    entries: (surface: QuerySurface, projectId: string, params: unknown = {}) =>
      ["project-comms", surface, projectId, params] as const,
  },
  dashboard: {
    all: ["dashboard"] as const,
    summary: (params: unknown) => ["dashboard", "summary", params] as const,
    supervisorLateness: (params: unknown) =>
      ["dashboard", "supervisor-lateness", params] as const,
  },
  drawings: {
    all: ["drawings"] as const,
    project: (surface: QuerySurface, projectId: string) =>
      ["drawings", surface, projectId] as const,
    list: (surface: QuerySurface, projectId: string, params: unknown = {}) =>
      ["drawings", surface, projectId, params] as const,
  },
  expenses: {
    all: ["expenses"] as const,
    list: (surface: QuerySurface, projectId: string, page: number) =>
      ["expenses", surface, projectId, page] as const,
    summary: (surface: QuerySurface, projectId: string, weekStart: string) =>
      ["expenses", "summary", surface, projectId, weekStart] as const,
    officeList: (params: unknown) => ["expenses", "office", "list", params] as const,
    officeSummary: (params: unknown) => ["expenses", "office", "summary", params] as const,
  },
  fieldBootstrap: { all: ["field", "bootstrap"] as const },
  payments: {
    all: ["payments"] as const,
    people: (params: unknown) => ["payments", "people", params] as const,
    records: (personId: string | null, params: unknown = {}) =>
      ["payments", "records", personId, params] as const,
  },
  projectDocuments: {
    all: ["project-documents"] as const,
    project: (projectId: string) => ["project-documents", projectId] as const,
    list: (projectId: string, params: unknown = {}) =>
      ["project-documents", projectId, params] as const,
  },
  projects: {
    all: ["projects"] as const,
    archived: ["projects", "archive"] as const,
    list: (surface: QuerySurface, params: unknown) => ["projects", surface, params] as const,
    archivedList: (surface: QuerySurface, params: unknown = {}) =>
      ["projects", "archive", surface, params] as const,
    detail: (surface: QuerySurface, projectId: string) =>
      ["projects", surface, "detail", projectId] as const,
  },
  reportObligations: {
    myAreasStatus: ["reports", "my-areas-status"] as const,
    myWorkItems: ["reports", "my-work-items"] as const,
    workItems: (query: unknown) => ["reports", "my-work-items", query] as const,
  },
  reports: {
    all: ["reports"] as const,
    fieldHistory: ["reports", "field", "history"] as const,
    officeArchive: (query: unknown) => ["reports", "office", "archive", query] as const,
    detail: (surface: QuerySurface, reportId: string | null | undefined) =>
      ["reports", surface, "detail", reportId] as const,
    fieldHistoryList: (query: unknown) => ["reports", "field", "history", query] as const,
    officeList: (query: unknown) => ["reports", "office", "list", query] as const,
    fieldDetail: (reportId: string) => ["reports", "field", "detail", reportId] as const,
  },
  siteManagerReports: {
    all: ["site-manager", "reports"] as const,
    obligations: ["site-manager", "reports", "obligations"] as const,
    history: (surface: QuerySurface, page: number, pageSize: number) =>
      ["site-manager", "reports", surface, "history", page, pageSize] as const,
    officeHistory: (params: unknown) =>
      ["site-manager", "reports", "office", "history", params] as const,
    detail: (surface: QuerySurface, reportId: string) =>
      ["site-manager", "reports", surface, "detail", reportId] as const,
  },
  users: {
    all: ["users"] as const,
    list: (params: unknown) => ["users", params] as const,
  },
} as const;
