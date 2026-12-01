import { useQuery } from "@tanstack/react-query";
import { fieldBootstrapApi } from "@/lib/api/field-bootstrap.api";

export const FIELD_BOOTSTRAP_QUERY_KEY = ["field", "bootstrap"] as const;

export function useFieldBootstrapQuery(enabled = true) {
  return useQuery({
    queryKey: FIELD_BOOTSTRAP_QUERY_KEY,
    queryFn: ({ signal }) => fieldBootstrapApi.get(signal),
    enabled,
    staleTime: 60_000,
    gcTime: 5 * 60_000,
  });
}
