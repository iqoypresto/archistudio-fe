"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, House, Layers3, ScrollText, Users, Wallet } from "lucide-react";

const tabs = [
  { href: "/fields/site-manager/home", label: "Beranda", icon: House },
  { href: "/fields/site-manager/reports", label: "Laporan", icon: ClipboardList },
  { href: "/fields/site-manager/supervisor-reports", label: "Laporan SPV", icon: Users },
  { href: "/fields/site-manager/finance", label: "Keuangan", icon: Wallet },
  { href: "/fields/site-manager/history", label: "Riwayat", icon: ScrollText },
  { href: "/fields/site-manager/projects", label: "Project", icon: Layers3 },
] as const;

export function SiteManagerBottomNavigation() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigasi Site Manager" className="fixed inset-x-0 bottom-0 z-30 mx-auto flex min-h-20 w-full max-w-md snap-x snap-mandatory gap-0.5 overflow-x-auto overscroll-x-contain border-t border-border bg-surface/95 px-1.5 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-sm backdrop-blur-sm">
      {tabs.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={`flex min-h-16 min-w-[4.25rem] shrink-0 snap-start flex-col items-center justify-center gap-1 rounded-lg px-1 text-[0.6875rem] leading-tight font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary ${active ? "bg-primary-soft text-primary" : "text-text-secondary hover:bg-surface-active"}`}>
            <Icon aria-hidden="true" className="size-5 shrink-0" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
