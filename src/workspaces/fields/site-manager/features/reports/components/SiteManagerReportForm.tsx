"use client";
import { ManagerPageLoading } from "../../../shell/ManagerPageLoading";
import { managerLoadingRoute } from "../../../shell/manager-loading-route";
import { ManagerReportTransferOverlay } from "./ManagerReportTransferOverlay";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuthStore } from "@/core/auth/auth.store";
import { Button } from "@/shared/components/ui/button";
import { closeManagerOverlayBeforeNavigation } from "@/workspaces/fields/site-manager/shell/use-manager-overlay-back";
import { useSiteManagerBootstrapQuery } from "../../home/hooks/use-site-manager-bootstrap";
import { useManagerDraft } from "../hooks/use-manager-draft";
import { useManagerSubmission } from "../hooks/use-manager-submission";
import { useManagerFormContext } from "../hooks/use-manager-form-context";
import { useManagerFormExit } from "../hooks/use-manager-form-exit";
import { managerDraftKey } from "../lib/manager-report-draft";
import { managerReportSchema, validateManagerPhotos, type ManagerReportValues } from "../schemas/manager-report.schema";
import { ManagerReportTextStep } from "./ManagerReportTextStep";
import { ManagerReportPhotoStep } from "./ManagerReportPhotoStep";
import { ManagerReportContext } from "./ManagerReportContext";
import { ManagerReportConfirmation } from "./ManagerReportConfirmation";
import { ManagerReportContextStatus } from "./ManagerReportContextStatus";
type Props = { type: "WEEKLY" | "URGENT"; areaId?: string; weekStart?: string };
export function SiteManagerReportForm(props: Props) {
  const userId = useAuthStore(s => s.user?.id ?? "");
  const { bfcacheId } = useRouter();
  if (!userId) return <ManagerPageLoading route={managerLoadingRoute("/fields/site-manager/reports/new")} />;
  // A new navigation gets a new submission state; drafts remain scoped to their area/week.
  return <ManagerReportFormInstance key={`${managerDraftKey(userId, props.type, props.areaId, props.weekStart)}:${bfcacheId}`} {...props} />;
}
function ManagerReportFormInstance({ type, areaId, weekStart }: Props) {
  const user = useAuthStore(s => s.user); const bootstrap = useSiteManagerBootstrapQuery();
  const form = useForm<ManagerReportValues>({ resolver: zodResolver(managerReportSchema), defaultValues: {
    areaId: areaId ?? "", eventDate: bootstrap.data?.businessDate ?? "", bodyBlocks: [{ type: "paragraph", text: "" }],
  } });
  const draftKey = managerDraftKey(user?.id ?? "", type, areaId, weekStart);
  const draft = useManagerDraft(draftKey, form); const values = useWatch({ control: form.control }) as ManagerReportValues;
  const context = { type, areaId: values.areaId, ...(type === "WEEKLY" ? { weekStart } : { eventDate: values.eventDate }) };
  const ctx = useManagerFormContext(context);
  const serverDate = ctx.data?.businessDate ?? bootstrap.data?.businessDate;
  useEffect(() => {
    if (draft.ready && serverDate && !form.getValues("eventDate")) {
      form.setValue("eventDate", serverDate, { shouldDirty: false });
    }
  }, [draft.ready, serverDate, form]);
  const submission = useManagerSubmission({ reportId: draft.reportId, context, values, photos: draft.photos,
    setPhotos: draft.setPhotos, draftKey, onComplete: draft.clearDraft, onUncertain: draft.setUncertain, onSession: () => draft.setSessionStarted(true) });
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [sending, setSending] = useState(false); const [checking, setChecking] = useState(false);
  const navigating = useRef(false); const cancelling = useRef(false);
  const [confirm, setConfirm] = useState<"send" | "exit" | null>(null);
  const [pending, setPending] = useState(false); const acting = useRef(false); const closing = useRef(false);
  const busy = ["uploading", "saving"].includes(submission.state);
  const unknown = submission.state === "unknown" || draft.uncertain;
  const exitGuard = useManagerFormExit(true, () => { if (submission.submitted) void navigateSuccess(); else if (submission.state !== "saving" && !unknown) setConfirm("exit"); });
  const visiblePhotoError = photoError ? validateManagerPhotos(draft.photos) : null;
  const transferVisible = sending || Boolean(submission.submitted) || submission.state === "unknown";
  const areaLabel = ctx.data ? `${ctx.data.area.project.code} · ${ctx.data.area.code} — ${ctx.data.area.name}` : "Memeriksa konteks area…";
  const period = ctx.data?.periodLabel ?? (type === "WEEKLY" ? (weekStart ? "Memeriksa periode…" : "Periode belum dipilih") : (values.eventDate ? `Tanggal kejadian ${values.eventDate}` : "Pilih tanggal kejadian"));
  async function navigateSuccess() {
    if (navigating.current || !submission.submitted) return;
    navigating.current = true;
    await closeManagerOverlayBeforeNavigation();
    await exitGuard.release();
    submission.navigateAfterSuccess();
  }
  async function checkSubmission() {
    if (checking) return;
    setChecking(true);
    try { await submission.reconcile(); } finally { setChecking(false); }
  }
  async function send() {
    try { await submission.submit(); } finally { if (!cancelling.current) setSending(false); }
  }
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
    setPhotoError(error);
    if (error) return false;
    return true;
  }
  async function confirmAction() {
    if (acting.current) return;
    acting.current = true; setPending(true);
    try {
      if (confirm === "send") {
        if (!(await validate())) { await dismiss(); return; }
        setSending(true); await dismiss(); void send();
      } else if (submission.state === "saving") {
        await dismiss();
      } else if (unknown) {
        await dismiss(); draft.setUncertain(false); await submission.reconcile();
      } else {
        cancelling.current = true;
        try { await submission.cancel(draft.sessionStarted, exitGuard.release); await dismiss(); }
        finally { cancelling.current = false; setSending(false); }
      }
    } finally { acting.current = false; setPending(false); }
  }
  if (!draft.ready) return <ManagerPageLoading route={managerLoadingRoute("/fields/site-manager/reports/new")} />;
  const confirmation = <ManagerReportConfirmation mode={confirm} onDismiss={() => void dismiss()} onConfirm={() => void confirmAction()} areaLabel={areaLabel} period={period} values={values} photos={draft.photos} uncertain={unknown} saving={submission.state === "saving"} pending={pending} />;
  return <><form inert={transferVisible} className="manager-single-report-form" onSubmit={e => { e.preventDefault(); if (!busy && !unknown && !pending) void validate().then(valid => { if (valid) setConfirm("send"); }); }}>
    <header className="manager-report-form-header manager-sheet-header"><div><h1>{type === "WEEKLY" ? "Buat Laporan Rutin" : "Buat Laporan Mendesak"}</h1><p>{period}</p></div></header>
    <div className="manager-form-content manager-content-sheet">
    {draft.notice && <p role="status" className="text-sm">{draft.notice}</p>}
    <ManagerReportContextStatus query={ctx} />
    {bootstrap.isError && type === "URGENT" && <p role="alert">Daftar area gagal dimuat. <Button type="button" variant="outline" onClick={() => void bootstrap.refetch()}>Coba lagi</Button></p>}
    <fieldset disabled={busy || unknown || pending} className="min-w-0 space-y-5">
      <ManagerReportContext form={form} urgent={type === "URGENT"} maxDate={serverDate ?? ""} locked={type === "WEEKLY" || draft.sessionStarted} periodLabel={ctx.data?.periodLabel} hasWeekStart={Boolean(weekStart)}
        areas={(bootstrap.data?.areas ?? []).map(a => ({ id: a.area.id, name: a.area.name, project: { id: a.area.project.id, name: a.area.project.name } }))} projectName={ctx.data?.area.project.name} areaName={ctx.data?.area.name} />
      <ManagerReportTextStep form={form} />
      <ManagerReportPhotoStep onRetry={photo => void submission.retryPhoto(photo)} uploading={submission.state === "uploading"} photos={draft.photos} onChange={draft.setPhotos} onError={submission.setError} onRemove={p => void submission.removePhoto(p)} />
    </fieldset>
    {(visiblePhotoError || submission.error) && <p role="alert" className="rounded-lg border border-destructive p-3 text-destructive">{visiblePhotoError || submission.error}</p>}
    {busy && <p role="status">{submission.state === "saving" ? "Menyimpan laporan…" : "Mengunggah foto… Anda dapat membatalkan unggahan."}</p>}
    {unknown && <Button type="button" onClick={() => { draft.setUncertain(false); void submission.reconcile(); }}>Periksa hasil pengiriman</Button>}
    {!busy && !unknown && (ctx.isFetching || !ctx.data || ctx.isError || !ctx.data.canCreate) && <p id="manager-confirm-unavailable" className="text-sm text-muted-foreground" role="status">{ctx.isFetching ? "Sedang memverifikasi area dan periode sebelum konfirmasi." : "Konfirmasi belum tersedia. Periksa status area dan periode di atas."}</p>}
    <div className="manager-report-form-actions"><Button type="button" variant="outline" disabled={pending} onClick={() => setConfirm("exit")}>Batal</Button>
      <Button type="submit" aria-describedby={!ctx.data?.canCreate || ctx.isError || ctx.isFetching ? "manager-confirm-unavailable" : undefined} disabled={busy || unknown || pending || !ctx.data?.canCreate || ctx.isError || ctx.isFetching}>Konfirmasi</Button>
    </div>
    </div>
  </form>
    {transferVisible ? <ManagerReportTransferOverlay state={submission.state} submittedAt={submission.submitted?.at} submittedAtLabel={submission.submitted?.label} photos={draft.photos} areaLabel={areaLabel}
      error={submission.error} onCancel={() => setConfirm("exit")} onCheck={() => void checkSubmission()} onClose={() => void navigateSuccess()} confirmation={confirmation} checking={checking} /> : confirmation}
  </>;
}
