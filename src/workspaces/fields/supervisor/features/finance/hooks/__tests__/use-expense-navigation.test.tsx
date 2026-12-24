// @vitest-environment jsdom
import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mondayOf, todayJakarta } from "../../lib/expense.utils";

const mocks = vi.hoisted(() => ({ params: "", replace: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
  useSearchParams: () => new URLSearchParams(mocks.params),
}));

import { useExpenseNavigation } from "../use-expense-navigation";

beforeEach(() => {
  mocks.params = "";
  mocks.replace.mockReset();
});

afterEach(() => cleanup());

describe("useExpenseNavigation", () => {
  it("uses valid week, page, and area values from query params", () => {
    mocks.params = "week=2026-12-21&page=4&area=area-1";

    const { result } = renderHook(() => useExpenseNavigation());

    expect(result.current.weekStart).toBe(mondayOf("2026-12-21"));
    expect(result.current.page).toBe(4);
    expect(result.current.areaId).toBe("area-1");
  });

  it("falls back for invalid dates and clamps invalid pages to one", () => {
    mocks.params = "week=bad-date&page=-3";

    const { result } = renderHook(() => useExpenseNavigation());

    expect(result.current.weekStart).toBe(mondayOf(todayJakarta()));
    expect(result.current.page).toBe(1);
    expect(result.current.areaId).toBe("");
  });

  it("updates week and area while resetting page and preserving other params", () => {
    mocks.params = "week=2026-12-14&page=5&area=old&keep=yes";
    const { result } = renderHook(() => useExpenseNavigation());

    result.current.setWeek("2026-12-21");
    result.current.setArea("new-area");

    expect(mocks.replace).toHaveBeenNthCalledWith(
      1,
      "/fields/supervisor/finance?week=2026-12-21&page=1&area=old&keep=yes",
      { scroll: false },
    );
    expect(mocks.replace).toHaveBeenNthCalledWith(
      2,
      "/fields/supervisor/finance?week=2026-12-14&page=1&area=new-area&keep=yes",
      { scroll: false },
    );
  });

  it("updates only the page when the page setter is used", () => {
    mocks.params = "week=2026-12-21&area=area-2";
    const { result } = renderHook(() => useExpenseNavigation());

    result.current.setPage(7);

    expect(mocks.replace).toHaveBeenCalledWith(
      "/fields/supervisor/finance?week=2026-12-21&area=area-2&page=7",
      { scroll: false },
    );
  });
});
