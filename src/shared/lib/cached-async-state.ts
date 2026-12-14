import { ApiError } from "@/core/api/api-error";
/** Retain only data already cached for this query; authorization failures always replace it. */
export function cachedAsyncState({ data, isLoading, isError, error, isFetching = false }: { data: unknown; isLoading: boolean; isError: boolean; error?: unknown; isFetching?: boolean }) {
  const hasData = data !== undefined;
  const denied = error instanceof ApiError && ((error.statusCode >= 400 && error.statusCode < 500 && ![408, 429].includes(error.statusCode)) || error.code === "ACCOUNT_INACTIVE");
  const backgroundError = hasData && isError && !denied;
  return { loading: isLoading && !hasData, error: isError && !backgroundError, backgroundError,
    refreshing: hasData && isFetching && !isLoading && !denied };
}
