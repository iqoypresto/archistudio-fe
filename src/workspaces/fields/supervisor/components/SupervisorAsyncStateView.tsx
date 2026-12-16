"use client";
import { CachedAsyncStateView, type CachedAsyncStateViewProps } from "@/shared/components/ui/CachedAsyncStateView";
import { SupervisorContentSkeleton, type SupervisorSkeletonVariant } from "./SupervisorContentSkeleton";
type Props<T> = CachedAsyncStateViewProps<T> & { skeleton?: SupervisorSkeletonVariant };
export function SupervisorAsyncStateView<T>({ skeleton = "history", loadingFallback, ...props }: Props<T>) {
  return <CachedAsyncStateView {...props} quietProgress loadingFallback={loadingFallback ?? <SupervisorContentSkeleton variant={skeleton} />}
    className="supervisor-async-state" noticeClassName="supervisor-refresh-notice" progressClassName="supervisor-refresh-progress" />;
}
