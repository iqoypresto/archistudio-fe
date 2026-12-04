"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageInfoDialog } from "@/components/ui/PageInfoDialog";
import {
  useCreatePayeeMutation, useCreatePaymentRecordMutation, usePayeeRecordsQuery,
  usePaymentPeopleQuery, useUpdatePaymentRecordMutation,
} from "@/hooks/payment.hooks";
import { useDebouncedValue } from "@/hooks/use-debounced-value.hooks";
import { cn } from "@/lib/utils";
import { canAccessPayments, getPayeeTypeLabel } from "@/lib/validation/payment.validation";
import { useAuthStore } from "@/stores/auth.store";
import type { PayeeType, PaymentRecordItem } from "@/types/api/payment.types";
import { filterAndSortPeople, type PayeeStatusFilter, type RecordStatusFilter } from "./payment-priority.utils";
import { PaymentPayeeFormModal } from "./PaymentPayeeFormModal";
import { PaymentPayeeList } from "./PaymentPayeeList";
import { PaymentRecordFormModal } from "./PaymentRecordFormModal";
import { PaymentRecordList } from "./PaymentRecordList";
import { PaymentSummaryCards } from "./PaymentSummaryCards";

export function PaymentWorkspaceContent({ payeeType }: { payeeType: PayeeType }) {
  const role = useAuthStore((state) => state.user?.role);
  const allowed = canAccessPayments(role);
  const label = getPayeeTypeLabel(payeeType);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [payeeStatusFilter, setPayeeStatusFilter] = useState<PayeeStatusFilter>("ALL");
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "detail">("list");
  const [statusFilter, setStatusFilter] = useState<RecordStatusFilter>("ALL");
  const [isPayeeModalOpen, setIsPayeeModalOpen] = useState(false);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [recordToEdit, setRecordToEdit] = useState<PaymentRecordItem | null>(null);

  const allPeopleQuery = usePaymentPeopleQuery({ type: payeeType }, { enabled: allowed });
  const peopleQuery = usePaymentPeopleQuery(
    { type: payeeType, search: debouncedSearch.trim() || undefined },
    { enabled: allowed },
  );

  const allPeople = useMemo(() => allPeopleQuery.data ?? [], [allPeopleQuery.data]);
  const visiblePeople = useMemo(
    () => (peopleQuery.data ? filterAndSortPeople(peopleQuery.data, payeeStatusFilter) : undefined),
    [peopleQuery.data, payeeStatusFilter],
  );
  const selectedPayee = useMemo(
    () => visiblePeople?.find((item) => item.id === selectedPersonId) ?? visiblePeople?.[0] ?? null,
    [visiblePeople, selectedPersonId],
  );
  const activePersonId = selectedPayee?.id ?? null;

  const globalTotals = useMemo(
    () => allPeople.reduce(
      (acc, person) => ({
        totalPaid: acc.totalPaid + person.summary.totalPaid,
        totalUnpaid: acc.totalUnpaid + person.summary.totalUnpaid,
        paidCount: acc.paidCount + person.summary.paidCount,
        unpaidCount: acc.unpaidCount + person.summary.unpaidCount,
        overdueUnpaidCount: acc.overdueUnpaidCount + (person.summary.overdueUnpaidCount ?? 0),
      }),
      { totalPaid: 0, totalUnpaid: 0, paidCount: 0, unpaidCount: 0, overdueUnpaidCount: 0 },
    ),
    [allPeople],
  );

  const recordStatusQuery = statusFilter === "PAID"
    ? { status: "PAID" as const }
    : statusFilter === "UNPAID" || statusFilter === "OVERDUE"
      ? { status: "UNPAID" as const }
      : undefined;
  const recordsQuery = usePayeeRecordsQuery(
    activePersonId,
    recordStatusQuery,
    { enabled: allowed && Boolean(activePersonId) },
  );

  const createPayee = useCreatePayeeMutation((createdId) => {
    setSelectedPersonId(createdId);
    setMobileView("detail");
    setIsPayeeModalOpen(false);
  });
  const createRecord = useCreatePaymentRecordMutation(activePersonId, () => setIsRecordModalOpen(false));
  const updateRecord = useUpdatePaymentRecordMutation(() => {
    setIsRecordModalOpen(false);
    setRecordToEdit(null);
  });

  if (!allowed) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 text-sm text-text-secondary">
        Modul pembayaran {label} hanya dapat diakses oleh Owner.
      </div>
    );
  }

  const showMobileDetail = mobileView === "detail" && Boolean(selectedPayee);

  return (
    <div className="space-y-5 tabular-nums">
      <PageHeader
        title={`Pembayaran ${label}`}
        titleSuffix={
          <PageInfoDialog
            title={`Tentang Pembayaran ${label}`}
            description={`Catat dan pantau pembayaran ${label.toLowerCase()} global di luar proyek beserta bukti transfer.`}
          />
        }
        action={
          <Button type="button" onClick={() => setIsPayeeModalOpen(true)} className="h-11 w-full gap-1.5 text-xs sm:h-9 sm:w-auto">
            <Plus className="size-3.5" /> Tambah {label}
          </Button>
        }
      />

      <PaymentSummaryCards
        label={label}
        peopleCount={allPeople.length}
        totalPaid={globalTotals.totalPaid}
        totalUnpaid={globalTotals.totalUnpaid}
        paidCount={globalTotals.paidCount}
        unpaidCount={globalTotals.unpaidCount}
        overdueUnpaidCount={globalTotals.overdueUnpaidCount}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <PaymentPayeeList
          label={label}
          search={search}
          statusFilter={payeeStatusFilter}
          onSearchChange={setSearch}
          onStatusFilterChange={setPayeeStatusFilter}
          onResetFilters={() => { setSearch(""); setPayeeStatusFilter("ALL"); }}
          people={visiblePeople}
          activePersonId={activePersonId}
          isLoading={peopleQuery.isLoading}
          isError={peopleQuery.isError}
          error={peopleQuery.error}
          onRetry={() => peopleQuery.refetch()}
          onSelectPerson={(id) => {
            setSelectedPersonId(id);
            setStatusFilter("ALL");
            setMobileView("detail");
            if (typeof window !== "undefined" && window.innerWidth < 1024) window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onAddPerson={() => setIsPayeeModalOpen(true)}
          className={showMobileDetail ? "hidden lg:block" : undefined}
        />

        <section className={cn("lg:col-span-8", !showMobileDetail && "hidden lg:block")}>
          <PaymentRecordList
            payeeLabel={label}
            selectedPayee={selectedPayee}
            records={recordsQuery.data}
            isLoading={recordsQuery.isLoading}
            isError={recordsQuery.isError}
            error={recordsQuery.error}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            onRetry={() => recordsQuery.refetch()}
            onBackToList={() => setMobileView("list")}
            onAddRecord={() => { setRecordToEdit(null); setIsRecordModalOpen(true); }}
            onEditRecord={(record) => { setRecordToEdit(record); setIsRecordModalOpen(true); }}
          />
        </section>
      </div>

      <PaymentPayeeFormModal
        isOpen={isPayeeModalOpen}
        onClose={() => setIsPayeeModalOpen(false)}
        payeeType={payeeType}
        onSubmit={(payload) => createPayee.mutate(payload)}
        isSubmitting={createPayee.isPending}
      />

      {selectedPayee && isRecordModalOpen && (
        <PaymentRecordFormModal
          key={`${selectedPayee.id}-${recordToEdit?.id ?? "new"}`}
          isOpen={isRecordModalOpen}
          onClose={() => { setIsRecordModalOpen(false); setRecordToEdit(null); }}
          payeeId={selectedPayee.id}
          payeeName={selectedPayee.name}
          recordToEdit={recordToEdit}
          onSubmitCreate={(payload) => createRecord.mutate(payload)}
          onSubmitUpdate={(recordId, payload) => updateRecord.mutate({ recordId, payload })}
          isSubmitting={createRecord.isPending || updateRecord.isPending}
        />
      )}
    </div>
  );
}
