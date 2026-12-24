import { afterEach, describe, expect, it, vi } from "vitest";
import {
  formatCurrencyIdr,
  formatDateInTimezone,
  formatIdDate,
  formatRupiahBigInt,
  formatRupiahInput,
  formatShortTimezone,
  formatTimeInTimezone,
  getTodayInJakarta,
} from "../formatters";

afterEach(() => vi.useRealTimers());

describe("date and timezone formatters", () => {
  it("gets today's calendar date in Jakarta even around UTC midnight", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-23T17:30:00.000Z"));

    expect(getTodayInJakarta()).toBe("2026-12-24");
  });

  it("falls back to an empty calendar part if Intl omits one", () => {
    vi.spyOn(Intl.DateTimeFormat.prototype, "formatToParts").mockReturnValue([
      { type: "year", value: "2026" }, { type: "day", value: "23" },
    ]);

    expect(getTodayInJakarta()).toBe("2026--23");
  });

  it("maps Indonesian timezones and preserves unknown timezone identifiers", () => {
    expect(formatShortTimezone()).toBe("WIB");
    expect(formatShortTimezone(null)).toBe("WIB");
    expect(formatShortTimezone("Asia/Jakarta")).toBe("WIB");
    expect(formatShortTimezone("Asia/Makassar")).toBe("WITA");
    expect(formatShortTimezone("Asia/Jayapura")).toBe("WIT");
    expect(formatShortTimezone("Europe/London")).toBe("Europe/London");
  });

  it("formats valid date-only values and leaves missing or invalid values clear", () => {
    expect(formatIdDate()).toBe("-");
    expect(formatIdDate(null)).toBe("-");
    expect(formatIdDate("not-a-date")).toBe("not-a-date");
    expect(formatIdDate("2026-12-23")).toContain("23 Des 2026");
    expect(formatIdDate("2026-12-23T12:00:00.000Z")).toContain("2026");
  });

  it("formats timezone dates and returns null for missing, invalid, or unsupported input", () => {
    expect(formatDateInTimezone()).toBeNull();
    expect(formatDateInTimezone("not-a-date")).toBeNull();
    expect(formatDateInTimezone("2026-12-23T17:30:00.000Z")).toContain("24 Des 2026");
    expect(formatDateInTimezone("2026-12-23T17:30:00.000Z", "Mars/Olympus")).toBeNull();
  });

  it("formats timezone times with mapped labels and handles invalid input", () => {
    expect(formatTimeInTimezone(null)).toBeNull();
    expect(formatTimeInTimezone("bad-date")).toBeNull();
    expect(formatTimeInTimezone("2026-12-23T08:05:00.000Z")).toBe("15:05 WIB");
    expect(formatTimeInTimezone("2026-12-23T08:05:00.000Z", "Asia/Makassar")).toBe("16:05 WITA");
    expect(formatTimeInTimezone("2026-12-23T08:05:00.000Z", "Europe/London")).toContain("Europe/London");
    expect(formatTimeInTimezone("2026-12-23T08:05:00.000Z", "Mars/Olympus")).toBeNull();
  });
});

describe("Rupiah formatters", () => {
  it("cleans numeric input and applies dot grouping", () => {
    expect(formatRupiahInput("")).toBe("");
    expect(formatRupiahInput("Rp 123.456,00")).toBe("12.345.600");
    expect(formatRupiahInput("00012345")).toBe("12.345");
    expect(formatRupiahInput("000")).toBe("0");
    expect(formatRupiahInput("Rp only")).toBe("");
  });

  it("formats whole-rupiah currency with Indonesian locale", () => {
    expect(formatCurrencyIdr(1234)).toBe(new Intl.NumberFormat("id-ID", {
      style: "currency", currency: "IDR", maximumFractionDigits: 0,
    }).format(1234));
  });

  it("accepts bigint, number, and integer strings while rejecting invalid values", () => {
    expect(formatRupiahBigInt(BigInt("1234567"))).toBe("Rp 1.234.567");
    expect(formatRupiahBigInt(1234.99)).toBe("Rp 1.234");
    expect(formatRupiahBigInt(-1234.99)).toBe("-Rp 1.234");
    expect(formatRupiahBigInt("-9876543")).toBe("-Rp 9.876.543");
    expect(formatRupiahBigInt("invalid")).toBe("Rp 0");
    expect(formatRupiahBigInt("123.45")).toBe("Rp 0");
    expect(formatRupiahBigInt("  ")).toBe("Rp 0");
  });
});
