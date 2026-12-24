import { describe, expect, it } from "vitest";
import { INVALID_DATE_RANGE_MESSAGE, isDateRangeDraftUnchanged, validateDateRangeDraft } from "../date-range-filter";
import { isCommsAllowedRole, isCommsMutationAllowedRole } from "../comms-role";
import { cachedAsyncState } from "../cached-async-state";
import { ApiError } from "@/core/api/api-error";

describe("Date range drafts", () => {
  it.each([["", ""], ["2026-01-01", ""], ["", "2026-01-01"], ["2026-01-01", "2026-01-01"], ["2026-01-01", "2026-02-01"]])("accepts open or ordered bounds %s/%s", (from, to) => {
    expect(validateDateRangeDraft(from, to)).toBeNull();
  });
  it("rejects reversed dates and compares absent active bounds with empty inputs", () => {
    expect(validateDateRangeDraft("2026-02-01", "2026-01-01")).toBe(INVALID_DATE_RANGE_MESSAGE);
    expect(isDateRangeDraftUnchanged({ dateFrom: "", dateTo: "" }, {})).toBe(true);
    expect(isDateRangeDraftUnchanged({ dateFrom: "2026-01-01", dateTo: "2026-02-01" }, { dateFrom: "2026-01-01", dateTo: "2026-02-01" })).toBe(true);
    expect(isDateRangeDraftUnchanged({ dateFrom: "x", dateTo: "" }, {})).toBe(false);
    expect(isDateRangeDraftUnchanged({ dateFrom: "", dateTo: "x" }, {})).toBe(false);
  });
});
describe("Comms role permissions", () => {
  it.each(["OWNER", "ADMIN", "SITE_MANAGER", "SUPERVISOR"] as const)("permits reading for %s and reserves edits for Office administrators", role => {
    expect(isCommsAllowedRole(role)).toBe(true);
    expect(isCommsMutationAllowedRole(role)).toBe(role === "OWNER" || role === "ADMIN");
  });
  it.each([undefined, null])("denies absent identities %s", role => {
    expect(isCommsAllowedRole(role)).toBe(false);
    expect(isCommsMutationAllowedRole(role)).toBe(false);
  });
});
describe("Cached query display decisions", () => {
  it("shows initial loading and failures without cached data", () => {
    expect(cachedAsyncState({ data: undefined, isLoading: true, isError: false })).toEqual({ loading: true, error: false, backgroundError: false, refreshing: false });
    expect(cachedAsyncState({ data: undefined, isLoading: false, isError: true })).toMatchObject({ error: true, backgroundError: false });
  });
  it.each([408, 429, 500, 503])("retains cached content for a temporary HTTP %s failure", status => {
    expect(cachedAsyncState({ data: [], isLoading: false, isError: true, isFetching: true, error: new ApiError("TEMPORARY", "Unavailable", status) })).toEqual({ loading: false, error: false, backgroundError: true, refreshing: true });
  });
  it.each([400, 401, 403, 404, 422])("replaces cached content after HTTP %s denial", status => {
    expect(cachedAsyncState({ data: {}, isLoading: false, isError: true, isFetching: true, error: new ApiError("DENIED", "Denied", status) })).toMatchObject({ error: true, backgroundError: false, refreshing: false });
  });
  it("handles non-API failures and inactive accounts without authorizing from cached content", () => {
    expect(cachedAsyncState({ data: null, isLoading: false, isError: true, error: new Error("Offline") })).toMatchObject({ backgroundError: true });
    expect(cachedAsyncState({ data: {}, isLoading: false, isError: true, error: new ApiError("ACCOUNT_INACTIVE", "Inactive", 200) })).toMatchObject({ error: true, backgroundError: false });
    expect(cachedAsyncState({ data: {}, isLoading: true, isError: false, isFetching: true })).toMatchObject({ loading: false, refreshing: false });
  });
});
