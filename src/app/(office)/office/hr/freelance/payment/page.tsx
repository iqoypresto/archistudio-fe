import type { Metadata } from "next";
import { PaymentWorkspaceContent } from "@/components/office/payment/PaymentWorkspaceContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Pembayaran Freelance | ArchiStudio Office",
};

export default function FreelancePaymentPage() {
  return <PaymentWorkspaceContent payeeType="FREELANCE" />;
}
