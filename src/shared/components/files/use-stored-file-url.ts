"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { fileApi } from "@/core/api/file.api";
import {
  getCachedStoredFile,
  getPreviewFallbackStoredFile,
  retainStoredFileUrl,
  type StoredFileVariant,
} from "@/core/api/file-cache";

export interface UseStoredFileUrlOptions {
  variant?: StoredFileVariant;
  enabled?: boolean;
}

export interface StoredFileUrlState {
  src: string | null;
  isLoading: boolean;
  isError: boolean;
}

interface AsyncLoadResult {
  key: string;
  url: string | null;
  error: boolean;
}

export function useStoredFileUrl(
  contentPath: string | null | undefined,
  options?: UseStoredFileUrlOptions,
): StoredFileUrlState & { refetch: () => void } {
  const variant = options?.variant ?? "full";
  const enabled = options?.enabled ?? true;
  const requestKey = contentPath ? `${variant}:${contentPath}` : null;
  const [asyncResult, setAsyncResult] = useState<AsyncLoadResult | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const refetch = useCallback(() => {
    setAsyncResult(null);
    setRetryCount((current) => current + 1);
  }, []);

  const exactCached = contentPath ? getCachedStoredFile(contentPath, variant) : null;
  const fallbackCached =
    contentPath && !exactCached ? getPreviewFallbackStoredFile(contentPath, variant) : null;

  useEffect(() => {
    if (!contentPath || !requestKey || !enabled || exactCached) return;
    let active = true;
    void fileApi
      .getCachedEntry(contentPath, variant)
      .then((entry) => {
        if (active) setAsyncResult({ key: requestKey, url: entry.objectUrl || null, error: false });
      })
      .catch(() => {
        if (active) setAsyncResult({ key: requestKey, url: null, error: true });
      });
    return () => {
      active = false;
    };
  }, [contentPath, enabled, exactCached, requestKey, retryCount, variant]);

  const matched = asyncResult?.key === requestKey ? asyncResult : null;
  const state: StoredFileUrlState = !contentPath || !requestKey
    ? { src: null, isLoading: false, isError: false }
    : exactCached
      ? { src: exactCached.objectUrl || null, isLoading: false, isError: false }
      : matched?.url
        ? { src: matched.url, isLoading: false, isError: false }
        : fallbackCached?.objectUrl
          ? { src: fallbackCached.objectUrl, isLoading: false, isError: false }
          : matched?.error
            ? { src: null, isLoading: false, isError: true }
            : { src: null, isLoading: true, isError: false };

  useLayoutEffect(() => {
    if (!state.src) return;
    return retainStoredFileUrl(state.src);
  }, [state.src]);

  return { ...state, refetch };
}
