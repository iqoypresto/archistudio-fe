import type { Metadata } from "next";
import { AgentPaymentWorkspace } from "@/components/office/agent-payment/AgentPaymentWorkspace";

export const instant = false;

export const metadata: Metadata = {
  title: "Pembayaran Agent | ArchiStudio Office",
};

export default function AgentPaymentPage() {
  return <AgentPaymentWorkspace />;
}
