import { describe, expect, it } from "vitest";
import { expenseDateLabel, mondayOf, shiftDays, todayJakarta } from "../expense.utils";
import { expenseMonthOptions, expenseWeekLabel, expenseWeekRange } from "../expense-period.utils";

describe("expense period formatting", () => {
  it("labels the current and previous week and delegates other dates to the date formatter", () => {
    const current = mondayOf(todayJakarta());

    expect(expenseWeekLabel(current)).toBe("Minggu Ini");
    expect(expenseWeekLabel(shiftDays(current, -7))).toBe("Minggu Lalu");
    expect(expenseWeekLabel("2020-01-06")).toBe(expenseDateLabel("2020-01-06"));
  });

  it("formats week ranges within one month and across a month boundary", () => {
    expect(expenseWeekRange("2026-12-21")).toMatch(/^21 - 27 Des 2026$/);
    expect(expenseWeekRange("2026-12-28")).toMatch(/^28 Des - 3 Jan 2027$/);
  });

  it("returns no month options without a lower bound and includes descending months otherwise", () => {
    expect(expenseMonthOptions(null)).toEqual([]);

    const currentMonth = todayJakarta().slice(0, 7);
    const options = expenseMonthOptions(currentMonth);
    expect(options).toHaveLength(1);
    expect(options[0].value).toBe(currentMonth);
    expect(options[0].label).toBeTruthy();
  });

  it("caps very old month ranges at 120 entries", () => {
    const options = expenseMonthOptions("1900-01");

    expect(options).toHaveLength(120);
    expect(options[0].value).toBe(todayJakarta().slice(0, 7));
    expect(options[119].value < options[0].value).toBe(true);
  });
});
