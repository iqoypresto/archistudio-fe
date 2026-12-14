import { ManagerPagination } from "../../../shell/ManagerPagination";
import type { PaginationMeta } from "@/core/types/api.types";
export function ManagerSupervisorPagination({ meta, href, navigate, updating }: { updating?: boolean; meta: PaginationMeta; href: (page: number) => string; navigate: (page: number) => void }) {
  if (!meta.totalItems || meta.totalPages <= 1 || meta.page > meta.totalPages) return null;
  return <div className="manager-spv-pagination">
    <p role="status">{(meta.page - 1) * meta.pageSize + 1}–{Math.min(meta.page * meta.pageSize, meta.totalItems)} dari {meta.totalItems} laporan</p>
    <ManagerPagination updating={updating} page={meta.page} totalPages={meta.totalPages} href={href} onPage={navigate} label="Halaman laporan Supervisor" />
    {meta.totalPages > 1 && <p>Halaman {meta.page} dari {meta.totalPages}</p>}
  </div>;
}
