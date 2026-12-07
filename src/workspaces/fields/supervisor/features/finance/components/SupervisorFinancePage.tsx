"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { ProjectFilePreviewDialog } from "@/shared/components/files/ProjectFilePreviewDialog";
import { Button } from "@/shared/components/ui/button";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { PageInfoDialog } from "@/shared/components/ui/PageInfoDialog";
import { useCreateExpenseMutation, useExpenseListQuery, useExpenseSummaryQuery } from "@/workspaces/fields/supervisor/features/finance/hooks/expense.hooks";
import { useSupervisorBootstrapQuery } from "@/workspaces/fields/supervisor/features/finance/hooks/supervisor-bootstrap.hooks";
import { uploadApi } from "@/core/api/upload.api";
import type { ExpenseCategory } from "@/workspaces/fields/supervisor/features/finance/types/expense.types";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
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

export function SupervisorFinancePage() {
  const supervisorTheme = true;
  const bootstrap = useSupervisorBootstrapQuery();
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

  const list = useExpenseListQuery(selectedProjectId, "field", page);
  const summary = useExpenseSummaryQuery(selectedProjectId, weekStart, "field");
  const createExpense = useCreateExpenseMutation();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedProjectId || !areaId || !proof || !description.trim() || Number(amount) <= 0) {
      toast.error("Lengkapi proyek, area, kategori, tanggal, nominal, keterangan, dan bukti foto.");
      return;
    }
    const expenseId = crypto.randomUUID();
    try {
      setProgress(0);
      const uploaded = await uploadApi.uploadFile(
        { purpose: "expense-proof", projectId: selectedProjectId, areaId, expenseId, expenseDate },
        proof, proof.type as "image/jpeg" | "image/png", setProgress, proof.name, "field",
      );
      const proofStoredFileId = uploaded.storedFileId;
      const payload = { expenseId, projectId: selectedProjectId, areaId, category, expenseDate, amount: Number(amount), description: description.trim(), proofStoredFileId };
      await createExpense.mutateAsync(payload);
      setAmount(""); setDescription(""); setProof(null); setFormOpen(false); setProgress(null);
      toast.success("Pengeluaran berhasil dicatat.");
    } catch (error) {
      setProgress(null);
      toast.error(error instanceof Error ? error.message : "Pengeluaran gagal disimpan.");
    }
  }

  return (
    <div className="supervisor-finance-theme space-y-4 px-4 py-5 tabular-nums">
      <PageHeader
        title="Laporan Keuangan"
        titleSuffix={
          <PageInfoDialog
            title="Tentang Laporan Keuangan"
            description="Catat setiap pengeluaran operasional pada proyek aktif beserta bukti fotonya."
          />
        }
        action={
          <Button type="button" size="sm" onClick={() => setFormOpen((v) => !v)} className="h-11 w-full gap-1.5 text-xs sm:h-9 sm:w-auto">
            <Plus className="size-3.5" /> Catat Pengeluaran
          </Button>
        }
      />

      {isFormOpen && (
        <ExpenseFormCard
          supervisorTheme={supervisorTheme}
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
          isPending={createExpense.isPending}
          onAreaChange={setAreaId}
          onCategoryChange={setCategory}
          onDateChange={setExpenseDate}
          onAmountChange={setAmount}
          onDescriptionChange={setDescription}
          onProofChange={setProof}
          onCancel={() => setFormOpen(false)}
          onSubmit={submit}
        />
      )}

      <ExpenseSummaryAndHistory
        supervisorTheme={supervisorTheme}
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
        onPreviewFile={setPreviewFile}
      />

      <ProjectFilePreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} showImageRetry={supervisorTheme} />
    </div>
  );
}
