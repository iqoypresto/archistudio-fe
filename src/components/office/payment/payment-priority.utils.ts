import type { PaginationMeta } from "@/types/api";
import type { PaymentPayeeItem, PaymentRecordItem } from "@/types/api/payment.types";

export type PayeeStatusFilter = "ALL" | "OVERDUE" | "UNPAID" | "PAID";
export type RecordStatusFilter = "ALL" | "OVERDUE" | "UNPAID" | "PAID";

export function isPaymentRecordOverdue(record: PaymentRecordItem, today: string): boolean {
  return record.status === "UNPAID" && Boolean(record.dueDate) && (record.dueDate as string) < today;
}

export function getPayeePriority(person: PaymentPayeeItem): number {
  if ((person.summary.overdueUnpaidCount ?? 0) > 0) return 0;
  if (person.summary.unpaidCount > 0) return 1;
  return 2;
}

export function filterAndSortPeople(
  people: PaymentPayeeItem[],
  filter: PayeeStatusFilter,
): PaymentPayeeItem[] {
  const filtered = people.filter((person) => {
    if (filter === "OVERDUE") return (person.summary.overdueUnpaidCount ?? 0) > 0;
    if (filter === "UNPAID") return person.summary.unpaidCount > 0;
    if (filter === "PAID") return person.summary.unpaidCount === 0;
    return true;
  });
  return filtered.sort((a, b) => {
    const priorityDiff = getPayeePriority(a) - getPayeePriority(b);
    if (priorityDiff !== 0) return priorityDiff;
    const overdueDiff = (b.summary.overdueUnpaidCount ?? 0) - (a.summary.overdueUnpaidCount ?? 0);
    if (overdueDiff !== 0) return overdueDiff;
    const unpaidDiff = b.summary.totalUnpaid - a.summary.totalUnpaid;
    if (unpaidDiff !== 0) return unpaidDiff;
    return a.name.localeCompare(b.name, "id");
  });
}

export function sortRecordsByPriority(
  records: PaymentRecordItem[],
  today: string,
): PaymentRecordItem[] {
  const getPriority = (record: PaymentRecordItem) =>
    isPaymentRecordOverdue(record, today) ? 0 : record.status === "UNPAID" ? 1 : 2;
  return [...records].sort((a, b) => {
    const priorityDiff = getPriority(a) - getPriority(b);
    if (priorityDiff !== 0) return priorityDiff;
    if (a.status === "UNPAID" && b.status === "UNPAID" && a.dueDate && b.dueDate) {
      const dueDiff = a.dueDate.localeCompare(b.dueDate);
      if (dueDiff !== 0) return dueDiff;
    }
    return b.recordDate.localeCompare(a.recordDate);
  });
}

export function buildClientPaginationMeta(
  totalItems: number,
  page: number,
  pageSize: number,
): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  return {
    page: safePage,
    pageSize,
    totalItems,
    totalPages,
    hasNextPage: safePage < totalPages,
    hasPreviousPage: safePage > 1,
  };
}
