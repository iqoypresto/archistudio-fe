export interface ExpenseContextItem {
  project: { id: string; code: string; name: string };
  area: { id: string; code: string; name: string };
}
export interface ExpenseContext {
  active: (ExpenseContextItem & { startsOn: string; endsOn: string | null }) | null;
  history: ExpenseContextItem[];
  preparing?: ExpenseContextItem | null;
}
