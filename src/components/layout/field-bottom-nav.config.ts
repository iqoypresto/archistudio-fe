import { CalendarDays, ClipboardList, House, Layers3, Wallet } from "lucide-react";

export const FIELD_BOTTOM_TABS = [
  { href: "/field/home", label: "Beranda", ariaLabel: "Beranda", icon: House },
  { href: "/field/reports", label: "Laporan", ariaLabel: "Laporan", icon: ClipboardList },
  { href: "/field/history", label: "Riwayat", ariaLabel: "Riwayat", icon: CalendarDays },
  { href: "/field/projects", label: "Project", ariaLabel: "Project", icon: Layers3 },
  { href: "/field/finance", label: "Biaya", ariaLabel: "Keuangan", icon: Wallet },
] as const;
