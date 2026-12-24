// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDebouncedValue } from "../use-debounced-value";
describe("Debounced input values", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  it("keeps the initial value and publishes only the latest input after the default delay", () => {
    const { result, rerender, unmount } = renderHook(({ value }) => useDebouncedValue(value), { initialProps: { value: "initial" } });
    rerender({ value: "first" });
    act(() => vi.advanceTimersByTime(200));
    rerender({ value: "latest" });
    act(() => vi.advanceTimersByTime(299));
    expect(result.current).toBe("initial");
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe("latest");
    unmount(); expect(vi.getTimerCount()).toBe(0);
  });
  it("restarts the pending update when the configured delay changes", () => {
    const { result, rerender, unmount } = renderHook(({ value, delay }) => useDebouncedValue(value, delay), { initialProps: { value: 1, delay: 500 } });
    rerender({ value: 2, delay: 100 });
    act(() => vi.advanceTimersByTime(100)); expect(result.current).toBe(2);
    rerender({ value: 3, delay: 500 }); unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
