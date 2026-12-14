import { AuthBrand } from "./AuthBrand";
import { Button } from "@/shared/components/ui/button";

/** Global, role-neutral auth fallback; it never fetches data or imposes a splash duration. */
export function SessionCheckView({ failed = false, onRetry }: { failed?: boolean; onRetry?: () => void }) {
  return <main className="session-check" data-session-check={failed ? "error" : "pending"}>
    <div className="session-check-content">
      <AuthBrand variant="session" />
      {failed ? <div className="session-check-error">
        <p role="alert">Tidak dapat memeriksa sesi. Periksa koneksi lalu coba lagi.</p>
        <Button variant="outline" onClick={onRetry}>Coba lagi</Button>
      </div> : <span role="status" aria-live="polite" className="sr-only">Memeriksa sesi ArchiStudio</span>}
    </div>
  </main>;
}
