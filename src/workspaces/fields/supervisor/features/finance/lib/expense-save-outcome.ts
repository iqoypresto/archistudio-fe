import { ApiError } from "@/core/api/api-error";

export function isExpenseSaveUncertain(saving: boolean, error: unknown) {
  return saving && (!(error instanceof ApiError) || error.statusCode === 0 || error.statusCode >= 500);
}
