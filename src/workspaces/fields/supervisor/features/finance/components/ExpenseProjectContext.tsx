import { MapPin } from "lucide-react";
import type { ExpenseContextItem } from "../types/expense-context.types";
export function ExpenseProjectContext({ context, active = true }: { context: ExpenseContextItem; active?: boolean }) {
  return <section className="spv-finance-context" aria-label={active ? "Project dan area aktif" : "Project dan area riwayat"}>
    <h2>{active ? "Penugasan aktif" : "Riwayat penugasan"}</h2>
    <div><p>{context.project.name}</p><p><MapPin aria-hidden="true" />{context.area.name}</p></div>
  </section>;
}
