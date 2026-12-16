"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { OfficeNavGroup, OfficeNavItem } from "./office-nav.config";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface WorkspaceBreadcrumbsProps {
  groups: OfficeNavGroup[];
  projectTitle?: string;
  projectHref?: string;
  isArchivedProject?: boolean;
  className?: string;
}

export function WorkspaceBreadcrumbs({
  groups,
  projectTitle,
  projectHref,
  isArchivedProject = false,
  className,
}: WorkspaceBreadcrumbsProps) {
  const pathname = usePathname();
  const active = findActiveItem(groups, pathname);
  const ActiveIcon = active?.item.icon;
  const items = getBreadcrumbItems(pathname, active, projectTitle, projectHref, isArchivedProject);

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex min-w-0 items-center gap-1.5 text-xs text-text-muted">
        {ActiveIcon && (
          <li aria-hidden="true" className="flex shrink-0 items-center text-text-secondary">
            <ActiveIcon className="size-3.5" />
          </li>
        )}
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
              {index > 0 && <ChevronRight className="size-3 shrink-0 text-text-muted/70" aria-hidden="true" />}
              {item.href && !isCurrent ? (
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center truncate rounded px-0.5 transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-8"
                >
                  {item.label}
                </Link>
              ) : (
                <span aria-current={isCurrent ? "page" : undefined} className="truncate font-medium text-text-secondary">{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function findActiveItem(groups: OfficeNavGroup[], pathname: string): { group: string; item: OfficeNavItem } | undefined {
  for (const group of groups) {
    const item = group.items.find((entry) => (
      pathname === entry.href || (!entry.exact && pathname.startsWith(`${entry.href}/`))
    ));
    if (item) return { group: group.label, item };
  }
  return undefined;
}

function getBreadcrumbItems(
  pathname: string,
  active: ReturnType<typeof findActiveItem>,
  projectTitle?: string,
  projectHref?: string,
  isArchivedProject = false,
): BreadcrumbItem[] {
  if (projectHref) {
    const rootItem: BreadcrumbItem = isArchivedProject
      ? { label: "Archive Project", href: "/office/archive" }
      : { label: "Semua Project", href: "/office/projects" };
    return [
      rootItem,
      { label: projectTitle ?? "Project", href: projectHref },
      { label: active?.item.label ?? "Overview & Area" },
    ];
  }
  if (pathname.startsWith("/office/reports/") && pathname.slice("/office/reports/".length).replace(/\/+$/, "").length > 0) {
    return [
      { label: "Dashboard", href: "/office/dashboard" },
      { label: "Laporan Harian", href: "/office/reports" },
      { label: "Detail Laporan" },
    ];
  }
  if (
    pathname.startsWith("/office/site-manager-reports/") &&
    pathname.slice("/office/site-manager-reports/".length).replace(/\/+$/, "").length > 0
  ) {
    return [
      { label: "Dashboard", href: "/office/dashboard" },
      { label: "Laporan Site Manager", href: "/office/site-manager-reports" },
      { label: "Detail Laporan" },
    ];
  }
  if (pathname === "/office/projects") return [{ label: "Project" }, { label: "Semua Project" }];
  if (active?.item.href === "/office/dashboard") return [{ label: active.item.label }];
  if (active) return [{ label: "Dashboard", href: "/office/dashboard" }, { label: active.item.label }];
  return [{ label: "Workspace" }];
}
