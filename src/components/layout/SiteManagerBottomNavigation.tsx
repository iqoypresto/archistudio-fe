"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, House, Layers3, ScrollText, Users, Wallet } from "lucide-react";

const tabs = [
  { href: "/site-manager/home", label: "Beranda", icon: House },
  { href: "/site-manager/reports", label: "Laporan", icon: ClipboardList },
  { href: "/site-manager/supervisor-reports", label: "Laporan SPV", icon: Users },
  { href: "/site-manager/finance", label: "Keuangan", icon: Wallet },
  { href: "/site-manager/history", label: "Riwayat", icon: ScrollText },
  { href: "/site-manager/projects", label: "Project", icon: Layers3 },
] as const;

export function SiteManagerBottomNavigation() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigasi Site Manager" className="fixed inset-x-0 bottom-[env(safe-area-inset-bottom)] z-30 mx-auto grid min-h-20 w-full max-w-md grid-cols-6 gap-0.5 border-t bg-white/95 p-1 shadow-[0_-4px_20px_rgba(15,23,42,0.08)]">
      {tabs.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${active ? "bg-blue-950 text-white" : "text-slate-700 hover:bg-slate-100"}`}>
            <Icon aria-hidden="true" className="size-5" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
