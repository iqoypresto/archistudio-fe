import type { Metadata } from "next";
import { AgentPaymentWorkspace } from "@/workspaces/office/features/agent-payments/components/AgentPaymentWorkspace";

export const instant = false;

export const metadata: Metadata = {
  title: "Pembayaran Freelance | ArchiStudio Office",
};

export default function FreelancePaymentPage() {
  return <AgentPaymentWorkspace payeeType="FREELANCE" />;
}
