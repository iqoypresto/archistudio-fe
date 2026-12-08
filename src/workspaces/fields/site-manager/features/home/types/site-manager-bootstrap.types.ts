export interface SiteManagerBootstrapArea {
  assignmentId: string;
  startsOn: string;
  endsOn: string | null;
  area: {
    id: string;
    code: string;
    name: string;
    project: { id: string; code: string; name: string; status: string; timezone: string };
  };
  supervisor?: { id: string; name: string } | null;
}

export interface SiteManagerBootstrap {
  expenseAreas?: SiteManagerBootstrap["areas"];
  expenseProjects?: Array<{ id: string; name: string }>;
  role: "SITE_MANAGER";
  generatedAt: string;
  areas: SiteManagerBootstrapArea[];
}
