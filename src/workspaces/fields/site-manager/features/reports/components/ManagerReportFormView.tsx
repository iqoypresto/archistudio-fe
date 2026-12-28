"use client";
import Link from "next/link";
import { ManagerPageLoading } from "../../../shell/ManagerPageLoading";
import { ManagerBackButton } from "../../../shell/ManagerBackButton";
import { managerLoadingRoute } from "../../../shell/manager-loading-route";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/cn";
import type { useManagerReportForm } from "../hooks/use-manager-report-form";
import { ManagerReportTransferOverlay } from "./ManagerReportTransferOverlay";
import { ManagerReportTextStep } from "./ManagerReportTextStep";
import { ManagerReportPhotoStep } from "./ManagerReportPhotoStep";
import { ManagerReportContext } from "./ManagerReportContext";
import { ManagerReportConfirmation } from "./ManagerReportConfirmation";
import { ManagerReportContextStatus } from "./ManagerReportContextStatus";
export function ManagerReportFormView({ model }: { model: ReturnType<typeof useManagerReportForm> }) {
  const { type, weekStart, bootstrap, isWeeklyMissingTarget, form, draft, values, ctx, serverDate,
    submission, checking, confirm, pending, checkingSession, busy, unknown, visiblePhotoError,
    transferVisible, areaLabel, period, disabledHint, navigateSuccess, checkSubmission,
    dismiss, validate, confirmAction, setConfirm } = model;
  if (isWeeklyMissingTarget) {
    return (
      <div className="manager-single-report-form">
        <header className="manager-report-form-header manager-sheet-header">
          <ManagerBackButton href="/fields/site-manager/reports" label="Kembali ke Laporan Area" />
          <div className="manager-report-form-header-title"><h1>Laporan Rutin</h1></div>
          <span aria-hidden className="manager-header-spacer" />
        </header>
        <div className="manager-form-content manager-content-sheet">
          <Card className="manager-report-empty-card">
            <CardContent>
              <h2>Periode laporan belum dipilih</h2>
              <p>Pilih kewajiban laporan mingguan yang ingin Anda isi dari halaman Laporan Area.</p>
              <Link href="/fields/site-manager/reports" className={cn(buttonVariants(), "manager-report-empty-cta")}>
                Kembali ke Laporan Area
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!draft.ready) return <ManagerPageLoading route={managerLoadingRoute("/fields/site-manager/reports/new")} />;

  const confirmation = (
    <ManagerReportConfirmation
      mode={confirm}
      onDismiss={() => void dismiss()}
      onConfirm={() => void confirmAction()}
      areaLabel={areaLabel}
      period={period}
      values={values}
      photos={draft.photos}
      uncertain={unknown}
      saving={submission.state === "saving"}
      pending={pending}
    />
  );

  return (
    <>
      <form
        inert={transferVisible}
        className="manager-single-report-form"
        onSubmit={e => {
          e.preventDefault();
          if (!busy && !unknown && !pending) void validate().then(valid => { if (valid) setConfirm("send"); });
        }}
      >
        <header className="manager-report-form-header manager-sheet-header">
          <ManagerBackButton
            label="Kembali"
            onClick={() => {
              if (submission.submitted) void navigateSuccess();
              else if (submission.state !== "saving" && !unknown) setConfirm("exit");
            }}
          />
          <div className="manager-report-form-header-title">
            <h1>{type === "WEEKLY" ? "Laporan Rutin" : "Laporan Mendesak"}</h1>
            <p>{period}</p>
          </div>
          <span aria-hidden className="manager-header-spacer" />
        </header>
        <div className="manager-form-content manager-content-sheet">
          {checkingSession && <p role="status" className="rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground">Memeriksa status unggahan sebelumnya…</p>}
          {draft.notice && <p role="status" className="text-sm">{draft.notice}</p>}
          <ManagerReportContextStatus query={ctx} />
          {bootstrap.isError && type === "URGENT" && (
            <p role="alert">Daftar area gagal dimuat. <Button type="button" variant="outline" onClick={() => void bootstrap.refetch()}>Coba lagi</Button></p>
          )}
          <fieldset disabled={busy || unknown || pending} className="min-w-0 space-y-4">
            <ManagerReportContext
              form={form}
              urgent={type === "URGENT"}
              maxDate={serverDate ?? ""}
              locked={type === "WEEKLY" || draft.sessionStarted}
              periodLabel={ctx.data?.periodLabel}
              hasWeekStart={Boolean(weekStart)}
              areas={(bootstrap.data?.areas ?? []).map(a => ({ id: a.area.id, name: a.area.name, project: { id: a.area.project.id, name: a.area.project.name } }))}
              projectName={ctx.data?.area.project.name}
              areaName={ctx.data?.area.name}
            />
            <ManagerReportTextStep form={form} urgent={type === "URGENT"} />
            <ManagerReportPhotoStep
              urgent={type === "URGENT"}
              onRetry={photo => void submission.retryPhoto(photo)}
              uploading={submission.state === "uploading"}
              photos={draft.photos}
              onChange={draft.setPhotos}
              onError={submission.setError}
              onRemove={p => void submission.removePhoto(p)}
            />
          </fieldset>
          {(visiblePhotoError || submission.error) && (
            <p role="alert" className="rounded-lg border border-destructive p-3 text-sm text-destructive">{visiblePhotoError || submission.error}</p>
          )}
          {busy && !checkingSession && <p role="status" className="text-sm">{submission.state === "saving" ? "Menyimpan laporan…" : "Mengunggah foto… Anda dapat membatalkan unggahan."}</p>}
          {unknown && <Button type="button" onClick={() => { draft.setUncertain(false); void submission.reconcile(); }}>Periksa hasil pengiriman</Button>}
          {!busy && !unknown && (ctx.isFetching || !ctx.data || ctx.isError || !ctx.data.canCreate) && (
            <p id="manager-confirm-unavailable" className="text-sm text-muted-foreground" role="status">{disabledHint}</p>
          )}
          <div className="manager-report-form-actions">
            <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirm("exit")}>Batal</Button>
            <Button
              type="submit"
              aria-describedby={!ctx.data?.canCreate || ctx.isError || ctx.isFetching ? "manager-confirm-unavailable" : undefined}
              disabled={busy || unknown || pending || !ctx.data?.canCreate || ctx.isError || ctx.isFetching}
            >
              Konfirmasi
            </Button>
          </div>
        </div>
      </form>
      {transferVisible ? (
        <ManagerReportTransferOverlay
          state={submission.state}
          submittedAt={submission.submitted?.at}
          submittedAtLabel={submission.submitted?.label}
          photos={draft.photos}
          areaLabel={areaLabel}
          error={submission.error}
          onCancel={() => setConfirm("exit")}
          onCheck={() => void checkSubmission()}
          onClose={() => void navigateSuccess()}
          confirmation={confirmation}
          checking={checking}
        />
      ) : confirmation}
    </>
  );
}
