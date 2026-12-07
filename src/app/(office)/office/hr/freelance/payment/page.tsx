import type { Metadata } from "next";
import { PaymentWorkspaceContent } from "@/workspaces/office/features/freelance-payments/components/PaymentWorkspaceContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Pembayaran Freelance | ArchiStudio Office",
};

export default function FreelancePaymentPage() {
  return <PaymentWorkspaceContent payeeType="FREELANCE" />;
}
