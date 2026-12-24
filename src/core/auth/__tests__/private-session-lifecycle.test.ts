// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ARCHISTUDIO_AUTH_STORAGE_KEY, registerAuthSessionCleanup, useAuthStore } from "../auth.store";
import { clearPrivateClientState, getAuthGeneration, getAuthSignal, listenForLogout, publishLogout } from "../auth-lifecycle";
import type { AuthUserProfile } from "@/core/types/auth.types";
const user: AuthUserProfile = { id: "u", name: "Budi", username: "budi", phone: "081234567890", role: "SUPERVISOR", jobTitle: "Pengawas" };
describe("Private client session lifecycle", () => {
  beforeEach(() => { useAuthStore.setState({ user: null, isHydrated: false }); localStorage.clear(); sessionStorage.clear(); });
  it("clears private state when accounts change but retains same-account caches", () => {
    const cleanup = vi.fn(), unregister = registerAuthSessionCleanup(cleanup);
    const initial = getAuthSignal();
    useAuthStore.getState().setSession({ user });
    useAuthStore.getState().setSession({ user: { ...user, name: "Updated" } });
    expect(cleanup).not.toHaveBeenCalled();
    expect(initial.aborted).toBe(false);
    useAuthStore.getState().setSession({ user: { ...user, id: "another" } });
    expect(cleanup).toHaveBeenCalledOnce();
    expect(initial.aborted).toBe(true);
    useAuthStore.getState().setUser({ ...user, id: "third" });
    expect(cleanup).toHaveBeenCalledTimes(2);
    useAuthStore.getState().setUser({ ...user, id: "third", name: "Current" });
    expect(cleanup).toHaveBeenCalledTimes(2);
    unregister();
  });
  it("discards legacy credentials during hydration even when storage is unavailable", () => {
    localStorage.setItem(ARCHISTUDIO_AUTH_STORAGE_KEY, "legacy");
    useAuthStore.getState().hydrateFromStorage();
    expect(localStorage.getItem(ARCHISTUDIO_AUTH_STORAGE_KEY)).toBeNull();
    expect(useAuthStore.getState().isHydrated).toBe(true);
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => { throw new Error("restricted"); });
    expect(() => useAuthStore.getState().setSession({ user })).not.toThrow();
    expect(useAuthStore.getState().user).toEqual(user);
  });
  it("clears only private report drafts and rotates cancellation generation", () => {
    sessionStorage.setItem("archistudio:supervisor-report:1", "private");
    sessionStorage.setItem("archistudio:site-manager-report:1", "private");
    sessionStorage.setItem("other", "keep");
    const generation = getAuthGeneration(), signal = getAuthSignal();
    clearPrivateClientState();
    expect(sessionStorage.getItem("archistudio:supervisor-report:1")).toBeNull();
    expect(sessionStorage.getItem("archistudio:site-manager-report:1")).toBeNull();
    expect(sessionStorage.getItem("other")).toBe("keep");
    expect(getAuthGeneration()).toBe(generation + 1);
    expect(signal.aborted).toBe(true); expect(getAuthSignal().aborted).toBe(false);
  });
  it("permits logout despite inaccessible session storage or broadcast storage", () => {
    vi.spyOn(Storage.prototype, "key").mockImplementation(() => { throw new Error("restricted"); });
    sessionStorage.setItem("private", "x");
    expect(clearPrivateClientState).not.toThrow();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("restricted"); });
    expect(publishLogout).not.toThrow();
  });
  it("broadcasts explicit logout and can suppress rebroadcasts from other tabs", () => {
    useAuthStore.getState().setUser(user);
    useAuthStore.getState().clearSession(false);
    expect(localStorage.getItem("archistudio:logout")).toBeNull();
    useAuthStore.getState().clearSession();
    expect(localStorage.getItem("archistudio:logout")).not.toBeNull();
    expect(useAuthStore.getState()).toMatchObject({ user: null, isHydrated: true });
  });
  it("listens only for logout events and removes the listener during cleanup", () => {
    const clear = vi.fn(), stop = listenForLogout(clear);
    window.dispatchEvent(new StorageEvent("storage", { key: "other" }));
    expect(clear).not.toHaveBeenCalled();
    window.dispatchEvent(new StorageEvent("storage", { key: "archistudio:logout" }));
    expect(clear).toHaveBeenCalledOnce();
    stop();
    window.dispatchEvent(new StorageEvent("storage", { key: "archistudio:logout" }));
    expect(clear).toHaveBeenCalledOnce();
  });
});
