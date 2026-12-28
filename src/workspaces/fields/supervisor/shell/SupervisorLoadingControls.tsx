import { Filter, RefreshCw, Search } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import type { SupervisorSkeletonVariant } from "../components/SupervisorContentSkeleton";

/** Preserve known controls during route/session loading; only data is a placeholder. */
export function SupervisorLoadingControls({ variant }: { variant: SupervisorSkeletonVariant }) {
  if (variant === "reports") return <div className="spv-obligation-toolbar">
    <h2>Perlu Diselesaikan <span data-pending-count aria-hidden="true">…</span></h2><Button disabled variant="outline"><RefreshCw aria-hidden="true" />Segarkan</Button>
  </div>;
  if (variant === "history" || variant === "files") return <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2">
    <div className="relative min-w-0"><Search aria-hidden="true" className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-text-secondary" /><Input disabled className="pl-11" aria-label="Pencarian sedang disiapkan" placeholder={variant === "history" ? "Cari proyek atau area" : "Cari nama file"} /></div>
    {variant === "history" && <Button variant="outline" disabled><Filter aria-hidden="true" />Filter</Button>}
  </div>;
  return null;
}
