"use client";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { CachedAsyncStateView, type CachedAsyncStateViewProps } from "@/shared/components/ui/CachedAsyncStateView";
import { ManagerLoadingContent } from "./ManagerLoadingContent";
import type { ManagerSkeletonVariant } from "./manager-loading-route";
type Props<T> = CachedAsyncStateViewProps<T> & { skeleton?: ManagerSkeletonVariant | false };
export function ManagerAsyncStateView<T>({ skeleton = "cards", isFetching, loadingFallback, ...props }: Props<T>) {
  if (skeleton === false) return <AsyncStateView {...props} loadingFallback={loadingFallback} />;
  return <CachedAsyncStateView {...props} isFetching={isFetching} loadingFallback={loadingFallback ?? <ManagerLoadingContent variant={skeleton} />}
    className="manager-async-state" contentClassName="manager-async-content" quietProgress noticeClassName="manager-refresh-notice" progressClassName="manager-refresh-progress" />;
}
