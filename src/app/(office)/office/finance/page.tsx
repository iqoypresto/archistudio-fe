import type { Metadata } from "next";
import { ExpensePage } from "@/components/field/finance/ExpensePage";

export const instant = false;

export const metadata: Metadata = {
  title: "Laporan Keuangan | ArchiStudio Office",
};

export default function OfficeFinancePage() {
  return <ExpensePage readOnly surface="office" />;
}
