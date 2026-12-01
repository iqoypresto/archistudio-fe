export interface FieldBootstrapArea {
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

export interface FieldBootstrap {
  role: "SUPERVISOR" | "SITE_MANAGER";
  generatedAt: string;
  areas: FieldBootstrapArea[];
}
