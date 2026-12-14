"use client";
import { ManagerPageLoading } from "../../../shell/ManagerPageLoading";
import { managerLoadingRoute } from "../../../shell/manager-loading-route";
import { ReportSuccessOverlay } from "@/shared/components/reports/ReportSuccessOverlay";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuthStore } from "@/core/auth/auth.store";
import { Button } from "@/shared/components/ui/button";
import { formatIdDate } from "@/shared/lib/formatters";
import { closeManagerOverlayBeforeNavigation } from "@/workspaces/fields/site-manager/shell/use-manager-overlay-back";
import { useSiteManagerBootstrapQuery } from "../../home/hooks/use-site-manager-bootstrap";
import { useManagerDraft } from "../hooks/use-manager-draft";
import { useManagerSubmission } from "../hooks/use-manager-submission";
import { useManagerFormContext } from "../hooks/use-manager-form-context";
import { useManagerFormExit } from "../hooks/use-manager-form-exit";
import { managerDraftKey } from "../lib/manager-report-draft";
import { managerWeekRange } from "../lib/manager-obligation-display";
import { managerReportSchema, validateManagerPhotos, type ManagerReportValues } from "../schemas/manager-report.schema";
import { ManagerReportTextStep } from "./ManagerReportTextStep";
import { ManagerReportPhotoStep } from "./ManagerReportPhotoStep";
import { ManagerReportContext } from "./ManagerReportContext";
import { ManagerReportConfirmation } from "./ManagerReportConfirmation";
import { ManagerReportContextStatus } from "./ManagerReportContextStatus";
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
type Props = { type: "WEEKLY" | "URGENT"; areaId?: string; weekStart?: string };
export function SiteManagerReportForm(props: Props) {
  const userId = useAuthStore(s => s.user?.id ?? "");
  const { bfcacheId } = useRouter();
  // A new navigation gets a new submission state; drafts remain scoped to their area/week.
  return <ManagerReportFormInstance key={`${managerDraftKey(userId, props.type, props.areaId, props.weekStart)}:${bfcacheId}`} {...props} />;
}
function ManagerReportFormInstance({ type, areaId, weekStart }: Props) {
  const user = useAuthStore(s => s.user); const bootstrap = useSiteManagerBootstrapQuery();
  const form = useForm<ManagerReportValues>({ resolver: zodResolver(managerReportSchema), defaultValues: {
    areaId: areaId ?? "", eventDate: today(), bodyBlocks: [{ type: "paragraph", text: "" }],
  } });
  const draftKey = managerDraftKey(user?.id ?? "", type, areaId, weekStart);
  const draft = useManagerDraft(draftKey, form); const values = useWatch({ control: form.control }) as ManagerReportValues;
  const context = { type, areaId: values.areaId, ...(type === "WEEKLY" ? { weekStart } : { eventDate: values.eventDate }) };
  const ctx = useManagerFormContext(context);
  const submission = useManagerSubmission({ reportId: draft.reportId, context, values, photos: draft.photos,
    setPhotos: draft.setPhotos, draftKey, onComplete: draft.clearDraft, onUncertain: draft.setUncertain, onSession: () => draft.setSessionStarted(true) });
  const [confirm, setConfirm] = useState<"send" | "exit" | null>(null);
  const [pending, setPending] = useState(false); const acting = useRef(false); const closing = useRef(false);
  const busy = ["uploading", "saving"].includes(submission.state);
  const unknown = submission.state === "unknown" || draft.uncertain;
  const exitGuard = useManagerFormExit(submission.state !== "submitted", () => setConfirm("exit"));
  const areaLabel = ctx.data ? `${ctx.data.area.project.code} · ${ctx.data.area.code} — ${ctx.data.area.name}` : "Memeriksa konteks area…";
  const period = type === "WEEKLY" ? weekStart && Number.isFinite(Date.parse(weekStart)) ? `Minggu ${managerWeekRange(weekStart)}` : "Periode belum dipilih" : values.eventDate ? `Tanggal kejadian ${formatIdDate(values.eventDate)}` : "Pilih tanggal kejadian";
  async function dismiss() {
    if (closing.current) return;
    closing.current = true;
    try { await closeManagerOverlayBeforeNavigation(); setConfirm(null); } finally { closing.current = false; }
  }
  async function validate() {
    submission.setError(null);
    if (!(await form.trigger())) { submission.setError("Periksa area, tanggal, dan isi laporan."); return false; }
    if (!ctx.data?.canCreate || ctx.isError || ctx.isFetching) { submission.setError(ctx.data?.blockedReason ?? "Konteks area belum dapat dipastikan. Coba lagi."); return false; }
    const error = validateManagerPhotos(draft.photos);
    if (error) { submission.setError(error); return false; }
    return true;
  }
  async function confirmAction() {
    if (acting.current) return;
    acting.current = true; setPending(true);
    try {
      if (confirm === "send") {
        if (!(await validate())) { await dismiss(); return; }
        await dismiss(); void submission.submit();
      } else if (unknown || submission.state === "saving") {
        await dismiss(); draft.setUncertain(false); await submission.reconcile();
      } else { await submission.cancel(draft.sessionStarted, exitGuard.release); await dismiss(); }
    } finally { acting.current = false; setPending(false); }
  }
  if (!draft.ready) return <ManagerPageLoading route={managerLoadingRoute("/fields/site-manager/reports/new")} />;
  return <form className="manager-single-report-form" onSubmit={e => { e.preventDefault(); if (!busy && !unknown && !pending) void validate().then(valid => { if (valid) setConfirm("send"); }); }}>
    <header className="manager-report-form-header manager-sheet-header"><div><h1>{type === "WEEKLY" ? "Buat Laporan Rutin" : "Buat Laporan Mendesak"}</h1><p>{period}</p></div></header>
    <div className="manager-form-content manager-content-sheet">
    {draft.notice && <p role="status" className="text-sm">{draft.notice}</p>}
    <ManagerReportContextStatus query={ctx} />
    {bootstrap.isError && type === "URGENT" && <p role="alert">Daftar area gagal dimuat. <Button type="button" variant="outline" onClick={() => void bootstrap.refetch()}>Coba lagi</Button></p>}
    <fieldset disabled={busy || unknown || pending} className="min-w-0 space-y-5">
      <ManagerReportContext form={form} urgent={type === "URGENT"} maxDate={ctx.data?.businessDate ?? today()} locked={type === "WEEKLY" || draft.sessionStarted} weekStart={weekStart}
        areas={(bootstrap.data?.areas ?? []).map(a => ({ id: a.area.id, name: a.area.name, project: { id: a.area.project.id, name: a.area.project.name } }))} projectName={ctx.data?.area.project.name} areaName={ctx.data?.area.name} />
      <ManagerReportTextStep form={form} />
      <ManagerReportPhotoStep onRetry={photo => void submission.retryPhoto(photo)} uploading={submission.state === "uploading"} photos={draft.photos} onChange={draft.setPhotos} onError={submission.setError} onRemove={p => void submission.removePhoto(p)} />
    </fieldset>
    {submission.error && <p role="alert" className="rounded-lg border border-destructive p-3 text-destructive">{submission.error}</p>}
    {busy && <p role="status">{submission.state === "saving" ? "Menyimpan laporan…" : "Mengunggah foto… Anda dapat membatalkan unggahan."}</p>}
    {unknown && <Button type="button" onClick={() => { draft.setUncertain(false); void submission.reconcile(); }}>Periksa hasil pengiriman</Button>}
    {!busy && !unknown && (ctx.isFetching || !ctx.data || ctx.isError || !ctx.data.canCreate) && <p id="manager-confirm-unavailable" className="text-sm text-muted-foreground" role="status">{ctx.isFetching ? "Sedang memverifikasi area dan periode sebelum konfirmasi." : "Konfirmasi belum tersedia. Periksa status area dan periode di atas."}</p>}
    <div className="manager-report-form-actions"><Button type="button" variant="outline" disabled={pending} onClick={() => setConfirm("exit")}>Batal</Button>
      <Button type="submit" aria-describedby={!ctx.data?.canCreate || ctx.isError || ctx.isFetching ? "manager-confirm-unavailable" : undefined} disabled={busy || unknown || pending || !ctx.data?.canCreate || ctx.isError || ctx.isFetching}>Konfirmasi</Button>
    </div>
    </div>
    <ReportSuccessOverlay isVisible={Boolean(submission.submitted)} submittedAt={submission.submitted?.at ?? null} timeZone="Asia/Jakarta" onClose={submission.navigateAfterSuccess} />
    <ManagerReportConfirmation mode={confirm} onDismiss={() => void dismiss()} onConfirm={() => void confirmAction()} areaLabel={areaLabel} period={period} values={values} photos={draft.photos} uncertain={unknown || submission.state === "saving"} pending={pending} />
  </form>;
}
