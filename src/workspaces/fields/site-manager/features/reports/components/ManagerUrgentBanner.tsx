import Link from "next/link";
import { ArrowRight, CircleAlert } from "lucide-react";
import { Button, buttonVariants } from "@/shared/components/ui/button";
/** Public static copy can be previewed while the session is checked, without actionable links. */
export function ManagerUrgentBanner({ preview = false }: { preview?: boolean }) {
  const label = <>Mendesak<ArrowRight aria-hidden /></>;
  return <aside className="manager-urgent-banner"><CircleAlert aria-hidden /><div><h2>Ada kendala darurat di proyek?</h2><p>Kirim laporan insiden kapan saja</p></div>
    {preview ? <span data-slot="button" className={buttonVariants({ variant: "outline" })}>{label}</span>
      : <Button nativeButton={false} render={<Link href="/fields/site-manager/reports/new?type=URGENT" />} variant="outline">{label}</Button>}
  </aside>;
}
