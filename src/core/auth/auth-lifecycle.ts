let generation = 0;
let controller = new AbortController();
const REPORT_PREFIX = "archistudio:supervisor-report:";

export function getAuthGeneration() { return generation; }
export function getAuthSignal() { return controller.signal; }

export function clearPrivateClientState() {
  generation += 1;
  controller.abort();
  controller = new AbortController();
  if (typeof window === "undefined") return;
  try {
    const keys = Array.from({ length: window.sessionStorage.length }, (_, index) => window.sessionStorage.key(index));
    for (const key of keys) if ((key?.startsWith(REPORT_PREFIX) || key?.startsWith("archistudio:site-manager-report:"))) window.sessionStorage.removeItem(key);
  } catch { /* Restricted storage must not prevent logout. */ }
}

export function publishLogout() {
  if (typeof window === "undefined") return;
  try { window.localStorage.setItem("archistudio:logout", `${Date.now()}:${crypto.randomUUID()}`); }
  catch { /* Other tabs will also lose access when the server rejects their session. */ }
}

export function listenForLogout(clearSession: () => void) {
  const receive = (event: StorageEvent) => { if (event.key === "archistudio:logout") clearSession(); };
  window.addEventListener("storage", receive);
  return () => window.removeEventListener("storage", receive);
}
