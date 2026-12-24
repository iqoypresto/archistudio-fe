// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useLastAvailable } from "../use-last-available";
describe("Last available display value", () => {
  it("starts empty and retains the most recent defined value during refresh", () => {
    const { result, rerender } = renderHook(({ value }: { value?: number }) => useLastAvailable(value), { initialProps: { value: undefined as number | undefined } });
    expect(result.current).toBeUndefined();
    rerender({ value: 1 }); expect(result.current).toBe(1);
    rerender({ value: undefined }); expect(result.current).toBe(1);
    rerender({ value: 0 }); expect(result.current).toBe(0);
    rerender({ value: 0 }); expect(result.current).toBe(0);
    rerender({ value: undefined }); expect(result.current).toBe(0);
  });
});
