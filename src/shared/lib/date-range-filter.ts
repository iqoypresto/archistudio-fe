export interface DateRangeDraftState {
  dateFrom: string;
  dateTo: string;
}

export const INVALID_DATE_RANGE_MESSAGE =
  "Tanggal mulai tidak boleh melebihi tanggal selesai.";

export function validateDateRangeDraft(
  dateFrom: string,
  dateTo: string,
): string | null {
  if (dateFrom && dateTo && dateFrom > dateTo) {
    return INVALID_DATE_RANGE_MESSAGE;
  }
  return null;
}

export function isDateRangeDraftUnchanged(
  draft: DateRangeDraftState,
  active: { dateFrom?: string; dateTo?: string },
): boolean {
  return (
    draft.dateFrom === (active.dateFrom ?? "") &&
    draft.dateTo === (active.dateTo ?? "")
  );
}
