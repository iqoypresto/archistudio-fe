export function normalizeExpenseAmount(value: string): string | null {
  if (!/^[\d.\s]*$/.test(value)) return null;
  return value.replace(/[.\s]/g, "").replace(/^0+(?=\d)/, "");
}

export function formatExpenseAmount(value: string): string {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function expenseAmountCaret(value: string, digitCount: number): number {
  if (digitCount <= 0) return 0;
  let digits = 0;
  for (let index = 0; index < value.length; index += 1) {
    if (/\d/.test(value[index]) && ++digits === digitCount) return index + 1;
  }
  return value.length;
}
