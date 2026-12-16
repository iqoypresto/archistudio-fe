import type { ProjectStatus } from "@/workspaces/office/features/projects/types/project.types";

export type ExpenseCategory =
  | "MEAL"
  | "TRANSPORT_FUEL"
  | "LODGING"
  | "MATERIAL_SUPPLIES"
  | "OTHER";

export type ExpensePeriod = "daily" | "weekly" | "monthly";
export type ExpenseSortBy = "newest" | "oldest" | "highest";

export interface ExpenseProofPhoto {
  storedFileId: string;
  sortOrder: number;
  contentPath: string;
}

export interface ExpenseItem {
  id: string;
  projectId: string;
  areaId: string;
  supervisorId: string;
  category: ExpenseCategory;
  expenseDate: string;
  amount: string;
  description: string;
  proofStoredFileId: string;
  proofContentPath: string;
  proofPhotos?: ExpenseProofPhoto[];
  project: { id: string; code: string; name: string };
  area: { id: string; code: string; name: string };
  supervisor: { id: string; name: string };
}

export interface OfficeExpenseCategorySummary {
  category: ExpenseCategory;
  amount: string;
  count: number;
  percentage: number;
}

export interface OfficeExpenseSummary {
  projectId: string;
  period: ExpensePeriod;
  anchorDate: string;
  dateFrom: string;
  dateTo: string;
  totalAmount: string;
  totalTransactions: number;
  categories: OfficeExpenseCategorySummary[];
}

export interface ExpenseSummary {
  projectId: string;
  weekStart: string;
  weekEnd: string;
  totalAmount: string;
  categories: OfficeExpenseCategorySummary[];
}

export interface OfficeExpenseListParams {
  projectId: string;
  dateFrom: string;
  dateTo: string;
  areaId?: string;
  category?: ExpenseCategory;
  sortBy?: ExpenseSortBy;
  page: number;
  pageSize?: number;
}

export interface OfficeExpenseSummaryParams {
  projectId: string;
  period: ExpensePeriod;
  anchorDate: string;
  areaId?: string;
  category?: ExpenseCategory;
}

export interface OfficeExpenseExportResult {
  blob: Blob;
  fileName: string;
}

export interface FinanceProjectOption {
  id: string;
  code: string;
  name: string;
  status: ProjectStatus;
}
