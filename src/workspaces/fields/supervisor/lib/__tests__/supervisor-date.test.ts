import { describe, expect, it } from "vitest";
import { calendarDays, shiftCalendarMonth, supervisorDateLabel } from "../supervisor-date";

describe("supervisor calendar helpers", () => {
  it("formats a valid date label and keeps the placeholder for invalid values", () => {
    expect(supervisorDateLabel("2026-12-23T12:30:00.000Z")).toBe("23/12/2026");
    expect(supervisorDateLabel("not-a-date")).toBe("DD/MM/YYYY");
    expect(supervisorDateLabel("2026-02-31")).toBe("31/02/2026");
  });

  it("returns a stable 42-day Monday-first grid across month boundaries and leap day", () => {
    const december = calendarDays("2026-12");
    expect(december).toHaveLength(42);
    expect(december[0]).toBe("2026-11-30");
    expect(december[1]).toBe("2026-12-01");
    expect(december[41]).toBe("2027-01-10");

    const february = calendarDays("2024-02");
    expect(february).toContain("2024-02-29");
  });

  it("shifts the calendar month in either direction across year boundaries", () => {
    expect(shiftCalendarMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftCalendarMonth("2027-01", -1)).toBe("2026-12");
    expect(shiftCalendarMonth("2026-06", 0)).toBe("2026-06");
  });
});
