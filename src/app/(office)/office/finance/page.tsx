import type { Metadata } from "next";
import { OfficeFinanceContent } from "@/workspaces/office/features/finance/components/OfficeFinanceContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Laporan Keuangan | ArchiStudio Office",
};

export default function OfficeFinancePage() {
  return <OfficeFinanceContent />;
}
