// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReportFormValues } from "@/workspaces/fields/supervisor/features/reports/schemas/report.schema";
import type { PhotoQueueItem } from "@/workspaces/fields/supervisor/features/reports/types/photo-queue.types";
import { ApiError } from "@/core/api/api-error";
import { SupervisorDailyReportEditor } from "../SupervisorDailyReportEditor";

const harness = vi.hoisted(() => ({
  user: { name: "Ayu", jobTitle: "Supervisor Lapangan" } as { name: string; jobTitle: string } | null,
  router: { prefetch: vi.fn(), push: vi.fn() },
  queryClient: {},
  leave: vi.fn(),
  draft: {
    step: 1 as 1 | 2 | 3,
    draftReady: true,
    draftSaved: false,
    draftNotice: null as string | null,
    storageWarning: null as string | null,
    uploadSession: null as { sessionId: string; expiresAt: string } | null,
    setStep: vi.fn(),
    setUploadSession: vi.fn(),
    clearDraft: vi.fn(),
  },
  photoQueue: {
    items: [] as PhotoQueueItem[],
    addFiles: vi.fn(),
    replacePhotoFile: vi.fn(),
    retryPhoto: vi.fn(),
    updateCaption: vi.fn(),
    removePhoto: vi.fn(),
    restoreItems: vi.fn(),
    requireReselection: vi.fn(),
    uploadItems: vi.fn(),
  },
  stepper: {
    isPending: false,
    next: vi.fn(),
    prev: vi.fn(),
    goTo: vi.fn(),
    setComplete: vi.fn(),
    onStepChange: null as ((id: string) => void) | null,
  },
  submitMutation: { isPending: false, mutateAsync: vi.fn() },
  reportApi: {
    createUploadSession: vi.fn(),
    cancelUploadSession: vi.fn(),
    listReports: vi.fn(),
  },
  refreshSupervisorReportQueries: vi.fn(),
  buildReportPhotoInputs: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => harness.router }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => harness.queryClient }));
vi.mock("@/core/auth/auth.store", () => ({ useAuthStore: (selector: (state: { user: typeof harness.user }) => unknown) => selector({ user: harness.user }) }));
vi.mock("@/workspaces/fields/supervisor/features/reports/hooks/use-report-exit-protection", () => ({ useReportExitProtection: () => ({ leave: harness.leave }) }));
vi.mock("@/workspaces/fields/supervisor/features/reports/hooks/use-photo-upload-queue", () => ({ usePhotoUploadQueue: () => harness.photoQueue }));
vi.mock("@/workspaces/fields/supervisor/features/reports/hooks/use-report-draft", () => ({ useSupervisorReportDraft: () => harness.draft }));
vi.mock("@/workspaces/fields/supervisor/features/reports/hooks/use-supervisor-reports", () => ({
  useSubmitNewReportMutation: () => harness.submitMutation,
  refreshSupervisorReportQueries: harness.refreshSupervisorReportQueries,
}));
vi.mock("@/workspaces/fields/supervisor/features/reports/api/supervisor-report.api", () => ({ reportApi: harness.reportApi }));
vi.mock("@/workspaces/fields/supervisor/features/reports/lib/report-photo-queue", () => ({
  buildReportPhotoInputs: harness.buildReportPhotoInputs,
}));
vi.mock("@/workspaces/fields/supervisor/features/reports/lib/report-form-flow", () => ({
  STEP_IDS: ["details", "photos", "confirmation"],
  isReadyLocally: (items: PhotoQueueItem[]) => items.length > 0 && items.length <= 15 && items.every((item) => item.status === "local" || item.status === "uploaded"),
  flow: { useStepper: ({ onStepChange }: { onStepChange: (id: string) => void }) => { harness.stepper.onStepChange = onStepChange; return harness.stepper; } },
}));

vi.mock("@/workspaces/fields/supervisor/features/reports/components/editor/NewReportInformation", () => ({
  ReportContextCard: ({ projectName, areaName }: { projectName: string; areaName: string }) => <p>{projectName} / {areaName}</p>,
  formatReportDate: () => "12 Desember 2026",
}));
vi.mock("@/workspaces/fields/supervisor/features/reports/components/editor/ReportStepIndicator", () => ({
  ReportStepIndicator: ({ step }: { step: number }) => <p data-testid="report-step">Step {step}</p>,
}));
vi.mock("@/workspaces/fields/supervisor/features/reports/components/editor/ReportTypeSwitch", () => ({
  ReportTypeSwitch: ({ value, disabled, onChange }: { value: string; disabled: boolean; onChange: (value: "WORK" | "NO_WORK") => void }) => (
    <div>
      <span data-testid="report-type">{value}</span>
      <button type="button" disabled={disabled} onClick={() => onChange("NO_WORK")}>Tanpa pekerjaan</button>
      <button type="button" disabled={disabled} onClick={() => onChange("WORK")}>Ada pekerjaan</button>
    </div>
  ),
}));
vi.mock("@/workspaces/fields/supervisor/features/reports/components/editor/WorkReportFields", () => ({
  WorkReportFields: ({ form, disabled }: { form: { register: (name: keyof ReportFormValues) => object; formState: { errors: Record<string, { message?: string }> } }; disabled?: boolean }) => (
    <div data-testid="work-fields">
      <label>Uraian pekerjaan<input aria-label="Uraian pekerjaan" disabled={disabled} {...form.register("progressText")} /></label>
      <label>Hambatan<input aria-label="Hambatan" disabled={disabled} {...form.register("obstaclesText")} /></label>
      <label>Rencana besok<input aria-label="Rencana besok" disabled={disabled} {...form.register("tomorrowPlanText")} /></label>
      <label>Jumlah pekerja<input aria-label="Jumlah pekerja" type="number" disabled={disabled} {...form.register("workerCount")} /></label>
      {Object.values(form.formState.errors).map((error, index) => <p role="alert" key={index}>{error?.message}</p>)}
    </div>
  ),
}));
vi.mock("@/workspaces/fields/supervisor/features/reports/components/editor/NoWorkReportFields", () => ({
  NoWorkReportFields: ({ form, disabled }: { form: { register: (name: keyof ReportFormValues) => object; formState: { errors: Record<string, { message?: string }> } }; disabled?: boolean }) => (
    <div data-testid="no-work-fields">
      <label>Alasan tanpa pekerjaan<input aria-label="Alasan tanpa pekerjaan" disabled={disabled} {...form.register("noWorkReason")} /></label>
      {form.formState.errors.noWorkReason && <p role="alert">{form.formState.errors.noWorkReason.message}</p>}
    </div>
  ),
}));
vi.mock("@/workspaces/fields/supervisor/features/reports/components/editor/PhotoUploadQueue", () => ({
  PhotoUploadQueue: ({ items, disabled, onAddFiles, onReplaceFile, onRetry, onCaptionChange, onRemove }: {
    items: PhotoQueueItem[];
    disabled: boolean;
    onAddFiles: (files: File[]) => Promise<PhotoQueueItem[]>;
    onReplaceFile: (id: string, file: File) => Promise<void>;
    onRetry: (id: string) => void;
    onCaptionChange: (id: string, caption: string) => void;
    onRemove: (id: string) => Promise<void>;
  }) => {
    const id = items[0]?.id ?? "photo-1";
    const file = new File(["new image"], "replacement.jpg", { type: "image/jpeg" });
    return (
      <div data-testid="photo-queue" data-count={items.length}>
        <button type="button" disabled={disabled} onClick={() => void onAddFiles([file])}>Add photo</button>
        <button type="button" disabled={disabled} onClick={() => void onReplaceFile(id, file)}>Replace photo</button>
        <button type="button" disabled={disabled} onClick={() => onRetry(id)}>Retry photo</button>
        <button type="button" disabled={disabled} onClick={() => onCaptionChange(id, "Updated caption")}>Update caption</button>
        <button type="button" disabled={disabled} onClick={() => void onRemove(id)}>Remove photo</button>
      </div>
    );
  },
}));
vi.mock("@/workspaces/fields/supervisor/features/reports/components/editor/ReportReview", () => ({
  ReportReview: ({ signerName, signerTitle, onEdit }: { signerName: string; signerTitle: string; onEdit: (step: number) => void }) => (
    <div><p data-testid="report-review">Review by {signerName} / {signerTitle}</p><button type="button" onClick={() => onEdit(2)}>Edit photos</button></div>
  ),
}));
vi.mock("@/workspaces/fields/supervisor/features/reports/components/editor/ReportFooter", () => ({
  ReportFooter: ({ step, disabled, onBack, onNext }: { step: number; disabled: boolean; onBack: () => void; onNext: () => void }) => (
    <footer>
      <button type="button" disabled={disabled || step === 1} onClick={onBack}>Kembali</button>
      <button type="button" disabled={disabled} onClick={onNext}>{step === 3 ? "Kirim Laporan" : "Lanjut"}</button>
    </footer>
  ),
}));
vi.mock("@/workspaces/fields/supervisor/features/reports/components/editor/ReportConfirmations", () => ({
  FinalSubmitDialog: ({ open, busy, onConfirm }: { open: boolean; busy: boolean; onConfirm: () => void }) => open
    ? <div role="dialog" aria-label="Konfirmasi laporan"><button type="button" disabled={busy} onClick={onConfirm}>Konfirmasi kirim</button></div>
    : null,
}));
vi.mock("@/workspaces/fields/supervisor/features/reports/components/editor/SubmissionScreen", () => ({
  SubmissionScreen: ({ status, message, retryAllowed, onRetry, onCheck }: { status: string | null; message: string | null; retryAllowed: boolean; onRetry: () => void; onCheck: () => void }) => status
    ? <div data-testid="submission-screen" data-status={status}><p>{message}</p>{retryAllowed && <button type="button" onClick={onRetry}>Retry submission</button>}<button type="button" onClick={onCheck}>Check submission</button></div>
    : null,
}));
vi.mock("@/workspaces/fields/supervisor/features/reports/components/editor/ReportUploadExitDialog", () => ({
  ReportUploadExitDialog: ({ open, canCancelUpload, cancelling, error, onOpenChange, onStay, onCancelUpload }: {
    open: boolean;
    canCancelUpload: boolean;
    cancelling: boolean;
    error: string | null;
    onOpenChange: (open: boolean) => void;
    onStay: () => void;
    onCancelUpload: () => void;
  }) => open ? (
    <div role="dialog" aria-label="Upload exit">
      {error && <p role="alert">{error}</p>}
      <button type="button" onClick={onStay}>Tetap di sini</button>
      {canCancelUpload && <button type="button" disabled={cancelling} onClick={onCancelUpload}>{cancelling ? "Membatalkan…" : "Batalkan upload & keluar"}</button>}
    </div>
  ) : <button type="button" onClick={() => onOpenChange(true)}>Open upload exit</button>,
}));
vi.mock("@/workspaces/fields/supervisor/features/reports/components/editor/ReportSuccessOverlay", () => ({
  ReportSuccessOverlay: ({ isVisible, onClose }: { isVisible: boolean; onClose: () => void }) => isVisible
    ? <div role="status">Report sent <button type="button" onClick={onClose}>Close success</button></div>
    : null,
}));

const areaTask = {
  areaId: "area-42",
  areaCode: "A-42",
  areaName: "Lantai 2",
  projectId: "project-7",
  projectCode: "PRJ-7",
  projectName: "Gedung Utama",
  projectLocation: "Jakarta",
  timezone: "Asia/Jakarta",
  routineHolidays: [],
  assignmentStartDate: "2026-01-01",
  assignmentEndDate: null,
  nextAllowedReportDate: null,
  wouldBeLate: false,
  pendingDates: [],
  overdueDates: [],
  todayDate: "2026-12-12",
  isTodayRestDay: false,
  isTodaySubmitted: false,
};

function photo(status: PhotoQueueItem["status"] = "uploaded"): PhotoQueueItem {
  return {
    id: "photo-1",
    fileName: "evidence.jpg",
    contentType: "image/jpeg",
    previewUrl: "blob:evidence",
    file: new File(["photo"], "evidence.jpg", { type: "image/jpeg" }),
    status,
    progress: status === "uploaded" ? 100 : 0,
    caption: "",
    storedFileId: status === "uploaded" ? "stored-1" : null,
    uploadSessionId: status === "uploaded" ? "upload-1" : null,
    takenAt: null,
    errorMessage: null,
  };
}

beforeEach(() => {
  harness.user = { name: "Ayu", jobTitle: "Supervisor Lapangan" };
  harness.draft.step = 1;
  harness.draft.draftReady = true;
  harness.draft.draftSaved = false;
  harness.draft.draftNotice = null;
  harness.draft.storageWarning = null;
  harness.draft.uploadSession = null;
  harness.draft.setStep.mockReset();
  harness.draft.setUploadSession.mockReset();
  harness.draft.clearDraft.mockReset();
  harness.photoQueue.items = [];
  for (const action of [harness.photoQueue.addFiles, harness.photoQueue.replacePhotoFile, harness.photoQueue.retryPhoto, harness.photoQueue.updateCaption, harness.photoQueue.removePhoto, harness.photoQueue.restoreItems, harness.photoQueue.requireReselection]) action.mockReset();
  harness.photoQueue.uploadItems.mockReset().mockImplementation(async (items: PhotoQueueItem[]) => items);
  harness.stepper.isPending = false;
  harness.stepper.next.mockReset().mockResolvedValue(undefined);
  harness.stepper.prev.mockReset().mockResolvedValue(undefined);
  harness.stepper.goTo.mockReset().mockResolvedValue(undefined);
  harness.stepper.setComplete.mockReset();
  harness.stepper.onStepChange = null;
  harness.submitMutation.isPending = false;
  harness.submitMutation.mutateAsync.mockReset().mockResolvedValue({ id: "report-88", submittedAt: "2026-12-12T08:00:00.000Z" });
  harness.router.prefetch.mockReset();
  harness.router.push.mockReset();
  harness.leave.mockReset().mockResolvedValue(undefined);
  harness.reportApi.createUploadSession.mockReset().mockResolvedValue({ sessionId: "session-88", expiresAt: "2099-12-31T23:59:59.000Z" });
  harness.reportApi.cancelUploadSession.mockReset().mockResolvedValue(undefined);
  harness.reportApi.listReports.mockReset().mockResolvedValue({ data: [] });
  harness.refreshSupervisorReportQueries.mockReset().mockResolvedValue(undefined);
  harness.buildReportPhotoInputs.mockReset().mockReturnValue([{ storedFileId: "stored-1", caption: null, sortOrder: 0, takenAt: null }]);
});

async function startFailedSubmission(): Promise<void> {
  harness.draft.step = 3;
  harness.photoQueue.items = [photo("uploaded")];
  harness.submitMutation.mutateAsync.mockRejectedValueOnce(new Error("Server menolak laporan"));
  render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);
  fireEvent.click(screen.getByRole("button", { name: "Kirim Laporan" }));
  fireEvent.click(screen.getByRole("button", { name: "Konfirmasi kirim" }));
  await waitFor(() => expect(screen.getByTestId("submission-screen")).toHaveAttribute("data-status", "failed"));
}

describe("SupervisorDailyReportEditor", () => {
  it("renders report context, restored draft messages, the selected step, and default work fields", () => {
    harness.draft.draftNotice = "Isian laporan dipulihkan.";
    harness.draft.storageWarning = "Simpan draft sebelum keluar.";
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    expect(screen.getByText("Gedung Utama / Lantai 2")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Isian laporan dipulihkan.");
    expect(screen.getByRole("alert")).toHaveTextContent("Simpan draft sebelum keluar.");
    expect(screen.getByTestId("report-step")).toHaveTextContent("Step 1");
    expect(screen.getByTestId("report-type")).toHaveTextContent("WORK");
    expect(screen.getByTestId("work-fields")).toBeInTheDocument();
  });

  it("syncs a flow step change back to the saved draft step", () => {
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    harness.stepper.onStepChange?.("photos");

    expect(harness.draft.setStep).toHaveBeenCalledWith(2);
  });

  it("blocks an invalid work report and shows form validation errors", async () => {
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    fireEvent.click(screen.getByRole("button", { name: "Lanjut" }));
    await waitFor(() => expect(harness.stepper.next).not.toHaveBeenCalled());
    expect(await screen.findByText("Isi progres pekerjaan minimal 3 karakter.")).toBeInTheDocument();
    expect(screen.getByText("Isi hambatan lapangan (tulis 'Tidak ada' bila lancar).")).toBeInTheDocument();
  });

  it("switches to no-work fields and advances only after the required reason is valid", async () => {
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    fireEvent.click(screen.getByRole("button", { name: "Tanpa pekerjaan" }));
    expect(screen.getByTestId("report-type")).toHaveTextContent("NO_WORK");
    expect(screen.getByTestId("no-work-fields")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Lanjut" }));
    expect(await screen.findByText("Pilih atau tulis alasan hari tanpa pekerjaan minimal 3 karakter.")).toBeInTheDocument();
    expect(harness.stepper.next).not.toHaveBeenCalled();

    fireEvent.change(screen.getByRole("textbox", { name: "Alasan tanpa pekerjaan" }), { target: { value: "Hujan lebat" } });
    fireEvent.click(screen.getByRole("button", { name: "Lanjut" }));
    await waitFor(() => expect(harness.stepper.next).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ reportType: "NO_WORK", noWorkReason: "Hujan lebat" }), complete: true })));
  });

  it("requires local photos before advancing and forwards photo queue actions", async () => {
    harness.draft.step = 2;
    const { rerender } = render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    fireEvent.click(screen.getByRole("button", { name: "Lanjut" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Pilih minimal 1 dan maksimal 15 foto sebelum melanjutkan.");

    harness.photoQueue.items = [photo("local")];
    rerender(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);
    fireEvent.click(screen.getByRole("button", { name: "Add photo" }));
    fireEvent.click(screen.getByRole("button", { name: "Replace photo" }));
    fireEvent.click(screen.getByRole("button", { name: "Retry photo" }));
    fireEvent.click(screen.getByRole("button", { name: "Update caption" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove photo" }));
    fireEvent.click(screen.getByRole("button", { name: "Lanjut" }));

    expect(harness.photoQueue.addFiles).toHaveBeenCalledWith([expect.any(File)]);
    expect(harness.photoQueue.replacePhotoFile).toHaveBeenCalledWith("photo-1", expect.any(File));
    expect(harness.photoQueue.retryPhoto).toHaveBeenCalledWith("photo-1");
    expect(harness.photoQueue.updateCaption).toHaveBeenCalledWith("photo-1", "Updated caption");
    expect(harness.photoQueue.removePhoto).toHaveBeenCalledWith("photo-1");
    await waitFor(() => expect(harness.stepper.next).toHaveBeenCalledWith({ data: [{ id: "photo-1", fileName: "evidence.jpg", caption: "" }], complete: true }));
  });

  it("shows the failed-photo recovery message and supports review edit/back/final-confirmation actions", async () => {
    harness.draft.step = 2;
    harness.photoQueue.items = [photo("failed")];
    const view = render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    fireEvent.click(screen.getByRole("button", { name: "Lanjut" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Perbaiki foto gagal atau pilih ulang foto yang belum tersedia sebelum melanjutkan.");

    harness.draft.step = 3;
    harness.photoQueue.items = [photo("uploaded")];
    view.rerender(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);
    expect(screen.getByTestId("report-review")).toHaveTextContent("Review by Ayu");
    fireEvent.click(screen.getByRole("button", { name: "Edit photos" }));
    expect(harness.stepper.goTo).toHaveBeenCalledWith("photos");
    fireEvent.click(screen.getByRole("button", { name: "Kembali" }));
    expect(harness.stepper.prev).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Kirim Laporan" }));
    expect(harness.router.prefetch).toHaveBeenCalledWith("/fields/supervisor/reports");
    expect(screen.getByRole("dialog", { name: "Konfirmasi laporan" })).toBeInTheDocument();
  });

  it("uses fallback signer details when there is no signed-in user", () => {
    harness.user = null;
    harness.draft.step = 3;
    harness.photoQueue.items = [photo("uploaded")];
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    expect(screen.getByTestId("report-review")).toHaveTextContent("Review by Supervisor / Supervisor Lapangan");
  });

  it("disables editor actions while draft hydration or submission is pending", () => {
    harness.draft.draftReady = false;
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    expect(screen.getByRole("button", { name: "Lanjut" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Tanpa pekerjaan" })).toBeDisabled();
  });

  it("creates a session, uploads photos, submits the report, and shows the success overlay", async () => {
    harness.draft.step = 3;
    harness.photoQueue.items = [photo("uploaded")];
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    fireEvent.click(screen.getByRole("button", { name: "Kirim Laporan" }));
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi kirim" }));

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Report sent"));
    expect(harness.reportApi.createUploadSession).toHaveBeenCalledWith({ areaId: "area-42", reportDate: "2026-12-12" });
    expect(harness.draft.setUploadSession).toHaveBeenCalledWith({ sessionId: "session-88", expiresAt: "2099-12-31T23:59:59.000Z" });
    expect(harness.photoQueue.uploadItems).toHaveBeenCalledWith(harness.photoQueue.items, "session-88", expect.any(AbortSignal));
    expect(harness.buildReportPhotoInputs).toHaveBeenCalledWith(harness.photoQueue.items);
    expect(harness.submitMutation.mutateAsync).toHaveBeenCalledWith(expect.objectContaining({ areaId: "area-42", reportDate: "2026-12-12", sessionId: "session-88", photos: expect.any(Array) }));
    expect(harness.draft.clearDraft).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Close success" }));
    expect(harness.leave).toHaveBeenCalledWith("/fields/supervisor/reports");
  });

  it("stops before report creation when the photo queue returns an incomplete upload", async () => {
    harness.draft.step = 3;
    harness.photoQueue.items = [photo("uploaded")];
    harness.draft.uploadSession = { sessionId: "existing-session", expiresAt: "2099-12-31T23:59:59.000Z" };
    harness.photoQueue.uploadItems.mockResolvedValueOnce(null);
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    fireEvent.click(screen.getByRole("button", { name: "Kirim Laporan" }));
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi kirim" }));
    expect(await screen.findByTestId("submission-screen")).toHaveAttribute("data-status", "failed");
    expect(screen.getByText("Sebagian foto gagal diunggah. Periksa foto yang gagal lalu coba lagi.")).toBeInTheDocument();
    expect(harness.submitMutation.mutateAsync).not.toHaveBeenCalled();
  });

  it("checks an unknown network result from submission before offering another retry", async () => {
    harness.draft.step = 3;
    harness.photoQueue.items = [photo("uploaded")];
    harness.submitMutation.mutateAsync.mockRejectedValueOnce(new ApiError("NETWORK_ERROR", "connection lost", 0));
    harness.reportApi.listReports.mockResolvedValueOnce({ data: [] });
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    fireEvent.click(screen.getByRole("button", { name: "Kirim Laporan" }));
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi kirim" }));
    await waitFor(() => expect(screen.getByTestId("submission-screen")).toHaveAttribute("data-status", "failed"));
    expect(harness.reportApi.listReports).toHaveBeenCalledOnce();
    expect(screen.getByText("Laporan belum ditemukan. Pengiriman dapat dicoba kembali.")).toBeInTheDocument();
  });

  it("checks report status after a server error that may have happened after saving", async () => {
    harness.draft.step = 3;
    harness.photoQueue.items = [photo("uploaded")];
    harness.submitMutation.mutateAsync.mockRejectedValueOnce(new ApiError("SERVER_ERROR", "upstream failed", 503));
    harness.reportApi.listReports.mockResolvedValueOnce({ data: [{ id: "server-report", submittedAt: "2026-12-12T10:00:00.000Z" }] });
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    fireEvent.click(screen.getByRole("button", { name: "Kirim Laporan" }));
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi kirim" }));

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Report sent"));
    expect(harness.reportApi.listReports).toHaveBeenCalledOnce();
  });

  it("checks an uncertain submission and shows success when the report is already on the server", async () => {
    await startFailedSubmission();
    harness.reportApi.listReports.mockResolvedValueOnce({ data: [{ id: "server-report", submittedAt: "2026-12-12T10:00:00.000Z" }] });

    fireEvent.click(screen.getByRole("button", { name: "Check submission" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Report sent"));
    expect(harness.reportApi.listReports).toHaveBeenCalledWith({ areaId: "area-42", reportDate: "2026-12-12", scope: "own", page: 1, pageSize: 1 }, "fields/supervisor");
    expect(harness.refreshSupervisorReportQueries).toHaveBeenCalledWith(harness.queryClient);
    expect(harness.draft.clearDraft).toHaveBeenCalledOnce();
  });

  it("allows retry after a status check confirms the report was not found", async () => {
    await startFailedSubmission();
    harness.reportApi.listReports.mockResolvedValueOnce({ data: [] });

    fireEvent.click(screen.getByRole("button", { name: "Check submission" }));
    await waitFor(() => expect(screen.getByTestId("submission-screen")).toHaveAttribute("data-status", "failed"));
    expect(screen.getByText("Laporan belum ditemukan. Pengiriman dapat dicoba kembali.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry submission" })).toBeInTheDocument();
  });

  it("keeps an unknown state without a retry when the status check fails", async () => {
    await startFailedSubmission();
    harness.reportApi.listReports.mockRejectedValueOnce(new Error("connection lost"));

    fireEvent.click(screen.getByRole("button", { name: "Check submission" }));
    await waitFor(() => expect(screen.getByTestId("submission-screen")).toHaveAttribute("data-status", "unknown"));
    expect(screen.getByText("Belum bisa memastikan apakah server menerima laporan. Periksa status lagi sebelum mencoba ulang.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Retry submission" })).not.toBeInTheDocument();
  });

  it("cancels an in-flight upload session and leaves after the photo work settles", async () => {
    let rejectUpload!: (error: Error) => void;
    harness.draft.step = 3;
    harness.photoQueue.items = [photo("uploaded")];
    harness.photoQueue.uploadItems.mockImplementation(() => new Promise((_, reject) => { rejectUpload = reject; }));
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    fireEvent.click(screen.getByRole("button", { name: "Kirim Laporan" }));
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi kirim" }));
    await waitFor(() => expect(harness.photoQueue.uploadItems).toHaveBeenCalledOnce());
    fireEvent.click(screen.getByRole("button", { name: "Open upload exit" }));
    fireEvent.click(screen.getByRole("button", { name: "Batalkan upload & keluar" }));
    expect(screen.getByRole("button", { name: "Membatalkan…" })).toBeDisabled();

    rejectUpload(new Error("upload aborted"));
    await waitFor(() => expect(harness.leave).toHaveBeenCalledWith("/fields/supervisor/reports"));
    expect(harness.reportApi.cancelUploadSession).toHaveBeenCalledWith("session-88");
    expect(harness.submitMutation.mutateAsync).not.toHaveBeenCalled();
  });

  it("surfaces server cleanup failure after stopping an upload", async () => {
    let resolveUpload!: (items: PhotoQueueItem[] | null) => void;
    harness.draft.step = 3;
    harness.photoQueue.items = [photo("uploaded")];
    harness.photoQueue.uploadItems.mockImplementation(() => new Promise((resolve) => { resolveUpload = resolve; }));
    harness.reportApi.cancelUploadSession.mockRejectedValueOnce(new Error("cleanup unavailable"));
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    fireEvent.click(screen.getByRole("button", { name: "Kirim Laporan" }));
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi kirim" }));
    await waitFor(() => expect(harness.photoQueue.uploadItems).toHaveBeenCalledOnce());
    fireEvent.click(screen.getByRole("button", { name: "Open upload exit" }));
    fireEvent.click(screen.getByRole("button", { name: "Batalkan upload & keluar" }));
    resolveUpload([photo("uploaded")]);

    expect(await screen.findByRole("alert")).toHaveTextContent("cleanup unavailable");
    expect(screen.getByRole("dialog", { name: "Upload exit" })).toBeInTheDocument();
    expect(harness.leave).not.toHaveBeenCalled();
  });

  it("uses a fallback cleanup message when the cancellation API rejects without an Error", async () => {
    let resolveUpload!: (items: PhotoQueueItem[] | null) => void;
    harness.draft.step = 3;
    harness.photoQueue.items = [photo("uploaded")];
    harness.photoQueue.uploadItems.mockImplementation(() => new Promise((resolve) => { resolveUpload = resolve; }));
    harness.reportApi.cancelUploadSession.mockRejectedValueOnce("cleanup unavailable");
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    fireEvent.click(screen.getByRole("button", { name: "Kirim Laporan" }));
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi kirim" }));
    await waitFor(() => expect(harness.photoQueue.uploadItems).toHaveBeenCalledOnce());
    fireEvent.click(screen.getByRole("button", { name: "Open upload exit" }));
    fireEvent.click(screen.getByRole("button", { name: "Batalkan upload & keluar" }));
    resolveUpload([photo("uploaded")]);

    expect(await screen.findByRole("alert")).toHaveTextContent("Pembersihan foto belum berhasil dipastikan.");
    expect(harness.leave).not.toHaveBeenCalled();
  });

  it("lets the user stay in the report after opening upload exit", () => {
    harness.draft.step = 3;
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    fireEvent.click(screen.getByRole("button", { name: "Open upload exit" }));
    expect(screen.getByRole("dialog", { name: "Upload exit" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tetap di sini" }));
    expect(screen.queryByRole("dialog", { name: "Upload exit" })).not.toBeInTheDocument();
    expect(harness.leave).not.toHaveBeenCalled();
  });

  it("continues leaving when cancellation races with a failed session creation", async () => {
    let rejectSession!: (error: Error) => void;
    harness.draft.step = 3;
    harness.photoQueue.items = [photo("uploaded")];
    harness.reportApi.createUploadSession.mockImplementation(() => new Promise((_, reject) => { rejectSession = reject; }));
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    fireEvent.click(screen.getByRole("button", { name: "Kirim Laporan" }));
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi kirim" }));
    await waitFor(() => expect(harness.reportApi.createUploadSession).toHaveBeenCalledOnce());
    fireEvent.click(screen.getByRole("button", { name: "Open upload exit" }));
    fireEvent.click(screen.getByRole("button", { name: "Batalkan upload & keluar" }));
    rejectSession(new Error("Session request failed"));

    await waitFor(() => expect(harness.leave).toHaveBeenCalledWith("/fields/supervisor/reports"));
    expect(harness.reportApi.cancelUploadSession).not.toHaveBeenCalled();
    expect(harness.draft.clearDraft).toHaveBeenCalledOnce();
  });

  it("waits for an in-flight session response and cancels the newly created session", async () => {
    let resolveSession!: (session: { sessionId: string; expiresAt: string }) => void;
    harness.draft.step = 3;
    harness.photoQueue.items = [photo("uploaded")];
    harness.reportApi.createUploadSession.mockImplementation(() => new Promise((resolve) => { resolveSession = resolve; }));
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    fireEvent.click(screen.getByRole("button", { name: "Kirim Laporan" }));
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi kirim" }));
    await waitFor(() => expect(harness.reportApi.createUploadSession).toHaveBeenCalledOnce());
    fireEvent.click(screen.getByRole("button", { name: "Open upload exit" }));
    fireEvent.click(screen.getByRole("button", { name: "Batalkan upload & keluar" }));
    resolveSession({ sessionId: "racy-session", expiresAt: "2099-12-31T23:59:59.000Z" });

    await waitFor(() => expect(harness.leave).toHaveBeenCalledWith("/fields/supervisor/reports"));
    expect(harness.reportApi.cancelUploadSession).toHaveBeenCalledWith("racy-session");
    expect(harness.photoQueue.uploadItems).not.toHaveBeenCalled();
  });

  it("uses a generic message when submission rejects with a non-Error value", async () => {
    harness.draft.step = 3;
    harness.photoQueue.items = [photo("uploaded")];
    harness.submitMutation.mutateAsync.mockRejectedValueOnce("unexpected payload");
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    fireEvent.click(screen.getByRole("button", { name: "Kirim Laporan" }));
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi kirim" }));
    expect(await screen.findByText("Laporan belum berhasil dikirim.")).toBeInTheDocument();
  });

  it("surfaces submission errors and allows a retry", async () => {
    harness.draft.step = 3;
    harness.draft.uploadSession = { sessionId: "existing-session", expiresAt: "2099-12-31T23:59:59.000Z" };
    harness.photoQueue.items = [photo("uploaded")];
    harness.submitMutation.mutateAsync
      .mockRejectedValueOnce(new Error("Server menolak laporan"))
      .mockResolvedValueOnce({ id: "report-88", submittedAt: "2026-12-12T08:00:00.000Z" });
    render(<SupervisorDailyReportEditor areaTask={areaTask} reportDate="2026-12-12" />);

    fireEvent.click(screen.getByRole("button", { name: "Kirim Laporan" }));
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi kirim" }));
    expect(await screen.findByTestId("submission-screen")).toHaveAttribute("data-status", "failed");
    expect(screen.getByText("Server menolak laporan")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Retry submission" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Report sent"));
    expect(harness.submitMutation.mutateAsync).toHaveBeenCalledTimes(2);
  });
});
