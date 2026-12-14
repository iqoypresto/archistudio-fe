"use client";
import { AsyncStateView, type AsyncStateViewProps } from "./AsyncStateView";
import { Button } from "./button";
import { cachedAsyncState } from "@/shared/lib/cached-async-state";
export type CachedAsyncStateViewProps<T> = AsyncStateViewProps<T> & { isPlaceholderData?: boolean; isFetching?: boolean; className?: string; contentClassName?: string; noticeClassName?: string; progressClassName?: string; quietProgress?: boolean };
export function CachedAsyncStateView<T>({ children, isFetching, isPlaceholderData, className, contentClassName, noticeClassName, progressClassName, quietProgress, ...props }: CachedAsyncStateViewProps<T>) {
  const state = cachedAsyncState({ ...props, isFetching });
  return <div className={className}>
    {state.backgroundError ? <div className={noticeClassName} role="status">Pembaruan gagal. Menampilkan data terakhir pada pilihan ini.{props.onRetry && <Button variant="ghost" onClick={props.onRetry}>Coba lagi</Button>}</div>
      : state.refreshing && <p className={`${noticeClassName ?? ""} ${progressClassName ?? ""}`} role="status"><span className={quietProgress ? "sr-only" : undefined}>{isPlaceholderData ? "Memperbarui hasil. Hasil sebelumnya masih ditampilkan…" : "Memperbarui data…"}</span></p>}
    <div className={contentClassName} inert={isPlaceholderData || undefined} aria-busy={isFetching || undefined}>
      <AsyncStateView {...props} isLoading={state.loading} isError={state.error} isEmpty={isPlaceholderData ? () => false : props.isEmpty}>{children}</AsyncStateView>
    </div>
  </div>;
}
