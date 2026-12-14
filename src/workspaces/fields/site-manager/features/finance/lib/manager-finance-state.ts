import { EXPENSE_CATEGORIES } from "../expense-categories";
export function financeSelection(params: URLSearchParams) {
  const rawPage = Number(params.get("page"));
  const rawSort = params.get("sortBy");
  const category = EXPENSE_CATEGORIES.find(c => c.value === params.get("category"))?.value;
  const sortBy = rawSort === "oldest" || rawSort === "highest" ? rawSort : "newest";
  return { page: Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1, category, sortBy,
    tab: params.get("tab") === "transactions" ? "transactions" : "summary",
    detailAreaId: params.get("detailAreaId") || undefined, areaId: params.get("areaId") || undefined } as const;
}
export function financeParams(params: URLSearchParams, values: Record<string, string | undefined>) {
  const next = new URLSearchParams(params);
  next.delete("page");
  if ("projectId" in values || "weekStart" in values) {
    for (const key of ["detailAreaId", "areaId", "category", "sortBy"]) next.delete(key);
  }
  for (const [key, value] of Object.entries(values)) {
    if (value) next.set(key, value); else next.delete(key);
  }
  return next;
}
