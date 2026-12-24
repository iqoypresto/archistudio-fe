// @vitest-environment jsdom

import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SidebarProvider, useSidebar } from "../sidebar-context";

function matchMediaMock(matches: boolean) {
  const listeners = new Set<() => void>();
  const media = {
    matches,
    addEventListener: vi.fn((_type: string, listener: () => void) => listeners.add(listener)),
    removeEventListener: vi.fn((_type: string, listener: () => void) => listeners.delete(listener)),
    dispatch: () => listeners.forEach((listener) => listener()),
  };
  vi.stubGlobal("matchMedia", vi.fn(() => media));
  return media;
}

function provider({ children }: { children: ReactNode }) {
  return <SidebarProvider>{children}</SidebarProvider>;
}

describe("useSidebar", () => {
  beforeEach(() => {
    document.cookie = "archistudio-office-sidebar=; path=/; max-age=0";
  });

  it("requires a SidebarProvider", () => {
    expect(() => renderHook(() => useSidebar())).toThrow("useSidebar harus digunakan di dalam SidebarProvider.");
  });

  it("reads the desktop cookie, persists changes, and toggles from the keyboard shortcut", () => {
    matchMediaMock(false);
    document.cookie = "archistudio-office-sidebar=closed; path=/";
    const { result, unmount } = renderHook(() => useSidebar(), { wrapper: provider });
    expect(result.current.open).toBe(false);
    expect(result.current.isMobile).toBe(false);

    act(() => result.current.setOpen(true));
    expect(document.cookie).toContain("archistudio-office-sidebar=open");

    act(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "b", ctrlKey: true, bubbles: true, cancelable: true })));
    expect(result.current.open).toBe(false);
    expect(document.cookie).toContain("archistudio-office-sidebar=closed");
    act(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "B", metaKey: true })));
    expect(result.current.open).toBe(true);
    unmount();
  });

  it("toggles mobile state separately and ignores unrelated keyboard shortcuts", () => {
    const media = matchMediaMock(true);
    const { result, unmount } = renderHook(() => useSidebar(), { wrapper: provider });
    expect(result.current.isMobile).toBe(true);
    expect(media.addEventListener).toHaveBeenCalledWith("change", expect.any(Function));

    act(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "x", ctrlKey: true })));
    expect(result.current.openMobile).toBe(false);
    act(() => result.current.toggleSidebar());
    expect(result.current.openMobile).toBe(true);
    expect(result.current.open).toBe(true);

    unmount();
    expect(media.removeEventListener).toHaveBeenCalledWith("change", expect.any(Function));
  });
});
