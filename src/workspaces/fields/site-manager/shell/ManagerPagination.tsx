"use client";
import type { MouseEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink } from "@/shared/components/ui/pagination";

function pageItems(page: number, total: number): Array<number | string> {
  if (total <= 5) return Array.from({ length: total }, (_, index) => index + 1);
  if (page <= 3) return [1, 2, 3, "end", total];
  if (page >= total - 2) return [1, "start", total - 2, total - 1, total];
  return [1, "start", page, "end", total];
}

export function ManagerPagination({ page, totalPages, onPage, href, updating = false, label = "Halaman laporan" }: {
  updating?: boolean;
  page: number;
  totalPages: number;
  onPage: (page: number) => void;
  href?: (page: number) => string;
  label?: string;
}) {
  if (totalPages <= 1) return null;
  const targetHref = (target: number) => href?.(target) ?? `?page=${target}`;
  const visit = (target: number) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (updating) { event.preventDefault(); return; }
    if (href && (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
    event.preventDefault();
    if (target >= 1 && target <= totalPages && target !== page) onPage(target);
  };
  const arrow = (target: number, previous: boolean) => {
    const disabled = updating || target < 1 || target > totalPages;
    return <PaginationItem><PaginationLink href={disabled ? undefined : targetHref(target)}
      aria-label={previous ? "Halaman sebelumnya" : "Halaman berikutnya"} aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0} onClick={visit(target)}>
      {previous ? <ChevronLeft aria-hidden /> : <ChevronRight aria-hidden />}
    </PaginationLink></PaginationItem>;
  };
  return <Pagination className="manager-pagination" aria-label={label} aria-busy={updating || undefined}><PaginationContent>
    {arrow(page - 1, true)}
    {pageItems(page, totalPages).map(item => <PaginationItem key={item}>
      {typeof item === "number" ? <PaginationLink href={updating ? undefined : targetHref(item)} aria-disabled={updating || undefined} tabIndex={updating ? -1 : 0} onClick={visit(item)} isActive={item === page}
        aria-label={`Halaman ${item}`}>{item}</PaginationLink> : <PaginationEllipsis />}
    </PaginationItem>)}
    {arrow(page + 1, false)}
  </PaginationContent></Pagination>;
}
