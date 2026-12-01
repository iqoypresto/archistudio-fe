"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, FileDown, ImagePlus, Plus, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useFieldBootstrapQuery } from "@/hooks/field-bootstrap.hooks";
import { useProjectsQuery } from "@/hooks/project.hooks";
import { useCreateExpenseMutation, useExpenseListQuery, useExpenseSummaryQuery, useReviseExpenseMutation } from "@/hooks/expense.hooks";
import type { ExpenseCategory, ExpenseItem } from "@/types/api/expense.types";
import type { ProjectListItem } from "@/types/api/project.types";
import type { ApiSurface } from "@/lib/api/api-surface";
import { uploadApi } from "@/lib/api/upload.api";
import { expenseApi } from "@/lib/api/expense.api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExpenseRevisionRequestButton } from "./ExpenseRevisionRequestButton";

const CATEGORIES: { value: ExpenseCategory; label: string; color: string }[] = [
  { value: "MEAL", label: "Makan", color: "#1d4ed8" },
  { value: "TRANSPORT_FUEL", label: "Transportasi / bensin", color: "#0f766e" },
  { value: "LODGING", label: "Penginapan", color: "#7c3aed" },
  { value: "MATERIAL_SUPPLIES", label: "Material / perlengkapan", color: "#d97706" },
  { value: "OTHER", label: "Lainnya", color: "#64748b" },
];

function todayJakarta(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
function mondayOf(dateValue: string): string {
  const d = new Date(`${dateValue}T00:00:00Z`);
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day);
  return d.toISOString().slice(0, 10);
}
function moveWeek(start: string, amount: number): string {
  const date = new Date(`${start}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount * 7);
  return date.toISOString().slice(0, 10);
}
function weekEnd(start: string): string {
  const date = new Date(`${start}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 6);
  return date.toISOString().slice(0, 10);
}
function rupiah(value: string | number): string {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value));
}

export function ExpensePage({ readOnly = false, surface = "field" }: { readOnly?: boolean; surface?: ApiSurface }) {
  const bootstrap = useFieldBootstrapQuery(surface === "field");
  const officeProjects = useProjectsQuery({ status: "BERJALAN", page: 1, pageSize: 100 }, { enabled: surface === "office", surface });
  const areas = bootstrap.data?.areas.filter((item) => item.area.project.status === "BERJALAN") ?? [];
  const projects = useMemo<ProjectListItem[]>(() => surface === "office"
    ? officeProjects.data?.data ?? []
    : [...new Map(areas.map((item) => [item.area.project.id, item.area.project])).values()], [areas, officeProjects.data?.data, surface]);
  const [projectId, setProjectId] = useState("");
  const selectedProjectId = projectId || projects[0]?.id || "";
  const [weekStart, setWeekStart] = useState(() => mondayOf(todayJakarta()));
  const [page, setPage] = useState(1);
  const list = useExpenseListQuery(selectedProjectId, surface, page);
  const summary = useExpenseSummaryQuery(selectedProjectId, weekStart, surface);
  const createExpense = useCreateExpenseMutation();
  const reviseExpense = useReviseExpenseMutation();
  const [isFormOpen, setFormOpen] = useState(false);
  const [areaId, setAreaId] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("MEAL");
  const [expenseDate, setExpenseDate] = useState(todayJakarta());
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);

  function beginEdit(item: ExpenseItem) {
    setEditingExpense(item); setProjectId(item.projectId); setAreaId(item.areaId);
    setCategory(item.category); setExpenseDate(item.expenseDate); setAmount(item.amount);
    setDescription(item.description); setProof(null); setFormOpen(true);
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
      anchor.href = url; anchor.download = `pengeluaran-${weekStart}.csv`; anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Ekspor gagal."); }
  }

  const chart = summary.data?.categories ?? [];
  let angle = 0;
  const slices = chart.filter((item) => Number(item.amount) > 0).map((item) => {
    const color = CATEGORIES.find((entry) => entry.value === item.category)?.color ?? "#64748b";
    const start = angle; angle += item.percentage;
    return `${color} ${start}% ${angle}%`;
  });

  return (
    <div className="space-y-4 px-4 py-5">
      <div className="flex items-start justify-between gap-3"><div><h1 className="text-xl font-semibold">Laporan Keuangan</h1><p className="mt-1 text-sm text-muted-foreground">{readOnly ? "Ringkasan dan riwayat pengeluaran." : "Catat setiap pengeluaran pada proyek aktif."}</p></div>{!readOnly && <Button onClick={() => setFormOpen((value) => !value)} className="min-h-11"><Plus className="mr-1 size-4" />Catat</Button>}</div>
      <label className="block text-sm font-medium">Proyek aktif<select value={selectedProjectId} onChange={(event) => { setProjectId(event.target.value); setAreaId(""); setPage(1); }} className="mt-1 min-h-11 w-full rounded-lg border bg-background px-3">{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label>

      {isFormOpen && <Card><CardHeader><CardTitle>{editingExpense ? "Perbaiki Pengeluaran" : "Catat Pengeluaran"}</CardTitle></CardHeader><CardContent><form onSubmit={submit} className="space-y-3">
        <label className="block text-sm font-medium">Area<select required value={areaId} onChange={(event) => setAreaId(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border bg-background px-3"><option value="">Pilih area</option>{areas.filter((item) => item.area.project.id === selectedProjectId).map((item) => <option key={item.area.id} value={item.area.id}>{item.area.code} — {item.area.name}</option>)}</select></label>
        <label className="block text-sm font-medium">Kategori<select value={category} onChange={(event) => setCategory(event.target.value as ExpenseCategory)} className="mt-1 min-h-11 w-full rounded-lg border bg-background px-3">{CATEGORIES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label className="block text-sm font-medium">Tanggal pengeluaran<input required type="date" max={todayJakarta()} value={expenseDate} onChange={(event) => setExpenseDate(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border bg-background px-3" /></label>
        <label className="block text-sm font-medium">Nominal (Rp)<input required min="1" step="1" type="number" value={amount} onChange={(event) => setAmount(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border bg-background px-3" placeholder="Contoh: 50000" /></label>
        <label className="block text-sm font-medium">Keterangan<textarea required maxLength={2000} value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1 min-h-24 w-full rounded-lg border bg-background px-3 py-2" placeholder="Jelaskan keperluan pengeluaran" /></label>
        <label className="flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm"><ImagePlus className="size-5" />{proof?.name ?? (editingExpense ? "Pilih foto baru (opsional)" : "Pilih bukti foto (JPG/PNG)")}<input required={!editingExpense} type="file" accept="image/jpeg,image/png" className="sr-only" onChange={(event) => setProof(event.target.files?.[0] ?? null)} /></label>
        {progress !== null && <p className="text-sm text-muted-foreground">Mengunggah bukti… {progress}%</p>}
        <div className="flex gap-2"><Button type="button" variant="outline" className="flex-1" onClick={() => { setFormOpen(false); setEditingExpense(null); }}>Batal</Button><Button type="submit" className="flex-1" disabled={progress !== null || createExpense.isPending || reviseExpense.isPending}>{editingExpense ? "Simpan Revisi" : "Simpan Pengeluaran"}</Button></div>
      </form></CardContent></Card>}

      <Card><CardHeader><CardTitle>Ringkasan Mingguan</CardTitle><div className="flex items-center justify-between"><Button variant="outline" size="icon" aria-label="Minggu sebelumnya" onClick={() => setWeekStart((date) => moveWeek(date, -1))}><ChevronLeft /></Button><span className="text-xs">{weekStart} – {weekEnd(weekStart)}</span><Button variant="outline" size="icon" aria-label="Minggu berikutnya" onClick={() => setWeekStart((date) => moveWeek(date, 1))}><ChevronRight /></Button></div>{readOnly && <Button variant="outline" onClick={() => void exportWeek()} disabled={!selectedProjectId}><FileDown className="mr-2 size-4" />Ekspor Excel (CSV)</Button>}</CardHeader><CardContent>
        <p className="text-lg font-semibold">{rupiah(summary.data?.totalAmount ?? 0)}</p>
        {slices.length ? <div className="mt-4 flex items-center gap-4"><div aria-label="Diagram kategori pengeluaran" role="img" className="size-36 shrink-0 rounded-full" style={{ background: `conic-gradient(${slices.join(", ")})` }} /><ul className="space-y-2 text-xs">{chart.map((item) => <li key={item.category}><span className="font-medium">{CATEGORIES.find((entry) => entry.value === item.category)?.label}:</span> {rupiah(item.amount)} · {item.percentage}%</li>)}</ul></div> : <p className="mt-3 text-sm text-muted-foreground">Belum ada pengeluaran pada minggu ini.</p>}
      </CardContent></Card>

      <section className="space-y-2"><h2 className="font-semibold">Riwayat Pengeluaran</h2>{list.isLoading ? <div className="rounded-xl border p-5 text-sm text-muted-foreground">Memuat riwayat…</div> : list.isError ? <div className="rounded-xl border p-5 text-sm">Riwayat belum dapat dimuat. <Button size="sm" variant="outline" onClick={() => void list.refetch()}>Coba lagi</Button></div> : list.data?.data.length ? list.data.data.map((item) => <Card key={item.id}><CardContent className="flex items-start justify-between gap-3"><div><p className="font-semibold">{CATEGORIES.find((entry) => entry.value === item.category)?.label} · {rupiah(item.amount)}</p><p className="text-xs text-muted-foreground">{item.expenseDate} · {item.project.name} / {item.area.name}</p><p className="mt-1 text-sm">{item.description}</p><a href={item.proofContentPath} className="mt-1 inline-block text-sm underline" target="_blank" rel="noreferrer">Lihat bukti</a><div className="mt-2 flex flex-wrap gap-2">{!readOnly && item.revisionRequests?.length ? <Button size="sm" onClick={() => beginEdit(item)}>Perbaiki</Button> : null}{readOnly && surface === "field" ? <ExpenseRevisionRequestButton expenseId={item.id} surface={surface} /> : null}</div></div><Wallet className="mt-1 size-5 shrink-0 text-muted-foreground" /></CardContent></Card>) : <div className="rounded-xl border p-5 text-sm text-muted-foreground">Belum ada pengeluaran tercatat.</div>}{list.data && list.data.meta.totalPages > 1 && <div className="flex items-center justify-between py-2"><Button variant="outline" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Sebelumnya</Button><span className="text-xs">Halaman {page} dari {list.data.meta.totalPages}</span><Button variant="outline" disabled={!list.data.meta.hasNextPage} onClick={() => setPage((value) => value + 1)}>Berikutnya</Button></div>}</section>
    </div>
  );
}
