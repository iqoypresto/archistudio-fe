import { CalendarDays, ClipboardList, House, Layers3, Wallet } from "lucide-react";

export const SUPERVISOR_BOTTOM_TABS = [
  { href: "/fields/supervisor/home", label: "Beranda", ariaLabel: "Beranda", icon: House },
  { href: "/fields/supervisor/reports", label: "Laporan", ariaLabel: "Laporan", icon: ClipboardList },
  { href: "/fields/supervisor/history", label: "Riwayat", ariaLabel: "Riwayat", icon: CalendarDays },
  { href: "/fields/supervisor/projects", label: "Project", ariaLabel: "Project", icon: Layers3 },
  { href: "/fields/supervisor/finance", label: "Biaya", ariaLabel: "Keuangan", icon: Wallet },
] as const;
