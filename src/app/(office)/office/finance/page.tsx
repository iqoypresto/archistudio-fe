import type { Metadata } from "next";
import { OfficeFinanceContent } from "@/workspaces/office/features/finance/components/OfficeFinanceContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Laporan Keuangan",
};

export default function OfficeFinancePage() {
  return <OfficeFinanceContent />;
}
