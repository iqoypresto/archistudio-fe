"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { managerNavigation } from "./manager-navigation";

export function SiteManagerBottomNavigation() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigasi Site Manager" className="manager-bottom-navigation">
      {managerNavigation.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className="manager-bottom-navigation-link flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 text-xs leading-tight font-semibold whitespace-nowrap">
            <span className="manager-bottom-navigation-icon"><Icon aria-hidden="true" className="size-5 shrink-0" />
            </span>
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
