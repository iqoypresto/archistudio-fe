import type { Metadata } from "next";
import { SiteManagerFinancePage } from "@/workspaces/fields/site-manager/features/finance/SiteManagerFinancePage";

export const metadata: Metadata = {
  title: "Keuangan",
};

export default function Page() {
  return <SiteManagerFinancePage />;
}
