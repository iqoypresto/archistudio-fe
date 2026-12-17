"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { PageInfoDialog } from "@/shared/components/ui/PageInfoDialog";
import {
  useAgentListQuery,
  useAgentPaymentsQuery,
  useCancelAgentPaymentMutation,
  useCreateAgentMutation,
  useCreateAgentPaymentMutation,
  useUpdateAgentMutation,
} from "@/workspaces/office/features/agent-payments/hooks/agent-payment.hooks";
import { getContractSubjectConfig } from "@/workspaces/office/features/agent-payments/lib/contract-subject.config";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { cn } from "@/shared/lib/cn";
import type { AgentContractStatus, AgentListItem, AgentPaymentItem, ContractPayeeType } from "@/workspaces/office/features/agent-payments/types/agent-payment.types";
import { AgentCancelPaymentDialog } from "./AgentCancelPaymentDialog";
import { AgentContractFormModal } from "./AgentContractFormModal";
import { AgentInstallmentFormModal } from "./AgentInstallmentFormModal";
import { AgentInstallmentList } from "./AgentInstallmentList";
import { AgentListPanel } from "./AgentListPanel";
import { AgentOwnerNotesPanel } from "./AgentOwnerNotesPanel";
import { AgentSummaryCards } from "./AgentSummaryCards";

interface AgentPaymentWorkspaceProps {
  payeeType?: ContractPayeeType;
}

export function AgentPaymentWorkspace({ payeeType = "AGENT" }: AgentPaymentWorkspaceProps) {
  const subject = getContractSubjectConfig(payeeType);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [statusFilter, setStatusFilter] = useState<AgentContractStatus | "ALL">("ALL");
  const [agentPage, setAgentPage] = useState(1);
  const [paymentPage, setPaymentPage] = useState(1);
  const [includeCancelled, setIncludeCancelled] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "detail">("list");
  const [agentModalOpen, setAgentModalOpen] = useState(false);
  const [agentToEdit, setAgentToEdit] = useState<AgentListItem | null>(null);
  const [installmentModalOpen, setInstallmentModalOpen] = useState(false);
  const [paymentToCancel, setPaymentToCancel] = useState<AgentPaymentItem | null>(null);

  const agentsQuery = useAgentListQuery(
    {
      page: agentPage,
      pageSize: 20,
      search: debouncedSearch.trim() || undefined,
      status: statusFilter === "ALL" ? undefined : statusFilter,
    },
    true,
    payeeType,
  );
  const agents = useMemo(() => agentsQuery.data?.data ?? [], [agentsQuery.data?.data]);
  const selectedAgent = useMemo(
    () => agents.find((item) => item.id === selectedAgentId) ?? agents[0] ?? null,
    [agents, selectedAgentId],
  );
  const activeAgentId = selectedAgent?.id ?? null;

  const paymentsQuery = useAgentPaymentsQuery(
    activeAgentId,
    { page: paymentPage, pageSize: 20, includeCancelled },
    Boolean(activeAgentId),
    payeeType,
  );

  const createAgent = useCreateAgentMutation((createdId) => {
    setStatusFilter("ALL");
    setSearch("");
    setAgentPage(1);
    setSelectedAgentId(createdId);
    setPaymentPage(1);
    setMobileView("detail");
    setAgentModalOpen(false);
  }, payeeType);
  const updateAgent = useUpdateAgentMutation(() => {
    setAgentModalOpen(false);
    setAgentToEdit(null);
  }, payeeType);
  const createPayment = useCreateAgentPaymentMutation(activeAgentId, () => setInstallmentModalOpen(false), payeeType);
  const cancelPayment = useCancelAgentPaymentMutation(activeAgentId, () => setPaymentToCancel(null), payeeType);
  const showMobileDetail = mobileView === "detail" && Boolean(selectedAgent);

  return (
    <div className="space-y-5 tabular-nums">
      <PageHeader
        title={subject.title}
        titleSuffix={<PageInfoDialog title={`Tentang ${subject.title}`} description={subject.infoDescription} />}
        action={
          <Button
            type="button"
            onClick={() => { setAgentToEdit(null); setAgentModalOpen(true); }}
            className="h-11 w-full gap-1.5 text-xs sm:h-9 sm:w-auto"
          >
            <Plus className="size-3.5" /> Tambah {subject.entityLabel}
          </Button>
        }
      />

      <AgentSummaryCards
        payeeType={payeeType}
        summary={agentsQuery.data?.summary}
        isLoading={agentsQuery.isLoading}
        isError={agentsQuery.isError}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <AgentListPanel
          payeeType={payeeType}
          search={search}
          statusFilter={statusFilter}
          onSearchChange={(val) => { setSearch(val); setAgentPage(1); }}
          onStatusFilterChange={(val) => { setStatusFilter(val); setAgentPage(1); }}
          agents={agentsQuery.data?.data}
          meta={agentsQuery.data?.meta}
          activeAgentId={activeAgentId}
          isLoading={agentsQuery.isLoading}
          isError={agentsQuery.isError}
          error={agentsQuery.error}
          onRetry={() => agentsQuery.refetch()}
          onPageChange={setAgentPage}
          onSelectAgent={(id) => {
            setSelectedAgentId(id);
            setPaymentPage(1);
            setMobileView("detail");
            if (typeof window !== "undefined" && window.innerWidth < 1024) {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          onAddAgent={() => { setAgentToEdit(null); setAgentModalOpen(true); }}
          className={showMobileDetail ? "hidden lg:block" : undefined}
        />

        <section className={cn("space-y-5 lg:col-span-8", !showMobileDetail && "hidden lg:block")}>
          <AgentInstallmentList
            payeeType={payeeType}
            agent={selectedAgent}
            payments={paymentsQuery.data?.data}
            meta={paymentsQuery.data?.meta}
            includeCancelled={includeCancelled}
            onToggleIncludeCancelled={(val) => { setIncludeCancelled(val); setPaymentPage(1); }}
            isLoading={paymentsQuery.isLoading}
            isError={paymentsQuery.isError}
            error={paymentsQuery.error}
            onRetry={() => paymentsQuery.refetch()}
            onPageChange={setPaymentPage}
            onBackToList={() => setMobileView("list")}
            onEditAgent={() => { if (!selectedAgent) return; setAgentToEdit(selectedAgent); setAgentModalOpen(true); }}
            onAddPayment={() => setInstallmentModalOpen(true)}
            onCancelPayment={setPaymentToCancel}
          />
          {selectedAgent && <AgentOwnerNotesPanel key={`${payeeType}-${selectedAgent.id}`} payeeType={payeeType} agentId={selectedAgent.id} />}
        </section>
      </div>

      {agentModalOpen && (
        <AgentContractFormModal
          key={agentToEdit?.id ?? `new-${payeeType}`}
          payeeType={payeeType}
          isOpen={agentModalOpen}
          onClose={() => { setAgentModalOpen(false); setAgentToEdit(null); }}
          agentToEdit={agentToEdit}
          onSubmitCreate={(payload) => createAgent.mutate(payload)}
          onSubmitUpdate={(agentId, payload) => updateAgent.mutate({ agentId, payload })}
          isSubmitting={createAgent.isPending || updateAgent.isPending}
        />
      )}

      {selectedAgent && installmentModalOpen && (
        <AgentInstallmentFormModal
          key={`${payeeType}-${selectedAgent.id}-${selectedAgent.activePaymentCount}`}
          payeeType={payeeType}
          isOpen={installmentModalOpen}
          onClose={() => setInstallmentModalOpen(false)}
          agent={selectedAgent}
          onSubmit={(payload, idempotencyKey) => createPayment.mutate({ payload, idempotencyKey })}
          isSubmitting={createPayment.isPending}
        />
      )}

      <AgentCancelPaymentDialog
        key={paymentToCancel?.id ?? "cancel-none"}
        payeeType={payeeType}
        payment={paymentToCancel}
        onClose={() => setPaymentToCancel(null)}
        onConfirm={(paymentId, reason) => cancelPayment.mutate({ paymentId, payload: { reason } })}
        isSubmitting={cancelPayment.isPending}
      />
    </div>
  );
}
