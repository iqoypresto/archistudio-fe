"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { getAuthGeneration, getAuthSignal } from "@/core/auth/auth-lifecycle";
import { Button } from "@/shared/components/ui/button";
import { DialogHeader, DialogTitle, DialogDescription } from "@/shared/components/ui/dialog";
import { ManagerDialog, ManagerDialogContent } from "../../shell/ManagerDialog";
import { closeManagerOverlayBeforeNavigation } from "../../shell/use-manager-overlay-back";
import { managerWeekRange } from "./manager-finance-display";
import { managerFinanceApi, type ManagerFinanceScope } from "./api/manager-finance.api";
import { EXPENSE_CATEGORIES } from "./ExpenseCategories";
export function ManagerFinanceExport({ scope, disabled, project, area, count }: { scope: ManagerFinanceScope; disabled: boolean; project?: string; area?: string; count: number }) {
  const [open, setOpen] = useState(false); const [exporting, setExporting] = useState(false);
  async function download() {
    if (disabled || exporting) return;
    setExporting(true); const generation = getAuthGeneration();
    try {
      const blob = await managerFinanceApi.export(scope, getAuthSignal());
      if (generation !== getAuthGeneration()) return;
      const url = URL.createObjectURL(blob); const link = document.createElement("a");
      link.href = url; link.download = `pengeluaran-sm-${scope.weekStart}.xlsx`; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000); await closeManagerOverlayBeforeNavigation(); setOpen(false);
    } catch (error) { if (generation === getAuthGeneration()) toast.error(error instanceof Error ? error.message : "Ekspor gagal. Coba kembali."); }
    finally { if (generation === getAuthGeneration()) setExporting(false); }
  }
  return <><Button variant="outline" size="icon" className="manager-finance-export-btn" aria-label="Ekspor Excel" title="Ekspor Excel" disabled={disabled || exporting} onClick={() => setOpen(true)}><Download aria-hidden /></Button>
    <ManagerDialog open={open} onOpenChange={value => { if (value) setOpen(true); else void closeManagerOverlayBeforeNavigation().then(() => setOpen(false)); }}><ManagerDialogContent><DialogHeader><DialogTitle>Ekspor Pengeluaran</DialogTitle><DialogDescription>Periksa cakupan sebelum mengunduh Excel.</DialogDescription></DialogHeader>
      <dl className="manager-finance-export-scope"><dt>Project</dt><dd>{project}</dd><dt>Periode</dt><dd>{managerWeekRange(scope.weekStart)}</dd><dt>Area</dt><dd>{area ?? "Seluruh area berizin"}</dd><dt>Kategori</dt><dd>{EXPENSE_CATEGORIES.find(c => c.value === scope.category)?.label ?? "Semua kategori"}</dd><dt>Transaksi</dt><dd>{count} transaksi di seluruh halaman</dd></dl>
      <p>File memuat data transaksi dan jumlah foto bukti. Foto dibuka melalui aplikasi.</p><Button disabled={disabled || exporting} onClick={() => void download()}>{exporting ? "Menyiapkan…" : "Unduh Excel (.xlsx)"}</Button>
    </ManagerDialogContent></ManagerDialog></>;
}
