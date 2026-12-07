import {
  Archive,
  BriefcaseBusiness,
  ClipboardList,
  FileText,
  FolderKanban,
  LayoutDashboard,
  MessageSquareText,
  ReceiptText,
  Wallet,
  Users,
  type LucideIcon,
} from "lucide-react";
import { isFieldRole } from "@/core/auth/role";
import { isCommsAllowedRole } from "@/shared/lib/comms-role";
import type { UserRole } from "@/core/types/auth.types";

export interface WorkspaceNavItem {
  href: string;
  label: string;
  icon?: LucideIcon;
  exact?: boolean;
}

export interface WorkspaceNavGroup {
  label: string;
  icon?: LucideIcon;
  collapsible?: boolean;
  showLabel?: boolean;
  items: WorkspaceNavItem[];
}

export function getGlobalNavGroups(role: UserRole, includeProjects = true): WorkspaceNavGroup[] {
  if (role === "SUPERVISOR") {
    return [
      { label: "Lapangan", collapsible: false, items: [
        { href: "/fields/supervisor/home", label: "Home", icon: LayoutDashboard, exact: true },
        { href: "/fields/supervisor/reports", label: "Laporan", icon: ClipboardList },
        { href: "/fields/supervisor/history", label: "Riwayat", icon: FileText },
        { href: "/fields/supervisor/finance", label: "Laporan Keuangan", icon: Wallet },
      ] },
      ...(includeProjects ? [{ label: "Project", collapsible: false, items: [
        { href: "/fields/supervisor/projects", label: "Semua Project", icon: FolderKanban, exact: true },
      ] }] : []),
    ];
  }
  if (role === "SITE_MANAGER") {
    return [
      { label: "Lapangan", collapsible: false, items: [
        { href: "/fields/site-manager/home", label: "Home", icon: LayoutDashboard, exact: true },
        { href: "/fields/site-manager/reports", label: "Laporan Area", icon: ClipboardList },
        { href: "/fields/site-manager/supervisor-reports", label: "Laporan Supervisor", icon: FileText },
        { href: "/fields/site-manager/history", label: "Riwayat", icon: FileText },
        { href: "/fields/site-manager/finance", label: "Laporan Keuangan", icon: Wallet },
      ] },
      ...(includeProjects ? [{ label: "Project", collapsible: false, items: [
        { href: "/fields/site-manager/projects", label: "Project Kelolaan", icon: FolderKanban, exact: true },
      ] }] : []),
    ];
  }

  const workspaceItems: WorkspaceNavItem[] = [
    { href: "/office/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/office/reports", label: "Laporan Harian", icon: FileText },
    { href: "/office/site-manager-reports", label: "Laporan Site Manager", icon: ClipboardList },
    { href: "/office/finance", label: "Laporan Keuangan", icon: Wallet },
    { href: "/office/members", label: "Anggota Tim", icon: Users },
  ];
  if (includeProjects) {
    workspaceItems.push({ href: "/office/projects", label: "Semua Project", icon: FolderKanban, exact: true });
  }

  const groups: WorkspaceNavGroup[] = [{
    label: "Workspace",
    collapsible: false,
    showLabel: false,
    items: workspaceItems,
  }];
  if (role === "OWNER") {
    groups.push({
      label: "Human Resources",
      icon: BriefcaseBusiness,
      collapsible: true,
      items: [
        { href: "/office/hr/freelance/payment", label: "Freelance" },
        { href: "/office/hr/agent/payment", label: "Agent" },
      ],
    });
  }
  groups.push({
    label: "Arsip",
    collapsible: false,
    showLabel: false,
    items: [{ href: "/office/archive", label: "Archive Project", icon: Archive }],
  });
  return groups;
}

export function getProjectNavGroups(projectId: string, role: UserRole): WorkspaceNavGroup[] {
  const base = role === "SUPERVISOR"
    ? `/fields/supervisor/projects/${projectId}`
    : role === "SITE_MANAGER"
      ? `/fields/site-manager/projects/${projectId}`
      : `/office/projects/${projectId}`;
  const groups: WorkspaceNavGroup[] = [
    {
      label: "Project",
      collapsible: false,
      showLabel: false,
      items: [
        { href: base, label: "Overview & Area", exact: true },
        { href: `${base}/drawings`, label: "Drawing" },
      ],
    },
  ];
  if (isCommsAllowedRole(role)) {
    groups.push({
      label: "Comms",
      icon: MessageSquareText,
      collapsible: true,
      items: [
        { href: `${base}/comms/in`, label: "Comms In" },
        { href: `${base}/comms/out`, label: "Comms Out" },
      ],
    });
  }
  if (role === "OWNER") {
    groups.push({
      label: "Document Out",
      icon: ReceiptText,
      collapsible: true,
      items: [{ href: `${base}/document-out`, label: "Quotation, BAST, Invoice", exact: true }],
    });
  }
  if (!isFieldRole(role)) {
    groups.push({
      label: "Document In",
      icon: ClipboardList,
      collapsible: true,
      items: [
        { href: `${base}/document-in/reports/daily`, label: "Daily Report" },
        { href: `${base}/document-in/reports/monthly`, label: "Monthly Report" },
      ],
    });
  }
  return groups;
}
