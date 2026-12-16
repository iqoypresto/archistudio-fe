export type ExpenseCategory = "MEAL" | "TRANSPORT_FUEL" | "LODGING" | "MATERIAL_SUPPLIES" | "OTHER";

export interface ExpenseItem {
  id: string;
  projectId: string;
  areaId: string;
  supervisorId: string;
  category: ExpenseCategory;
  expenseDate: string;
  amount: string;
  description: string;
  createdAt?: string;
  proofStoredFileId: string;
  proofContentPath: string;
  proofPhotos?: { storedFileId: string; sortOrder: number; contentPath: string; fileName?: string | null; sizeBytes?: number | null; uploadedAt?: string | null }[];
  project: { id: string; code: string; name: string };
  area: { id: string; code: string; name: string };
  supervisor: { id: string; name: string };
}

export interface ExpenseSummary {
  projectId: string;
  weekStart: string;
  weekEnd: string;
  totalAmount: string;
  categories: { category: ExpenseCategory; amount: string; count: number; percentage: number }[];
}

export interface ExpensePeriod { weekStart: string; weekEnd: string; totalAmount: string }
export type ExpensePeriodsResponse = import("@/core/types/api.types").PaginatedResponse<ExpensePeriod> & { earliestWeek: string | null };

export interface CreateExpensePayload {
  expenseId: string;
  projectId?: string;
  areaId?: string;
  category: ExpenseCategory;
  expenseDate: string;
  amount: number;
  description: string;
  proofStoredFileId: string;
  proofStoredFileIds?: string[];
}

export type ExpenseSubmissionPhase = "idle" | "uploading" | "saving" | "success" | "failed";
