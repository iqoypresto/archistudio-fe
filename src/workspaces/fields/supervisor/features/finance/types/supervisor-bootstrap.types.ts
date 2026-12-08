export interface SupervisorBootstrapArea {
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

export interface SupervisorBootstrap {
  expenseAreas?: SupervisorBootstrap["areas"];
  expenseProjects?: Array<{ id: string; name: string }>;
  role: "SUPERVISOR";
  generatedAt: string;
  areas: SupervisorBootstrapArea[];
}
