"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, House, HardHat, Wallet } from "lucide-react";
import { useSiteManagerBootstrapQuery } from "../features/home/hooks/use-site-manager-bootstrap";

const tabs = [
  { href: "/fields/site-manager/home", label: "Beranda", icon: House },
  { href: "/fields/site-manager/reports", label: "Laporan", icon: ClipboardList },
  { href: "/fields/site-manager/supervisor-reports", label: "Laporan SPV", icon: HardHat },
  { href: "/fields/site-manager/finance", label: "Keuangan", icon: Wallet },
] as const;

export function SiteManagerBottomNavigation() {
  const pathname = usePathname();
  const home = useSiteManagerBootstrapQuery();
  const pending = home.data ? home.data.summary.currentWeekMissing + home.data.summary.overdueMissing : null;
  return (
    <nav aria-label="Navigasi Site Manager" className="fixed inset-x-0 bottom-0 z-30 mx-auto flex min-h-20 w-full max-w-md gap-1 border-t border-slate-200 bg-white px-2 pt-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(15,23,42,0.05)]">
      {tabs.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={`flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-1 text-xs leading-tight font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-600 ${active ? "text-indigo-700" : "text-slate-500 hover:bg-slate-50"}`}>
            <span className={`relative rounded-full px-3.5 py-1 ${active ? "bg-indigo-100" : ""}`}><Icon aria-hidden="true" className="size-5 shrink-0" />
              {label === "Laporan" && pending !== null && pending > 0 && <span aria-label={`${pending} laporan belum terkirim`} className="absolute -top-1 right-0 grid min-w-4 place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">{pending > 99 ? "99+" : pending}</span>}
            </span>
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
