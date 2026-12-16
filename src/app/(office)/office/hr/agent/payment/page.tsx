import type { Metadata } from "next";
import { AgentPaymentWorkspace } from "@/workspaces/office/features/agent-payments/components/AgentPaymentWorkspace";

export const instant = false;

export const metadata: Metadata = {
  title: "Pembayaran Agent | ArchiStudio Office",
};

export default function AgentPaymentPage() {
  return <AgentPaymentWorkspace payeeType="AGENT" />;
}
