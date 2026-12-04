"use client";

import { useMemo, useState, type FormEvent } from "react";
import { FileDown, Plus } from "lucide-react";
import { toast } from "sonner";
import { ProjectFilePreviewDialog } from "@/components/field/project/ProjectFilePreviewDialog";
import { OfficeFinanceContent } from "@/components/office/finance/OfficeFinanceContent";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageInfoDialog } from "@/components/ui/PageInfoDialog";
import { useCreateExpenseMutation, useExpenseListQuery, useExpenseSummaryQuery, useReviseExpenseMutation } from "@/hooks/expense.hooks";
import { useFieldBootstrapQuery } from "@/hooks/field-bootstrap.hooks";
import type { ApiSurface } from "@/lib/api/api-surface";
import { expenseApi } from "@/lib/api/expense.api";
import { uploadApi } from "@/lib/api/upload.api";
import type { ExpenseCategory, ExpenseItem } from "@/types/api/expense.types";
import type { ProjectFilePreviewItem } from "@/types/project-file.types";
import { ExpenseFormCard } from "./ExpenseFormCard";
import { ExpenseSummaryAndHistory } from "./ExpenseSummaryAndHistory";

const todayJakarta = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

function mondayOf(dateValue: string): string {
  const d = new Date(`${dateValue}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

function shiftDays(dateValue: string, days: number): string {
  const d = new Date(`${dateValue}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function ExpensePage({ readOnly = false, surface = "field" }: { readOnly?: boolean; surface?: ApiSurface }) {
  if (surface === "office") return <OfficeFinanceContent />;
  return <FieldExpensePage readOnly={readOnly} surface={surface} />;
}

function FieldExpensePage({ readOnly, surface }: { readOnly: boolean; surface: ApiSurface }) {
  const bootstrap = useFieldBootstrapQuery(true);
  const areas = useMemo(
    () => bootstrap.data?.areas.filter((item) => item.area.project.status === "BERJALAN") ?? [],
    [bootstrap.data?.areas],
  );
  const projects = useMemo<Array<{ id: string; name: string }>>(
    () => [...new Map(areas.map((item) => [item.area.project.id, item.area.project])).values()],
    [areas],
  );

  const [projectId, setProjectId] = useState("");
  const selectedProjectId = projectId || projects[0]?.id || "";
  const [weekStart, setWeekStart] = useState(() => mondayOf(todayJakarta()));
  const [page, setPage] = useState(1);
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);
  const [isFormOpen, setFormOpen] = useState(false);
  const [areaId, setAreaId] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("MEAL");
  const [expenseDate, setExpenseDate] = useState(todayJakarta);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);

  const list = useExpenseListQuery(selectedProjectId, surface, page);
  const summary = useExpenseSummaryQuery(selectedProjectId, weekStart, surface);
  const createExpense = useCreateExpenseMutation();
  const reviseExpense = useReviseExpenseMutation();

  function beginEdit(item: ExpenseItem) {
    setEditingExpense(item);
    setProjectId(item.projectId);
    setAreaId(item.areaId);
    setCategory(item.category);
    setExpenseDate(item.expenseDate);
    setAmount(item.amount);
    setDescription(item.description);
    setProof(null);
    setFormOpen(true);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedProjectId || !areaId || (!proof && !editingExpense) || !description.trim() || Number(amount) <= 0) {
      toast.error("Lengkapi proyek, area, kategori, tanggal, nominal, keterangan, dan bukti foto.");
      return;
    }
    const expenseId = editingExpense?.id ?? crypto.randomUUID();
    try {
      let proofStoredFileId = editingExpense?.proofStoredFileId ?? "";
      if (proof) {
        setProgress(0);
        const uploaded = await uploadApi.uploadFile(
          { purpose: "expense-proof", projectId: selectedProjectId, areaId, expenseId, expenseDate },
          proof, proof.type as "image/jpeg" | "image/png", setProgress, proof.name, "field",
        );
        proofStoredFileId = uploaded.storedFileId;
      }
      const payload = { expenseId, projectId: selectedProjectId, areaId, category, expenseDate, amount: Number(amount), description: description.trim(), proofStoredFileId };
      if (editingExpense) await reviseExpense.mutateAsync({ expenseId, payload: { ...payload, changeSummary: "Perbaikan sesuai permintaan revisi." } });
      else await createExpense.mutateAsync(payload);
      setAmount(""); setDescription(""); setProof(null); setEditingExpense(null); setFormOpen(false); setProgress(null);
      toast.success(editingExpense ? "Pengeluaran berhasil direvisi." : "Pengeluaran berhasil dicatat.");
    } catch (error) {
      setProgress(null);
      toast.error(error instanceof Error ? error.message : "Pengeluaran gagal disimpan.");
    }
  }

  async function exportWeek() {
    try {
      const file = await expenseApi.exportCsv(selectedProjectId, weekStart, surface);
      const url = URL.createObjectURL(file);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `pengeluaran-${weekStart}.csv`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Ekspor gagal.");
    }
  }

  return (
    <div className={surface === "office" ? "space-y-5 tabular-nums" : "space-y-4 px-4 py-5 tabular-nums"}>
      <PageHeader
        title="Laporan Keuangan"
        titleSuffix={
          <PageInfoDialog
            title="Tentang Laporan Keuangan"
            description={readOnly ? "Ringkasan mingguan dan riwayat pengeluaran proyek aktif." : "Catat setiap pengeluaran operasional pada proyek aktif beserta bukti fotonya."}
          />
        }
        action={
          readOnly ? (
            <Button type="button" variant="outline" size="sm" onClick={() => void exportWeek()} disabled={!selectedProjectId} className="h-10 w-full gap-1.5 text-xs sm:h-9 sm:w-auto">
              <FileDown className="size-3.5" /> Ekspor Excel (CSV)
            </Button>
          ) : (
            <Button type="button" size="sm" onClick={() => setFormOpen((v) => !v)} className="h-11 w-full gap-1.5 text-xs sm:h-9 sm:w-auto">
              <Plus className="size-3.5" /> Catat Pengeluaran
            </Button>
          )
        }
      />

      {isFormOpen && (
        <ExpenseFormCard
          editingExpense={editingExpense}
          areas={areas}
          selectedProjectId={selectedProjectId}
          areaId={areaId}
          category={category}
          expenseDate={expenseDate}
          maxDate={todayJakarta()}
          amount={amount}
          description={description}
          proof={proof}
          progress={progress}
          isPending={createExpense.isPending || reviseExpense.isPending}
          onAreaChange={setAreaId}
          onCategoryChange={setCategory}
          onDateChange={setExpenseDate}
          onAmountChange={setAmount}
          onDescriptionChange={setDescription}
          onProofChange={setProof}
          onCancel={() => { setFormOpen(false); setEditingExpense(null); }}
          onSubmit={submit}
        />
      )}

      <ExpenseSummaryAndHistory
        readOnly={readOnly}
        surface={surface}
        projects={projects}
        selectedProjectId={selectedProjectId}
        weekStart={weekStart}
        weekEnd={shiftDays(weekStart, 6)}
        summary={summary.data}
        items={list.data?.data}
        meta={list.data?.meta}
        page={page}
        isLoading={list.isLoading}
        isError={list.isError}
        error={list.error}
        onProjectChange={(nextId) => { setProjectId(nextId); setAreaId(""); setPage(1); }}
        onShiftWeek={(days) => setWeekStart((d) => shiftDays(d, days))}
        onRetry={() => void list.refetch()}
        onPageChange={setPage}
        onEditItem={beginEdit}
        onPreviewFile={setPreviewFile}
      />

      <ProjectFilePreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} />
    </div>
  );
}
