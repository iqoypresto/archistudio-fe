"use client";
import { AsyncStateView, type AsyncStateViewProps } from "./AsyncStateView";
import { Button } from "./button";
import { cachedAsyncState } from "@/shared/lib/cached-async-state";
export type CachedAsyncStateViewProps<T> = AsyncStateViewProps<T> & { isPlaceholderData?: boolean; isFetching?: boolean; className?: string; noticeClassName?: string; progressClassName?: string };
export function CachedAsyncStateView<T>({ children, isFetching, isPlaceholderData, className, noticeClassName, progressClassName, ...props }: CachedAsyncStateViewProps<T>) {
  const state = cachedAsyncState({ ...props, isFetching });
  return <div className={className}>
    {state.backgroundError ? <div className={noticeClassName} role="status">Pembaruan gagal. Menampilkan data terakhir pada pilihan ini.{props.onRetry && <Button variant="ghost" onClick={props.onRetry}>Coba lagi</Button>}</div>
      : state.refreshing && <p className={`${noticeClassName ?? ""} ${progressClassName ?? ""}`} role="status">{isPlaceholderData ? "Memperbarui hasil. Hasil sebelumnya masih ditampilkan…" : "Memperbarui data…"}</p>}
    <div inert={isPlaceholderData || undefined} aria-busy={isFetching || undefined}>
      <AsyncStateView {...props} isLoading={state.loading} isError={state.error} isEmpty={isPlaceholderData ? () => false : props.isEmpty}>{children}</AsyncStateView>
    </div>
  </div>;
}
