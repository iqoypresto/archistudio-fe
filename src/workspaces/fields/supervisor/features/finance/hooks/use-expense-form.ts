"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { getAuthGeneration, getAuthSignal } from "@/core/auth/auth-lifecycle";
import { uploadApi } from "@/core/api/upload.api";
import { useCreateExpenseMutation } from "./expense.hooks";
import { useExpenseProof } from "./use-expense-proof";
import { useExpenseExitGuard } from "./use-expense-exit-guard";
import { assertPreparedExpenseProof } from "../lib/prepare-expense-proof";
import { isExpenseSaveUncertain } from "../lib/expense-save-outcome";
import { expenseFormSchema, type ExpenseFormValues } from "../schemas/expense.schema";
import { submitExpenseWithProof, type UploadedExpenseProof } from "../lib/expense-submission";
import { mondayOf, todayJakarta } from "../lib/expense.utils";
import { expenseProofFileName } from "../lib/expense-proof-file-name";
import type { ExpenseSubmissionPhase } from "../types/expense.types";
import type { ExpenseContext } from "../types/expense-context.types";

export function useExpenseForm(active: ExpenseContext["active"]) {
  const mutation = useCreateExpenseMutation();
  const [reviewValues, setReviewValues] = useState<ExpenseFormValues | null>(null);
  const [phase, setPhase] = useState<ExpenseSubmissionPhase>("idle");
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [saveUncertain, setSaveUncertain] = useState(false);
  const proofEditor = useExpenseProof();
  const proofs = proofEditor.items.flatMap(item => item.prepared ? [item.prepared.file] : []);
  const proof = proofEditor.status === "ready" ? proofs[0] : null;
  const [progress, setProgress] = useState<number | null>(null);
  const [uploaded, setUploaded] = useState<UploadedExpenseProof | null>(null);
  const [controller, setController] = useState<AbortController | null>(null);
  useEffect(() => () => controller?.abort(), [controller]);
  const destination = phase === "success" && reviewValues && active
    ? `/fields/supervisor/finance?week=${mondayOf(reviewValues.expenseDate)}&area=${active.area.id}` : null;
  const form = useForm<ExpenseFormValues>({ resolver: zodResolver(expenseFormSchema), defaultValues: {
    category: "MEAL", expenseDate: todayJakarta(), amount: "", description: "",
  } });
  const isPending = phase === "uploading" || phase === "saving" || phase === "success" || mutation.isPending;
  const exit = useExpenseExitGuard(form.formState.isDirty || proofEditor.items.length > 0, isPending);
  const { leave } = exit;
  useEffect(() => {
    if (!destination) return;
    const generation = getAuthGeneration();
    const signal = getAuthSignal();
    const timer = window.setTimeout(() => {
      if (!signal.aborted && generation === getAuthGeneration()) leave(destination);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [destination, leave]);
  function review(values: ExpenseFormValues) {
    if (!active || !proof) { toast.error("Penugasan aktif dan bukti foto diperlukan."); return; }
    try { proofs.forEach(assertPreparedExpenseProof); } catch (error) { toast.error((error as Error).message); return; }
    if (values.expenseDate < active.startsOn || values.expenseDate > todayJakarta() || (active.endsOn && values.expenseDate > active.endsOn)) {
      form.setError("expenseDate", { message: "Tanggal harus berada dalam penugasan aktif dan tidak melewati hari ini." }); return;
    }
    setReviewValues(values);
    setPhase("idle");
    setSubmissionError(null);
  }
  async function confirmSubmission() {
    if (!reviewValues || !active || !proof || phase === "uploading" || phase === "saving" || phase === "success") return;
    const validated = expenseFormSchema.safeParse(reviewValues);
    if (!validated.success) {
      const message = validated.error.issues[0]?.message ?? "Periksa kembali isian pengeluaran.";
      form.setError("expenseDate", { message });
      setReviewValues(null); setPhase("idle"); toast.error(message); return;
    }
    const values = reviewValues;
    const generation = getAuthGeneration();
    const requestController = new AbortController();
    setController(requestController);
    const signal = AbortSignal.any([requestController.signal, getAuthSignal()]);
    let saving = false;
    const previousFiles = uploaded?.sourceFiles ?? (uploaded ? [uploaded.file] : []);
    const reusable = uploaded?.date === values.expenseDate && uploaded.areaId === active.area.id && previousFiles.length === proofs.length && proofs.every((file, index) => file === previousFiles[index]);
    const fileProgress: number[] = proofs.map(file => reusable && (uploaded?.photos?.some(photo => photo.file === file) || uploaded?.file === file && uploaded.storedFileId) ? 100 : 0);
    const reportProgress = (index: number, value: number) => {
      fileProgress[index] = Math.max(fileProgress[index], Math.min(100, Math.max(0, value)));
      setProgress(Math.round(fileProgress.reduce((sum, percent) => sum + percent, 0) / proofs.length));
    };
    try {
      setProgress(Math.round(fileProgress.reduce((sum, percent) => sum + percent, 0) / proofs.length));
      setPhase("uploading");
      setSubmissionError(null);
      setSaveUncertain(false);
      await submitExpenseWithProof({ proof, proofs, areaId: active.area.id, values, uploaded, signal,
        onUploaded: setUploaded, onPhase: next => { saving = next === "saving"; setPhase(next); },
        upload: (expenseId, file, index) => uploadApi.uploadFile({ purpose: "expense-proof", projectId: active.project.id,
          areaId: active.area.id, expenseId, expenseDate: values.expenseDate }, file, file.type as "image/jpeg" | "image/png", value => reportProgress(index, value), expenseProofFileName(values.expenseDate, index + 1, file.type), undefined, signal),
        save: payload => mutation.mutateAsync({ ...payload, signal }),
      });
      if (signal.aborted || generation !== getAuthGeneration()) return;
      setPhase("success");
    } catch (error) {
      if (signal.aborted || generation !== getAuthGeneration()) return;
      setSubmissionError(error instanceof Error ? error.message : "Pengeluaran gagal disimpan.");
      setSaveUncertain(isExpenseSaveUncertain(saving, error));
      setPhase("failed");
    }
    finally { setProgress(null); }
  }
  function cancelReview() {
    if (phase === "uploading" || phase === "saving" || phase === "success") return;
    setReviewValues(null); setPhase("idle"); setSubmissionError(null);
  }
  return { form, proofEditor, progress, reviewValues, phase, submissionError, saveUncertain, cancelReview, confirmSubmission, exit,
    isPending,
    onSubmit: form.handleSubmit(review) };
}
