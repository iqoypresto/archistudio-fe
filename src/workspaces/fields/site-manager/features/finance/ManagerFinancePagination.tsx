import { ManagerPagination } from "../../shell/ManagerPagination";
import type { PaginationMeta } from "@/core/types/api.types";
export function ManagerFinancePagination({ meta, href, onPage, updating }: { updating?: boolean; meta: PaginationMeta; href: (page: number) => string; onPage: (page: number) => void }) {
  if (!meta.totalItems || meta.totalPages <= 1 || meta.page > meta.totalPages) return null;
  return <div className="manager-finance-pagination">
    <p>{(meta.page - 1) * meta.pageSize + 1}–{Math.min(meta.page * meta.pageSize, meta.totalItems)} dari {meta.totalItems} transaksi</p>
    <ManagerPagination updating={updating} page={meta.page} totalPages={meta.totalPages} href={href} onPage={onPage} label="Halaman transaksi pengeluaran" />
  </div>;
}
