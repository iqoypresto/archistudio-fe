"use client";
import { ManagerDialog, ManagerDialogContent as DialogContent } from "@/workspaces/fields/site-manager/shell/ManagerDialog";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuthStore } from "@/core/auth/auth.store";
import { Button } from "@/shared/components/ui/button";
import { DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/shared/components/ui/dialog";
import { useSiteManagerBootstrapQuery } from "../../home/hooks/use-site-manager-bootstrap";
import { useManagerDraft } from "../hooks/use-manager-draft";
import { useManagerSubmission } from "../hooks/use-manager-submission";
import { useManagerFormContext } from "../hooks/use-manager-form-context";
import { managerDraftKey } from "../lib/manager-report-draft";
import { managerReportSchema, validateManagerPhotos, type ManagerReportValues } from "../schemas/manager-report.schema";
import { ManagerReportTextStep } from "./ManagerReportTextStep";
import { ManagerReportPhotoStep } from "./ManagerReportPhotoStep";
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
export function SiteManagerReportForm({ type, areaId, weekStart }: { type: "WEEKLY" | "URGENT"; areaId?: string; weekStart?: string }) {
  const user = useAuthStore(s => s.user); const bootstrap = useSiteManagerBootstrapQuery();
  const form = useForm<ManagerReportValues>({ resolver: zodResolver(managerReportSchema), defaultValues: {
    areaId: areaId ?? "", eventDate: today(), bodyBlocks: [{ type: "paragraph", text: "" }],
  } });
  const draftKey = managerDraftKey(user?.id ?? "", type, areaId, weekStart);
  const draft = useManagerDraft(draftKey, form); const values = useWatch({ control: form.control }) as ManagerReportValues;
  const { step, setStep } = draft;
  const context = { type, areaId: values.areaId, ...(type === "WEEKLY" ? { weekStart } : { eventDate: values.eventDate }) };
  const ctx = useManagerFormContext(context);
  const submission = useManagerSubmission({ reportId: draft.reportId, context, values, photos: draft.photos,
    setPhotos: draft.setPhotos, draftKey, onComplete: draft.clearDraft, onUncertain: draft.setUncertain, onSession: () => draft.setSessionStarted(true) });
  const [confirm, setConfirm] = useState<"send" | "exit" | null>(null);
  const busy = ["uploading", "saving"].includes(submission.state);
  const unknown = submission.state === "unknown" || draft.uncertain;
  const dirty = form.formState.isDirty || draft.photos.length > 0 || draft.sessionStarted;
  useEffect(() => {
    if (!dirty || submission.state === "submitted") return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    const url = window.location.href; const state = window.history.state;
    const back = (event: PopStateEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      event.stopImmediatePropagation(); window.history.pushState(state, "", url);
      if (!busy && !unknown && step > 0) setStep(step - 1); else setConfirm("exit");
    };
    window.addEventListener("beforeunload", warn); window.addEventListener("popstate", back, true);
    return () => { window.removeEventListener("beforeunload", warn); window.removeEventListener("popstate", back, true); };
  }, [dirty, busy, unknown, step, setStep, submission.state]);
  async function next() {
    submission.setError(null);
    if (draft.step === 0) {
      if (!(await form.trigger())) { submission.setError("Periksa area, tanggal, dan isi laporan."); return; }
      if (!ctx.data?.canCreate || ctx.isError || ctx.isFetching) { submission.setError(ctx.data?.blockedReason ?? "Konteks area belum dapat dipastikan. Coba lagi."); return; }
    }
    if (draft.step === 1) { const error = validateManagerPhotos(draft.photos); if (error) { submission.setError(error); return; } }
    draft.setStep(Math.min(2, draft.step + 1));
  }
  if (!draft.ready) return <p role="status">Memulihkan isian laporan…</p>;
  return <form className="space-y-4" onSubmit={e => { e.preventDefault(); if (draft.step < 2) void next(); else setConfirm("send"); }}>
    <ol aria-label="Tahap pengisian" className="grid grid-cols-3 gap-2 text-sm">{["Keterangan", "Foto", "Konfirmasi"].map((label, i) => <li key={label} aria-current={draft.step === i ? "step" : undefined} className={`rounded-lg border p-2 ${draft.step === i ? "bg-primary text-primary-foreground" : "bg-surface"}`}>{i + 1}. {label}</li>)}</ol>
    <p className="text-sm">{type === "WEEKLY" ? `Minggu mulai ${weekStart ?? "belum dipilih"}; batas Sabtu 18.00 WIB.` : "Laporan mendesak tidak menggantikan laporan rutin."}</p>
    {draft.notice && <p role="status" className="text-sm">{draft.notice}</p>}
    {ctx.data?.reportId && <p role="status">{ctx.data.blockedReason} <Link className="underline" href={`/fields/site-manager/reports/${ctx.data.reportId}`}>Lihat laporan</Link></p>}
    {ctx.isError && <div role="alert">Konteks laporan tidak dapat dibuka atau tidak berizin. <Button type="button" variant="outline" onClick={() => void ctx.refetch()}>Coba lagi</Button></div>}
    {bootstrap.isError && type === "URGENT" && <p role="alert">Daftar area gagal dimuat. <Button type="button" variant="outline" onClick={() => void bootstrap.refetch()}>Coba lagi</Button></p>}
    <fieldset disabled={busy || unknown} className="min-w-0 space-y-4">
      {draft.step === 0 && <ManagerReportTextStep form={form} urgent={type === "URGENT"} maxDate={ctx.data?.businessDate ?? today()} locked={type === "WEEKLY" || draft.sessionStarted}
        areas={(bootstrap.data?.areas ?? []).map(a => ({ id: a.area.id, name: `${a.area.project.code} · ${a.area.code} — ${a.area.name}` }))} areaLabel={ctx.data ? `${ctx.data.area.project.name} · ${ctx.data.area.name}` : undefined} />}
      {draft.step === 1 && <ManagerReportPhotoStep photos={draft.photos} onChange={draft.setPhotos} onError={submission.setError} onRemove={p => void submission.removePhoto(p)} />}
      {draft.step === 2 && <section className="space-y-3 rounded-xl border bg-surface p-4"><h2 className="font-semibold">Periksa sebelum kirim</h2>
        <p>{ctx.data?.area.project.name} · {ctx.data?.area.name}</p><p>{type === "URGENT" ? `Tanggal kejadian ${values.eventDate}` : `Minggu ${weekStart}`}</p>
        {values.bodyBlocks.map((b, i) => <p key={i} className="whitespace-pre-wrap break-words">{b.type === "bullet" ? "• " : ""}{b.text}</p>)}
        <ul>{draft.photos.map(p => <li key={p.id} className="break-words">{p.name} · {p.caption} {p.progress > 0 ? `(${p.progress}%)` : ""}{p.error ? ` — ${p.error}` : ""}</li>)}</ul>
        <p className="text-sm">{draft.photos.length} foto. Laporan yang terkirim tidak dapat diedit.</p>
      </section>}
    </fieldset>
    {submission.error && <p role="alert" className="rounded-lg border border-destructive p-3 text-destructive">{submission.error}</p>}
    {busy && <p role="status">{submission.state === "saving" ? "Menyimpan laporan…" : "Mengunggah foto… Anda dapat membatalkan unggahan."}</p>}
    {unknown && <Button type="button" onClick={() => { draft.setUncertain(false); void submission.reconcile(); }}>Periksa hasil pengiriman</Button>}
    <div className="sticky bottom-0 flex flex-wrap gap-2 border-t bg-canvas py-3"><Button type="button" variant="outline" onClick={() => setConfirm("exit")}>Batal</Button>
      {draft.step > 0 && <Button type="button" variant="outline" disabled={busy || unknown} onClick={() => draft.setStep(draft.step - 1)}>Kembali</Button>}
      <Button type="submit" className="min-h-11 flex-1" disabled={busy || unknown || !ctx.data?.canCreate || ctx.isError || ctx.isFetching}>{draft.step < 2 ? "Lanjut" : "Kirim laporan"}</Button>
    </div>
    <ManagerDialog open={confirm !== null} onOpenChange={open => { if (!open) setConfirm(null); }}><DialogContent><DialogHeader>
      <DialogTitle>{confirm === "send" ? "Kirim laporan ini?" : "Keluar dari pengisian?"}</DialogTitle>
      <DialogDescription>{confirm === "send" ? "Pastikan isi, tanggal, dan foto sudah benar." : unknown || submission.state === "saving" ? "Hasil penyimpanan harus diperiksa terlebih dahulu." : "Isian sementara akan dihapus dan sesi unggahan dibatalkan."}</DialogDescription>
    </DialogHeader><DialogFooter><Button type="button" variant="outline" onClick={() => setConfirm(null)}>Tetap di sini</Button><Button type="button" onClick={() => {
      const action = confirm;
      if (action === "send") { setConfirm(null); const error = validateManagerPhotos(draft.photos); if (error) { submission.setError(error); return; } void submission.submit(); }
      else if (unknown || submission.state === "saving") { setConfirm(null); draft.setUncertain(false); void submission.reconcile(); }
      else void submission.cancel(draft.sessionStarted);
    }}>{confirm === "send" ? "Ya, kirim" : unknown || submission.state === "saving" ? "Periksa status" : "Batalkan dan keluar"}</Button></DialogFooter></DialogContent></ManagerDialog>
  </form>;
}
