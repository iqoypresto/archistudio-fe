import { hashKey } from "@tanstack/react-query";

type Key = readonly unknown[];
type Policy = { indices?: number[]; fields?: string[] };
function scopeKey(key: Key, { indices = [], fields = [] }: Policy): Key {
  return key.filter((_, index) => !indices.includes(index)).map(value => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return value;
    return Object.fromEntries(Object.entries(value).filter(([field]) => !fields.includes(field)));
  });
}
/** Preserve observer data only across explicitly allowed list filters, never across authorization scopes. */
export function scopedPlaceholder(current: Key, policy: Policy) {
  return <T>(data: T | undefined, previous?: { queryKey: Key; state: { status: string } }): T | undefined => {
    if (!previous || previous.state.status === "error") return undefined;
    return hashKey(scopeKey(previous.queryKey, policy)) === hashKey(scopeKey(current, policy)) ? data : undefined;
  };
}
