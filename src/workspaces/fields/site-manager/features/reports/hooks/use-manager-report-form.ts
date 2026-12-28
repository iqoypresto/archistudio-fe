"use client";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuthStore } from "@/core/auth/auth.store";
import { closeManagerOverlayBeforeNavigation } from "../../../shell/use-manager-overlay-back";
import { useSiteManagerBootstrapQuery } from "../../home/hooks/use-site-manager-bootstrap";
import { useManagerDraft } from "./use-manager-draft";
import { useManagerSubmission } from "./use-manager-submission";
import { useManagerFormContext } from "./use-manager-form-context";
import { useManagerFormExit } from "./use-manager-form-exit";
import { managerDraftKey } from "../lib/manager-report-draft";
import { formatUrgentHeaderDate } from "../lib/manager-report-text";
import { managerReportSchema, validateManagerPhotos, type ManagerReportValues } from "../schemas/manager-report.schema";
export type ManagerReportFormProps = { type: "WEEKLY" | "URGENT"; areaId?: string; weekStart?: string };
export function useManagerReportForm({ type, areaId, weekStart }: ManagerReportFormProps) {
  const user = useAuthStore(s => s.user);
  const bootstrap = useSiteManagerBootstrapQuery();
  const isWeeklyMissingTarget = type === "WEEKLY" && (!areaId || !weekStart);
  const form = useForm<ManagerReportValues>({
    resolver: zodResolver(managerReportSchema),
    defaultValues: {
      areaId: areaId ?? "",
      eventDate: bootstrap.data?.businessDate ?? "",
      bodyBlocks: [{ type: "paragraph", text: "" }],
    },
  });
  const draftKey = managerDraftKey(user?.id ?? "", type, areaId, weekStart);
  const draft = useManagerDraft(draftKey, form);
  const values = useWatch({ control: form.control }) as ManagerReportValues;
  const context = { type, areaId: values.areaId, ...(type === "WEEKLY" ? { weekStart } : { eventDate: values.eventDate }) };
  const ctx = useManagerFormContext(context);
  const serverDate = ctx.data?.businessDate ?? bootstrap.data?.businessDate;

  useEffect(() => {
    if (draft.ready && serverDate && !form.getValues("eventDate")) {
      form.setValue("eventDate", serverDate, { shouldDirty: false });
    }
  }, [draft.ready, serverDate, form]);

  const submission = useManagerSubmission({
    reportId: draft.reportId,
    context,
    values,
    photos: draft.photos,
    setPhotos: draft.setPhotos,
    draftKey,
    onComplete: draft.clearDraft,
    onUncertain: draft.setUncertain,
    onSession: () => draft.setSessionStarted(true),
  });
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);
  const navigating = useRef(false);
  const cancelling = useRef(false);
  const [confirm, setConfirm] = useState<"send" | "exit" | null>(null);
  const [pending, setPending] = useState(false);
  const acting = useRef(false);
  const closing = useRef(false);
  const checkingSession = Boolean(draft.checkingSession);
  const busy = ["uploading", "saving"].includes(submission.state) || checkingSession;
  const unknown = submission.state === "unknown" || draft.uncertain;
  const exitGuard = useManagerFormExit(!isWeeklyMissingTarget, () => {
    if (submission.submitted) void navigateSuccess();
    else if (submission.state !== "saving" && !unknown) setConfirm("exit");
  });
  const visiblePhotoError = photoError ? validateManagerPhotos(draft.photos) : null;
  const transferVisible = sending || Boolean(submission.submitted) || submission.state === "unknown";
  const areaLabel = ctx.data ? `${ctx.data.area.name} · ${ctx.data.area.project.name}` : "Memeriksa area…";
  const period = type === "URGENT"
    ? formatUrgentHeaderDate(values.eventDate)
    : ctx.data?.periodLabel ?? (weekStart ? "Memeriksa periode…" : "Periode belum dipilih");

  const disabledHint = type === "URGENT" && !values.areaId
    ? "Pilih proyek dan area di atas untuk melanjutkan."
    : ctx.isFetching
      ? "Sedang memeriksa data area…"
      : type === "URGENT"
        ? "Periksa pilihan proyek, area, dan tanggal kejadian."
        : "Kembali ke Laporan Area untuk memilih periode laporan.";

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
    if (!(await form.trigger())) {
      submission.setError(type === "URGENT" ? "Periksa proyek, area, tanggal, dan isi laporan." : "Periksa isi laporan sebelum mengirim.");
      return false;
    }
    if (!ctx.data?.canCreate || ctx.isError || ctx.isFetching) {
      submission.setError(ctx.data?.blockedReason ?? "Area belum dapat dipastikan. Coba lagi.");
      return false;
    }
    const error = validateManagerPhotos(draft.photos);
    setPhotoError(error);
    return !error;
  }
  async function confirmAction() {
    if (acting.current) return;
    acting.current = true;
    setPending(true);
    try {
      if (confirm === "send") {
        if (!(await validate())) { await dismiss(); return; }
        setSending(true);
        await dismiss();
        void send();
      } else if (submission.state === "saving") {
        await dismiss();
      } else if (unknown) {
        await dismiss();
        draft.setUncertain(false);
        await submission.reconcile();
      } else {
        cancelling.current = true;
        try { await submission.cancel(draft.sessionStarted, exitGuard.release); await dismiss(); }
        finally { cancelling.current = false; setSending(false); }
      }
    } finally { acting.current = false; setPending(false); }
  }

  return { type, weekStart, bootstrap, isWeeklyMissingTarget, form, draft, values, ctx, serverDate,
    submission, checking, confirm, pending, checkingSession, busy, unknown, visiblePhotoError,
    transferVisible, areaLabel, period, disabledHint, navigateSuccess, checkSubmission,
    dismiss, validate, confirmAction, setConfirm };
}
