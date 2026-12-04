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
  proofStoredFileId: string;
  proofContentPath: string;
  revisionNo: number;
  project: { id: string; code: string; name: string };
  area: { id: string; code: string; name: string };
  supervisor: { id: string; name: string };
  revisionRequests?: { id: string; reason: string; createdAt: string }[];
}

export interface ExpenseSummary {
  projectId: string;
  weekStart: string;
  weekEnd: string;
  totalAmount: string;
  categories: { category: ExpenseCategory; amount: string; count: number; percentage: number }[];
}

export interface CreateExpensePayload {
  expenseId: string;
  projectId: string;
  areaId: string;
  category: ExpenseCategory;
  expenseDate: string;
  amount: number;
  description: string;
  proofStoredFileId: string;
}

export interface ListOfficeExpensesQuery {
  page?: number;
  pageSize?: number;
  projectId?: string;
  areaId?: string;
  category?: ExpenseCategory;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}
