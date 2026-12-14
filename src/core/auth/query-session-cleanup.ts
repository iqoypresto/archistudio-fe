import type { QueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/core/api/query-keys";

/** Keep auth observers attached while removing all private workspace data. */
export function clearPrivateQueryState(client: QueryClient): void {
  const privateQuery = { predicate: (query: { queryKey: readonly unknown[] }) => query.queryKey[0] !== QUERY_KEYS.auth.all[0] };
  void client.cancelQueries(privateQuery);
  client.removeQueries(privateQuery);
  client.getMutationCache().clear();
}

/** Reset, rather than remove, the observed session query so guards can settle again. */
export function resetObservedSession(client: QueryClient): void {
  clearPrivateQueryState(client);
  void client.resetQueries({ queryKey: QUERY_KEYS.auth.me(), exact: true });
}
