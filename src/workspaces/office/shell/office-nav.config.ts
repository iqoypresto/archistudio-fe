import {
  Archive,
  BriefcaseBusiness,
  ClipboardList,
  FileText,
  FolderKanban,
  LayoutDashboard,
  MessageSquareText,
  ReceiptText,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/core/auth/role";
import { canAccessOfficeRoute, officeCapabilities } from "../policies/office-access.policy";

export interface OfficeNavItem {
  href: string;
  label: string;
  icon?: LucideIcon;
  exact?: boolean;
}

export interface OfficeNavGroup {
  label: string;
  icon?: LucideIcon;
  collapsible?: boolean;
  showLabel?: boolean;
  items: OfficeNavItem[];
}

export function getOfficeGlobalNavGroups(role: UserRole, includeProjects = true): OfficeNavGroup[] {
  const capabilities = officeCapabilities(role);
  const workspaceItems: OfficeNavItem[] = [
    { href: "/office/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/office/reports", label: "Laporan Harian", icon: FileText },
    { href: "/office/site-manager-reports", label: "Laporan Site Manager", icon: ClipboardList },
    { href: "/office/finance", label: "Laporan Keuangan", icon: Wallet },
    { href: "/office/members", label: "Anggota Tim", icon: Users },
  ];
  if (includeProjects && capabilities.canManageProjects) {
    workspaceItems.push({ href: "/office/projects", label: "Semua Project", icon: FolderKanban, exact: true });
  }

  const groups: OfficeNavGroup[] = [{
    label: "Workspace",
    collapsible: false,
    showLabel: false,
    items: workspaceItems.filter((item) => canAccessOfficeRoute(role, item.href)),
  }];

  const humanResourcesItems: OfficeNavItem[] = [
    { href: "/office/hr/freelance/payment", label: "Freelance" },
    { href: "/office/hr/agent/payment", label: "Agent" },
  ].filter((item) => canAccessOfficeRoute(role, item.href));
  if (humanResourcesItems.length > 0) {
    groups.push({
      label: "Human Resources",
      icon: BriefcaseBusiness,
      collapsible: true,
      items: humanResourcesItems,
    });
  }

  groups.push({
    label: "Arsip",
    collapsible: false,
    showLabel: false,
    items: [{ href: "/office/archive", label: "Archive Project", icon: Archive }]
      .filter((item) => canAccessOfficeRoute(role, item.href)),
  });

  return groups.filter((group) => group.items.length > 0);
}

export function getOfficeProjectNavGroups(projectId: string, role: UserRole): OfficeNavGroup[] {
  const base = `/office/projects/${projectId}`;
  const projectItems: OfficeNavItem[] = [
    { href: base, label: "Overview & Area", exact: true },
    { href: `${base}/drawings`, label: "Drawing" },
  ];
  const commsItems: OfficeNavItem[] = [
    { href: `${base}/comms/in`, label: "Comms In" },
    { href: `${base}/comms/out`, label: "Comms Out" },
  ];
  const documentOutItems: OfficeNavItem[] = [
    { href: `${base}/document-out`, label: "Quotation, BAST, Invoice", exact: true },
  ];
  const documentInItems: OfficeNavItem[] = [
    { href: `${base}/document-in/reports/daily`, label: "Daily Report" },
    { href: `${base}/document-in/reports/monthly`, label: "Monthly Report" },
  ];

  return [
    { label: "Project", collapsible: false, showLabel: false, items: projectItems },
    { label: "Comms", icon: MessageSquareText, collapsible: true, items: commsItems },
    {
      label: "Document Out",
      icon: ReceiptText,
      collapsible: true,
      items: documentOutItems.filter((item) => canAccessOfficeRoute(role, item.href)),
    },
    { label: "Document In", icon: ClipboardList, collapsible: true, items: documentInItems },
  ].filter((group) => group.items.length > 0);
}
