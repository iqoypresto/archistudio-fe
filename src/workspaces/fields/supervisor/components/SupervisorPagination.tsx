import { ServerPagination, type ServerPaginationProps } from "@/shared/components/ui/ServerPagination";

export function SupervisorPagination(props: Omit<ServerPaginationProps, "showSummary" | "onPageSizeChange" | "pageSizeOptions">) {
  if (props.meta.totalItems <= props.meta.pageSize || props.meta.totalPages <= 1) return null;
  return <ServerPagination {...props} showSummary={false} />;
}
