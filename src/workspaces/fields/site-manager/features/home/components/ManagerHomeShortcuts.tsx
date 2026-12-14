import Link from "next/link";
import { Building2, ClipboardCheck, HardHat, History, Wallet, Zap } from "lucide-react";

const shortcuts = [
  { path: "reports", lines: ["Laporan", "Rutin"], icon: ClipboardCheck, tone: "routine" },
  { path: "reports/new?type=URGENT", lines: ["Laporan", "Mendesak"], icon: Zap, tone: "urgent" },
  { path: "reports?tab=history", lines: ["Riwayat", "Laporan"], icon: History, tone: "history" },
  { path: "supervisor-reports", lines: ["Laporan", "SPV"], icon: HardHat, tone: "supervisor" },
  { path: "finance", lines: ["Keuangan"], icon: Wallet, tone: "finance" },
  { path: "projects", lines: ["Project &", "Area"], icon: Building2, tone: "project" },
];

export function ManagerHomeShortcuts() {
  return <section aria-labelledby="manager-menu-title"><h2 id="manager-menu-title" className="manager-section-title">Menu Utama</h2>
    <div className="manager-shortcut-grid">{shortcuts.map(({ path, lines, icon: Icon, tone }) =>
      <Link key={path} href={`/fields/site-manager/${path}`} className="site-manager-shortcut manager-home-shortcut">
        <span className={`manager-shortcut-icon manager-shortcut-${tone}`}><Icon aria-hidden /></span>
        <span className="manager-shortcut-label">{lines.map(line => <span key={line} className="block">{line}</span>)}</span>
      </Link>)}
    </div>
  </section>;
}
