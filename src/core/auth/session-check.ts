import { ApiError } from "@/core/api/api-error";
/** Absence/expiry of a session is resolved normally; transport/server failures need retry. */
export function isSessionCheckFailure(error: unknown): boolean {
  return !(error instanceof ApiError && (error.statusCode === 401 || error.code === "ACCOUNT_INACTIVE"));
}
