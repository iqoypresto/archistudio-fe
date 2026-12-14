import { ClipboardList, House, HardHat, Wallet } from "lucide-react";
export const managerNavigation = [
  { href: "/fields/site-manager/home", label: "Beranda", icon: House },
  { href: "/fields/site-manager/reports", label: "Laporan", icon: ClipboardList },
  { href: "/fields/site-manager/supervisor-reports", label: "Laporan SPV", icon: HardHat },
  { href: "/fields/site-manager/finance", label: "Keuangan", icon: Wallet },
] as const;
