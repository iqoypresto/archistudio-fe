import type { ExpenseContextItem } from "../types/expense-context.types";

export function ExpenseProjectContext({ context, active = true }: { context: ExpenseContextItem; active?: boolean }) {
  return (
    <section
      className="spv-finance-context"
      data-context-state={active ? "active" : "history"}
      aria-label={active ? "Project dan area aktif" : "Project dan area riwayat"}
    >
      <dl className="spv-finance-context-grid">
        <div className="spv-finance-context-cell">
          <dt>Project</dt>
          <dd>{context.project.name}</dd>
        </div>
        <div className="spv-finance-context-cell">
          <dt>Area</dt>
          <dd>{context.area.name}</dd>
        </div>
      </dl>
    </section>
  );
}
