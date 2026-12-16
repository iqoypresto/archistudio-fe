import { finishFieldsEntry } from "./fields-entry.store";
import { clearPrivateClientState, publishLogout } from "./auth-lifecycle";
import { create } from "zustand";
import type { AuthUserProfile } from "@/core/types/auth.types";
import type { UserRole } from "./role";

export const ARCHISTUDIO_AUTH_STORAGE_KEY = "archistudio.auth.v1";
export interface AuthState {
  user: AuthUserProfile | null;
  isHydrated: boolean;
  setSession: (payload: { user: AuthUserProfile }) => void;
  setUser: (user: AuthUserProfile) => void;
  clearSession: (broadcast?: boolean) => void;
  hydrateFromStorage: () => void;
}
const cleanupListeners = new Set<() => void>();
export function registerAuthSessionCleanup(listener: () => void): () => void {
  cleanupListeners.add(listener);
  return () => cleanupListeners.delete(listener);
}
function removeLegacyCredentials(): void {
  if (typeof window === "undefined") return;
  try { window.localStorage.removeItem(ARCHISTUDIO_AUTH_STORAGE_KEY); } catch { /* Storage may be unavailable. */ }
}
export function getDefaultRouteForRole(role: UserRole): string {
  if (role === "SITE_MANAGER") return "/fields/site-manager/home";
  if (role === "SUPERVISOR") return "/fields/supervisor/home";
  return "/office/dashboard";
}
export const useAuthStore = create<AuthState>((set, get) => ({
  user: null, isHydrated: false,
  setSession: ({ user }) => {
    if (get().user?.id && get().user?.id !== user.id) { clearPrivateClientState(); cleanupListeners.forEach((listener) => listener()); }
    removeLegacyCredentials();
    set({ user, isHydrated: true });
  },
  setUser: (user) => {
    if (get().user?.id && get().user?.id !== user.id) { clearPrivateClientState(); cleanupListeners.forEach((listener) => listener()); }
    set({ user });
  },
  clearSession: (broadcast = true) => {
    finishFieldsEntry();
    clearPrivateClientState();
    if (broadcast) publishLogout();
    cleanupListeners.forEach((listener) => listener());
    removeLegacyCredentials();
    set({ user: null, isHydrated: true });
  },
  hydrateFromStorage: () => {
    // Authentication is restored from the server's HttpOnly session, never storage.
    removeLegacyCredentials();
    set({ isHydrated: true });
  },
}));
