"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageInfoDialog } from "@/components/ui/PageInfoDialog";
import {
  useAgentListQuery,
  useAgentPaymentsQuery,
  useCreateAgentMutation,
  useCreateAgentPaymentMutation,
  useUpdateAgentMutation,
  useVoidAgentPaymentMutation,
} from "@/hooks/agent-payment.hooks";
import { useDebouncedValue } from "@/hooks/use-debounced-value.hooks";
import { cn } from "@/lib/utils";
import { canAccessPayments } from "@/lib/validation/payment.validation";
import { useAuthStore } from "@/stores/auth.store";
import type { AgentContractStatus, AgentListItem, AgentPaymentItem } from "@/types/api/agent-payment.types";
import { AgentContractFormModal } from "./AgentContractFormModal";
import { AgentInstallmentFormModal } from "./AgentInstallmentFormModal";
import { AgentInstallmentList } from "./AgentInstallmentList";
import { AgentListPanel, type AgentSortOption } from "./AgentListPanel";
import { AgentOwnerNotesPanel } from "./AgentOwnerNotesPanel";
import { AgentSummaryCards } from "./AgentSummaryCards";
import { AgentVoidPaymentDialog } from "./AgentVoidPaymentDialog";

export function AgentPaymentWorkspace() {
  const role = useAuthStore((state) => state.user?.role);
  const allowed = canAccessPayments(role);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [statusFilter, setStatusFilter] = useState<AgentContractStatus | "ALL">("ALL");
  const [sortOption, setSortOption] = useState<AgentSortOption>("remaining:desc");
  const [agentPage, setAgentPage] = useState(1);
  const [paymentPage, setPaymentPage] = useState(1);
  const [includeVoided, setIncludeVoided] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "detail">("list");

  const [agentModalOpen, setAgentModalOpen] = useState(false);
  const [agentToEdit, setAgentToEdit] = useState<AgentListItem | null>(null);
  const [installmentModalOpen, setInstallmentModalOpen] = useState(false);
  const [paymentToVoid, setPaymentToVoid] = useState<AgentPaymentItem | null>(null);

  const [sortBy, sortOrder] = sortOption.split(":") as ["remaining" | "createdAt" | "name", "asc" | "desc"];
  const agentsQuery = useAgentListQuery(
    {
      page: agentPage,
      pageSize: 20,
      search: debouncedSearch.trim() || undefined,
      status: statusFilter === "ALL" ? undefined : statusFilter,
      sortBy,
      sortOrder,
    },
    allowed,
  );

  const agents = useMemo(() => agentsQuery.data?.data ?? [], [agentsQuery.data?.data]);
  const selectedAgent = useMemo(
    () => agents.find((item) => item.id === selectedAgentId) ?? agents[0] ?? null,
    [agents, selectedAgentId],
  );
  const activeAgentId = selectedAgent?.id ?? null;

  const paymentsQuery = useAgentPaymentsQuery(
    activeAgentId,
    { page: paymentPage, pageSize: 20, includeVoided },
    allowed && Boolean(activeAgentId),
  );

  const createAgent = useCreateAgentMutation((createdId) => {
    setSelectedAgentId(createdId);
    setPaymentPage(1);
    setMobileView("detail");
    setAgentModalOpen(false);
  });
  const updateAgent = useUpdateAgentMutation(() => {
    setAgentModalOpen(false);
    setAgentToEdit(null);
  });
  const createPayment = useCreateAgentPaymentMutation(activeAgentId, () => setInstallmentModalOpen(false));
  const voidPayment = useVoidAgentPaymentMutation(activeAgentId, () => setPaymentToVoid(null));

  if (!allowed) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 text-sm text-text-secondary">
        Modul Pembayaran Agent hanya dapat diakses oleh Owner.
      </div>
    );
  }

  const showMobileDetail = mobileView === "detail" && Boolean(selectedAgent);

  return (
    <div className="space-y-5 tabular-nums">
      <PageHeader
        title="Pembayaran Agent"
        titleSuffix={
          <PageInfoDialog
            title="Tentang Pembayaran Agent"
            description="Kelola kontrak Agent, cicilan pembayaran bertahap beserta bukti transfer wajib, pembatalan beralasan (void), dan catatan pribadi khusus Owner."
          />
        }
        action={
          <Button
            type="button"
            onClick={() => { setAgentToEdit(null); setAgentModalOpen(true); }}
            className="h-11 w-full gap-1.5 text-xs sm:h-9 sm:w-auto"
          >
            <Plus className="size-3.5" /> Tambah Agent
          </Button>
        }
      />

      <AgentSummaryCards summary={agentsQuery.data?.summary} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <AgentListPanel
          search={search}
          statusFilter={statusFilter}
          sortOption={sortOption}
          onSearchChange={(val) => { setSearch(val); setAgentPage(1); }}
          onStatusFilterChange={(val) => { setStatusFilter(val); setAgentPage(1); }}
          onSortOptionChange={(val) => { setSortOption(val); setAgentPage(1); }}
          onResetFilters={() => { setSearch(""); setStatusFilter("ALL"); setSortOption("remaining:desc"); setAgentPage(1); }}
          agents={agentsQuery.data?.data}
          meta={agentsQuery.data?.meta}
          activeAgentId={activeAgentId}
          isLoading={agentsQuery.isLoading}
          isError={agentsQuery.isError}
          error={agentsQuery.error}
          onRetry={() => agentsQuery.refetch()}
          onPageChange={setAgentPage}
          onSelectAgent={(id) => { setSelectedAgentId(id); setPaymentPage(1); setMobileView("detail"); }}
          onAddAgent={() => { setAgentToEdit(null); setAgentModalOpen(true); }}
          className={showMobileDetail ? "hidden lg:block" : undefined}
        />

        <section className={cn("space-y-5 lg:col-span-8", !showMobileDetail && "hidden lg:block")}>
          <AgentInstallmentList
            agent={selectedAgent}
            payments={paymentsQuery.data?.data}
            meta={paymentsQuery.data?.meta}
            includeVoided={includeVoided}
            onToggleIncludeVoided={(val) => { setIncludeVoided(val); setPaymentPage(1); }}
            isLoading={paymentsQuery.isLoading}
            isError={paymentsQuery.isError}
            error={paymentsQuery.error}
            onRetry={() => paymentsQuery.refetch()}
            onPageChange={setPaymentPage}
            onBackToList={() => setMobileView("list")}
            onEditAgent={() => {
              if (!selectedAgent) return;
              setAgentToEdit(selectedAgent);
              setAgentModalOpen(true);
            }}
            onAddPayment={() => setInstallmentModalOpen(true)}
            onVoidPayment={setPaymentToVoid}
          />

          {selectedAgent && <AgentOwnerNotesPanel key={selectedAgent.id} agentId={selectedAgent.id} />}
        </section>
      </div>

      {agentModalOpen && (
        <AgentContractFormModal
          key={agentToEdit?.id ?? "new-agent"}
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
          key={`${selectedAgent.id}-${selectedAgent.activePaymentCount}`}
          isOpen={installmentModalOpen}
          onClose={() => setInstallmentModalOpen(false)}
          agent={selectedAgent}
          onSubmit={(payload, idempotencyKey) => createPayment.mutate({ payload, idempotencyKey })}
          isSubmitting={createPayment.isPending}
        />
      )}

      <AgentVoidPaymentDialog
        key={paymentToVoid?.id ?? "void-none"}
        payment={paymentToVoid}
        onClose={() => setPaymentToVoid(null)}
        onConfirm={(paymentId, reason) => voidPayment.mutate({ paymentId, payload: { reason } })}
        isSubmitting={voidPayment.isPending}
      />
    </div>
  );
}
