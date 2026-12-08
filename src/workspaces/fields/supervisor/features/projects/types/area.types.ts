import type { UserRole } from "@/core/types/auth.types";

interface SupervisorSummary {
  id: string;
  name: string;
  username: string;
  phone: string;
  jobTitle: string;
  role?: UserRole;
  isActive?: boolean;
}

interface ActiveAssignmentInfo {
  id: string;
  supervisorId: string;
  startDate: string;
  endDate: string | null;
  supervisor: SupervisorSummary;
}

export interface AreaListItem {
  id: string;
  projectId: string;
  code: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  activeAssignment?: ActiveAssignmentInfo | null;
  activeSiteManagerAssignment?: { id: string; siteManagerId: string; startDate: string; endDate: string | null; siteManager: { id: string; name: string } } | null;
}
