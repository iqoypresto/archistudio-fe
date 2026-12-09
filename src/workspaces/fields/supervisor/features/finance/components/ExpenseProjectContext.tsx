import type { ExpenseContextItem } from "../types/expense-context.types";

export function ExpenseProjectContext({ context, active = true }: { context: ExpenseContextItem; active?: boolean }) {
  return <section aria-label={active ? "Project dan area aktif" : "Project dan area riwayat"}
    className="space-y-3 rounded-2xl border border-border bg-surface p-4 shadow-[var(--project-card-shadow)]">
    <p className="text-sm font-semibold text-primary">{active ? "Penugasan aktif" : "Riwayat penugasan"}</p>
    <dl className="space-y-3">
      <div className="space-y-1"><dt className="text-sm text-text-secondary">{active ? "Project aktif" : "Project"}</dt>
        <dd className="break-words text-lg font-bold leading-6">{context.project.name}</dd></div>
      <div className="space-y-1 border-t border-border pt-3"><dt className="text-sm text-text-secondary">{active ? "Area aktif" : "Area"}</dt>
        <dd className="break-words text-base font-semibold leading-6">{context.area.name}</dd></div>
    </dl>
  </section>;
}
