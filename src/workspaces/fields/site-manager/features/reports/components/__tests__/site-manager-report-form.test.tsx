// @vitest-environment jsdom
import type { UseFormReturn } from "react-hook-form";
import type { ReactNode } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthStore } from "@/core/auth/auth.store";
import type { AuthUserProfile } from "@/core/types/auth.types";
import type { ManagerPhoto, ManagerReportValues } from "../../schemas/manager-report.schema";
import type { ManagerFormContext } from "../../api/manager-session.api";
import { SiteManagerReportForm } from "../SiteManagerReportForm";

const hooks = vi.hoisted(() => ({
  useRouter: vi.fn(),
  bootstrap: vi.fn(),
  draft: vi.fn(),
  context: vi.fn(),
  submission: vi.fn(),
  formExit: vi.fn(),
  closeOverlay: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: hooks.useRouter }));
vi.mock("@/workspaces/fields/site-manager/features/home/hooks/use-site-manager-bootstrap", () => ({ useSiteManagerBootstrapQuery: hooks.bootstrap }));
vi.mock("@/workspaces/fields/site-manager/features/reports/hooks/use-manager-draft", () => ({ useManagerDraft: hooks.draft }));
vi.mock("@/workspaces/fields/site-manager/features/reports/hooks/use-manager-submission", () => ({ useManagerSubmission: hooks.submission }));
vi.mock("@/workspaces/fields/site-manager/features/reports/hooks/use-manager-form-context", () => ({ useManagerFormContext: hooks.context }));
vi.mock("@/workspaces/fields/site-manager/features/reports/hooks/use-manager-form-exit", () => ({ useManagerFormExit: hooks.formExit }));
vi.mock("@/workspaces/fields/site-manager/shell/use-manager-overlay-back", () => ({ closeManagerOverlayBeforeNavigation: hooks.closeOverlay }));

type ContextProps = { form: UseFormReturn<ManagerReportValues>; urgent: boolean; maxDate: string; locked: boolean };
type TextProps = { form: UseFormReturn<ManagerReportValues> };
type PhotoProps = { photos: ManagerPhoto[]; onError: (message: string) => void; onRetry: (photo: ManagerPhoto) => void; onRemove: (photo: ManagerPhoto) => void };
type ConfirmationProps = { mode: "send" | "exit" | null; onDismiss: () => void; onConfirm: () => void; pending: boolean; saving?: boolean; areaLabel: string; period: string };
type TransferProps = { state: string; onCancel: () => void; onCheck: () => void; onClose: () => void; checking: boolean; error?: string | null; confirmation?: ReactNode };

vi.mock("@/workspaces/fields/site-manager/shell/ManagerPageLoading", () => ({
  ManagerPageLoading: () => <div data-testid="form-loading">Memuat formulir</div>,
}));
vi.mock("@/workspaces/fields/site-manager/features/reports/components/ManagerReportContext", () => ({
  ManagerReportContext: ({ form, urgent, maxDate, locked }: ContextProps) => (
    <section data-testid="report-context" data-urgent={String(urgent)} data-locked={String(locked)} data-max-date={maxDate}>
      <label>Area ID<input aria-label="Area ID" {...form.register("areaId")} /></label>
      {urgent && <label>Tanggal<input aria-label="Tanggal kejadian laporan mendesak" type="date" max={maxDate} {...form.register("eventDate")} /></label>}
    </section>
  ),
}));
vi.mock("@/workspaces/fields/site-manager/features/reports/components/ManagerReportTextStep", () => ({
  ManagerReportTextStep: ({ form }: TextProps) => (
    <label>Isi Laporan<textarea aria-label="Isi bagian 1" {...form.register("bodyBlocks.0.text")} /></label>
  ),
}));
vi.mock("@/workspaces/fields/site-manager/features/reports/components/ManagerReportPhotoStep", () => ({
  ManagerReportPhotoStep: ({ photos, onError, onRetry, onRemove }: PhotoProps) => <div data-testid="photo-step" data-count={photos.length}>
    <button type="button" onClick={() => onError("Foto gagal disiapkan.")}>Simulasikan error foto</button>
    {photos[0] && <button type="button" onClick={() => onRetry(photos[0])}>Coba ulang foto</button>}
    {photos[0] && <button type="button" onClick={() => onRemove(photos[0])}>Hapus foto</button>}
  </div>,
}));
vi.mock("@/workspaces/fields/site-manager/features/reports/components/ManagerReportContextStatus", () => ({
  ManagerReportContextStatus: () => <p data-testid="context-status">Area dan periode diperiksa</p>,
}));
vi.mock("@/workspaces/fields/site-manager/features/reports/components/ManagerReportConfirmation", () => ({
  ManagerReportConfirmation: ({ mode, onDismiss, onConfirm, pending, saving, areaLabel, period }: ConfirmationProps) => (
    <div data-testid="confirmation" data-mode={mode ?? "closed"} data-area-label={areaLabel} data-period={period}>
      {mode && <button type="button" onClick={onDismiss} disabled={pending}>Tutup konfirmasi</button>}
      {mode === "send" && <button type="button" onClick={onConfirm} disabled={pending || saving}>Kirim Laporan</button>}
      {mode === "exit" && <button type="button" onClick={onConfirm} disabled={pending}>Konfirmasi keluar</button>}
    </div>
  ),
}));
vi.mock("@/workspaces/fields/site-manager/features/reports/components/ManagerReportTransferOverlay", () => ({
  ManagerReportTransferOverlay: ({ state, onCancel, onCheck, onClose, checking, error, confirmation }: TransferProps) => (
    <section data-testid="transfer-overlay" data-state={state}>
      {error && <p role="alert">{error}</p>}
      <button type="button" onClick={onCancel}>Batalkan transfer</button>
      <button type="button" onClick={onCheck}>{checking ? "Memeriksa status…" : "Periksa status transfer"}</button>
      <button type="button" onClick={onClose}>Tutup transfer</button>
      {confirmation}
    </section>
  ),
}));

const areaId = "d53a9fc0-ffbd-4a59-b4b0-fef27dc4d9c1";
const user: AuthUserProfile = { id: "sm-1", name: "Sari Manager", username: "sari", phone: "081234567890", role: "SITE_MANAGER", jobTitle: "Site Manager" };
const bootstrapResult = {
  data: {
    businessDate: "2026-06-18",
    areas: [{ area: { id: areaId, name: "Area A", project: { id: "p-1", name: "Project A", code: "PRJ-A" } } }],
  },
  isError: false,
  refetch: vi.fn(async () => undefined),
};
const contextResult: { data: ManagerFormContext; isError: boolean; isFetching: boolean } = {
  data: {
    type: "URGENT",
    areaId,
    eventDate: "2026-06-18",
    area: { id: areaId, code: "A-1", name: "Area A", project: { id: "p-1", code: "PRJ-A", name: "Project A" } },
    periodLabel: "Tanggal kejadian 2026-06-18",
    businessDate: "2026-06-18",
    canCreate: true,
    reportId: null,
    blockedReason: null,
  },
  isError: false,
  isFetching: false,
};
const draftResult = {
  ready: true,
  reportId: "draft-1",
  photos: [{ id: "photo-1", name: "site.webp", caption: "", storedFileId: "stored-1", progress: 100 }] as ManagerPhoto[],
  setPhotos: vi.fn(),
  clearDraft: vi.fn(),
  sessionStarted: false,
  setSessionStarted: vi.fn(),
  notice: null as string | null,
  uncertain: false,
  setUncertain: vi.fn(),
};
const submissionResult = {
  state: "idle" as "idle" | "uploading" | "saving" | "unknown" | "failed" | "submitted",
  error: null as string | null,
  submitted: null as { id: string; at: string; label?: string } | null,
  setError: vi.fn(),
  submit: vi.fn(async () => undefined),
  reconcile: vi.fn(async () => undefined),
  cancel: vi.fn(async () => undefined),
  retryPhoto: vi.fn(async () => undefined),
  removePhoto: vi.fn(async () => undefined),
  navigateAfterSuccess: vi.fn(),
};
const release = vi.fn(async () => undefined);

describe("SiteManagerReportForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.getState().setSession({ user });
    Object.assign(bootstrapResult, {
      isError: false,
      data: {
        businessDate: "2026-06-18",
        areas: [{ area: { id: areaId, name: "Area A", project: { id: "p-1", name: "Project A", code: "PRJ-A" } } }],
      },
    });
    Object.assign(contextResult, {
      isError: false,
      isFetching: false,
      data: {
        type: "URGENT",
        areaId,
        eventDate: "2026-06-18",
        area: { id: areaId, code: "A-1", name: "Area A", project: { id: "p-1", code: "PRJ-A", name: "Project A" } },
        periodLabel: "Tanggal kejadian 2026-06-18",
        businessDate: "2026-06-18",
        canCreate: true,
        reportId: null,
        blockedReason: null,
      },
    });
    Object.assign(draftResult, { ready: true, photos: [{ id: "photo-1", name: "site.webp", caption: "", storedFileId: "stored-1", progress: 100 }], uncertain: false, notice: null, sessionStarted: false });
    Object.assign(submissionResult, { state: "idle", error: null, submitted: null });
    hooks.useRouter.mockReturnValue({ bfcacheId: "fresh-entry", replace: vi.fn() });
    hooks.bootstrap.mockReturnValue(bootstrapResult);
    hooks.draft.mockReturnValue(draftResult);
    hooks.context.mockReturnValue(contextResult);
    hooks.submission.mockReturnValue(submissionResult);
    hooks.formExit.mockReturnValue({ release });
    hooks.closeOverlay.mockResolvedValue(undefined);
  });

  afterEach(() => useAuthStore.getState().clearSession(false));

  function fillValidForm() {
    fireEvent.change(screen.getByRole("textbox", { name: "Area ID" }), { target: { value: areaId } });
    fireEvent.change(screen.getByRole("textbox", { name: "Isi bagian 1" }), { target: { value: "Kondisi lapangan sesuai rencana." } });
  }

  it("renders urgent report fields and initializes its date from the business date", () => {
    render(<SiteManagerReportForm type="URGENT" />);
    expect(screen.getByRole("heading", { name: "Laporan Mendesak" })).toBeInTheDocument();
    expect(screen.getByText("18 Jun 2026")).toBeInTheDocument();
    expect(screen.getByLabelText("Area ID")).toHaveValue("");
    expect(screen.getByLabelText("Tanggal kejadian laporan mendesak")).toHaveValue("2026-06-18");
    expect(screen.getByLabelText("Tanggal kejadian laporan mendesak")).toHaveAttribute("max", "2026-06-18");
    expect(screen.getByTestId("report-context")).toHaveAttribute("data-urgent", "true");
    expect(screen.getByTestId("photo-step")).toHaveAttribute("data-count", "1");
  });

  it("fills an empty event date from the form context business date", async () => {
    bootstrapResult.data = { ...bootstrapResult.data, businessDate: "" };
    render(<SiteManagerReportForm type="URGENT" />);

    await waitFor(() => expect(screen.getByLabelText("Tanggal kejadian laporan mendesak")).toHaveValue("2026-06-18"));
  });

  it("uses the empty date fallback before applying a context business date", async () => {
    bootstrapResult.data = { ...bootstrapResult.data, businessDate: undefined as unknown as string };
    render(<SiteManagerReportForm type="URGENT" />);

    await waitFor(() => expect(screen.getByLabelText("Tanggal kejadian laporan mendesak")).toHaveValue("2026-06-18"));
  });

  it("uses bootstrap business date when form context omits its date", () => {
    contextResult.data = { ...contextResult.data, businessDate: undefined as unknown as string };
    render(<SiteManagerReportForm type="URGENT" />);

    expect(screen.getByLabelText("Tanggal kejadian laporan mendesak")).toHaveValue("2026-06-18");
    expect(screen.getByTestId("report-context")).toHaveAttribute("data-locked", "false");
  });

  it("shows context and period fallbacks when context data is unavailable", () => {
    contextResult.data = undefined as unknown as ManagerFormContext;
    contextResult.isFetching = true;
    render(<SiteManagerReportForm type="URGENT" />);

    expect(screen.getByRole("status")).toHaveTextContent("Pilih proyek dan area di atas untuk melanjutkan.");
    expect(screen.getByTestId("confirmation")).toHaveAttribute("data-area-label", "Memeriksa area…");
  });

  it("shows an empty state for weekly reports missing area or weekStart and placeholder for urgent without date", () => {
    contextResult.data = { ...contextResult.data, periodLabel: null };
    const weekly = render(<SiteManagerReportForm type="WEEKLY" />);
    expect(screen.getByRole("heading", { name: "Periode laporan belum dipilih" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Kembali ke Laporan Area" })).toHaveAttribute("href", "/fields/site-manager/reports");
    weekly.unmount();

    contextResult.data = { ...contextResult.data, eventDate: "", businessDate: undefined as unknown as string };
    bootstrapResult.data = { ...bootstrapResult.data, businessDate: "" };
    render(<SiteManagerReportForm type="URGENT" />);
    expect(screen.getByText("Pilih tanggal kejadian")).toBeInTheDocument();
  });

  it("shows the selected weekly period when context does not provide a period label", () => {
    contextResult.data = { ...contextResult.data, periodLabel: null };
    render(<SiteManagerReportForm type="WEEKLY" areaId={areaId} weekStart="2026-06-15" />);

    expect(screen.getByText("Memeriksa periode…")).toBeInTheDocument();
  });

  it("renders with an unavailable bootstrap area list", () => {
    bootstrapResult.data = undefined as unknown as typeof bootstrapResult.data;
    render(<SiteManagerReportForm type="URGENT" />);

    expect(screen.getByRole("heading", { name: "Laporan Mendesak" })).toBeInTheDocument();
    expect(screen.getByTestId("report-context")).toHaveAttribute("data-urgent", "true");
  });

  it("uses empty area and max-date fallbacks when bootstrap and context are unavailable", () => {
    bootstrapResult.data = undefined as unknown as typeof bootstrapResult.data;
    contextResult.data = undefined as unknown as ManagerFormContext;
    contextResult.isFetching = true;
    render(<SiteManagerReportForm type="URGENT" />);

    expect(screen.getByTestId("report-context")).toHaveAttribute("data-max-date", "");
    expect(screen.getByTestId("confirmation")).toHaveAttribute("data-area-label", "Memeriksa area…");
  });

  it("stops invalid submission and reports the form-level validation message", async () => {
    render(<SiteManagerReportForm type="URGENT" />);
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi" }));

    await waitFor(() => expect(submissionResult.setError).toHaveBeenLastCalledWith("Periksa proyek, area, tanggal, dan isi laporan."));
    expect(submissionResult.submit).not.toHaveBeenCalled();
    expect(screen.getByTestId("confirmation")).toHaveAttribute("data-mode", "closed");
  });

  it("blocks a valid form when the area context cannot create a report", async () => {
    contextResult.data = { ...contextResult.data, canCreate: false, blockedReason: "Area sedang dikunci." };
    render(<SiteManagerReportForm type="URGENT" />);
    fillValidForm();
    expect(screen.getByRole("button", { name: "Konfirmasi" })).toBeDisabled();
    fireEvent.submit(document.querySelector("form") as HTMLFormElement);

    await waitFor(() => expect(submissionResult.setError).toHaveBeenLastCalledWith("Area sedang dikunci."));
    expect(submissionResult.submit).not.toHaveBeenCalled();
  });

  it("blocks a valid submit when context lookup failed without a supplied reason", async () => {
    contextResult.isError = true;
    contextResult.data = { ...contextResult.data, blockedReason: null };
    render(<SiteManagerReportForm type="URGENT" />);
    fillValidForm();
    fireEvent.submit(document.querySelector("form") as HTMLFormElement);

    await waitFor(() => expect(submissionResult.setError).toHaveBeenLastCalledWith("Area belum dapat dipastikan. Coba lagi."));
    expect(submissionResult.submit).not.toHaveBeenCalled();
  });

  it("shows the photo requirement and does not open send confirmation without a valid photo", async () => {
    draftResult.photos = [];
    render(<SiteManagerReportForm type="URGENT" />);
    fillValidForm();
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Sertakan 1–20 foto.");
    expect(screen.getByTestId("confirmation")).toHaveAttribute("data-mode", "closed");
    expect(submissionResult.submit).not.toHaveBeenCalled();
  });

  it("opens send confirmation and submits valid field values and stored photos", async () => {
    render(<SiteManagerReportForm type="URGENT" />);
    fillValidForm();
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi" }));
    expect(await screen.findByRole("button", { name: "Kirim Laporan" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Kirim Laporan" }));
    await waitFor(() => expect(submissionResult.submit).toHaveBeenCalledTimes(1));
    expect(hooks.submission).toHaveBeenCalledWith(expect.objectContaining({
      reportId: "draft-1",
      context: expect.objectContaining({ type: "URGENT", areaId, eventDate: "2026-06-18" }),
      photos: expect.arrayContaining([expect.objectContaining({ storedFileId: "stored-1" })]),
      values: expect.objectContaining({ bodyBlocks: [{ type: "paragraph", text: "Kondisi lapangan sesuai rencana." }] }),
    }));
  });

  it("closes send confirmation and reports changed photo validation before submitting", async () => {
    const { rerender } = render(<SiteManagerReportForm type="URGENT" />);
    fillValidForm();
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi" }));
    expect(await screen.findByRole("button", { name: "Kirim Laporan" })).toBeInTheDocument();

    draftResult.photos = [];
    rerender(<SiteManagerReportForm type="URGENT" />);
    fireEvent.click(screen.getByRole("button", { name: "Kirim Laporan" }));

    await waitFor(() => expect(screen.getByTestId("confirmation")).toHaveAttribute("data-mode", "closed"));
    expect(screen.getByRole("alert")).toHaveTextContent("Sertakan 1–20 foto.");
    expect(submissionResult.submit).not.toHaveBeenCalled();
  });

  it("marks the draft session as started when the submission hook starts sending", async () => {
    const submissionArgs = { current: undefined as { onSession: () => void } | undefined };
    hooks.submission.mockImplementation((options: { onSession: () => void }) => {
      submissionArgs.current = options;
      return submissionResult;
    });
    submissionResult.submit.mockImplementationOnce(async () => { submissionArgs.current?.onSession(); return undefined; });
    render(<SiteManagerReportForm type="URGENT" />);
    fillValidForm();
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi" }));
    fireEvent.click(await screen.findByRole("button", { name: "Kirim Laporan" }));

    await waitFor(() => expect(draftResult.setSessionStarted).toHaveBeenCalledWith(true));
  });

  it("forwards photo retry, removal, and error actions to the submission hook", () => {
    render(<SiteManagerReportForm type="URGENT" />);
    const currentPhoto = draftResult.photos[0];

    fireEvent.click(screen.getByRole("button", { name: "Coba ulang foto" }));
    fireEvent.click(screen.getByRole("button", { name: "Hapus foto" }));
    fireEvent.click(screen.getByRole("button", { name: "Simulasikan error foto" }));

    expect(submissionResult.retryPhoto).toHaveBeenCalledWith(currentPhoto);
    expect(submissionResult.removePhoto).toHaveBeenCalledWith(currentPhoto);
    expect(submissionResult.setError).toHaveBeenCalledWith("Foto gagal disiapkan.");
  });

  it("disables editable fields while saving and renders a failed submission alert", () => {
    submissionResult.state = "saving";
    const { rerender } = render(<SiteManagerReportForm type="URGENT" />);
    expect(screen.getByRole("status")).toHaveTextContent("Menyimpan laporan…");
    expect(screen.getByLabelText("Area ID")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Konfirmasi" })).toBeDisabled();

    submissionResult.state = "failed";
    submissionResult.error = "Server menolak laporan.";
    rerender(<SiteManagerReportForm type="URGENT" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Server menolak laporan.");
    expect(screen.getByLabelText("Area ID")).toBeEnabled();
  });

  it("shows the recovery overlay for uncertain delivery and allows reconciliation", async () => {
    submissionResult.state = "unknown";
    submissionResult.error = "Status belum diketahui.";
    draftResult.uncertain = true;
    render(<SiteManagerReportForm type="URGENT" />);
    expect(screen.getByTestId("transfer-overlay")).toHaveAttribute("data-state", "unknown");
    expect(screen.getAllByRole("alert")).toHaveLength(2);
    expect(screen.getAllByRole("alert").map(alert => alert.textContent)).toEqual([
      "Status belum diketahui.",
      "Status belum diketahui.",
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Periksa hasil pengiriman" }));
    expect(draftResult.setUncertain).toHaveBeenCalledWith(false);
    expect(submissionResult.reconcile).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Periksa status transfer" }));
    await waitFor(() => expect(submissionResult.reconcile).toHaveBeenCalledTimes(2));
  });

  it("retries urgent bootstrap errors and disables confirmation while context is fetching", () => {
    bootstrapResult.isError = true;
    contextResult.isFetching = true;
    render(<SiteManagerReportForm type="URGENT" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Daftar area gagal dimuat.");
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(bootstrapResult.refetch).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Konfirmasi" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Pilih proyek dan area di atas untuk melanjutkan.");
  });

  it("shows the loading fallback when there is no authenticated user or the draft is not ready", () => {
    useAuthStore.getState().clearSession(false);
    const unauthenticated = render(<SiteManagerReportForm type="URGENT" />);
    expect(screen.getByTestId("form-loading")).toBeInTheDocument();
    unauthenticated.unmount();

    useAuthStore.getState().setSession({ user });
    draftResult.ready = false;
    render(<SiteManagerReportForm type="URGENT" />);
    expect(screen.getByTestId("form-loading")).toBeInTheDocument();
  });

  it("renders routine context as locked and keys the hook by week start", () => {
    render(<SiteManagerReportForm type="WEEKLY" areaId={areaId} weekStart="2026-06-15" />);

    expect(screen.getByRole("heading", { name: "Laporan Rutin" })).toBeInTheDocument();
    expect(screen.getByTestId("report-context")).toHaveAttribute("data-urgent", "false");
    expect(screen.getByTestId("report-context")).toHaveAttribute("data-locked", "true");
    expect(screen.queryByLabelText("Tanggal kejadian laporan mendesak")).not.toBeInTheDocument();
    expect(hooks.context).toHaveBeenCalledWith({ type: "WEEKLY", areaId, weekStart: "2026-06-15" });
  });

  it("shows a restored draft notice and the upload progress state", () => {
    draftResult.notice = "Draft sebelumnya dipulihkan.";
    submissionResult.state = "uploading";
    render(<SiteManagerReportForm type="URGENT" />);

    expect(screen.getByText("Draft sebelumnya dipulihkan.")).toBeInTheDocument();
    expect(screen.getByText(/Mengunggah foto/)).toBeInTheDocument();
    expect(screen.getByLabelText("Area ID")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Konfirmasi" })).toBeDisabled();
  });

  it("ignores form submit events while upload state is busy or uncertain", () => {
    submissionResult.state = "uploading";
    const busy = render(<SiteManagerReportForm type="URGENT" />);
    fireEvent.submit(document.querySelector("form") as HTMLFormElement);
    expect(submissionResult.setError).not.toHaveBeenCalled();
    busy.unmount();

    submissionResult.state = "unknown";
    draftResult.uncertain = true;
    render(<SiteManagerReportForm type="URGENT" />);
    fireEvent.submit(document.querySelector("form") as HTMLFormElement);
    expect(submissionResult.setError).not.toHaveBeenCalled();
  });

  it("cancels an open report after exit confirmation with the active upload session state", async () => {
    draftResult.sessionStarted = true;
    render(<SiteManagerReportForm type="URGENT" />);

    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    fireEvent.click(await screen.findByRole("button", { name: "Konfirmasi keluar" }));

    await waitFor(() => expect(submissionResult.cancel).toHaveBeenCalledWith(true, release));
    expect(hooks.closeOverlay).toHaveBeenCalled();
  });

  it("keeps transfer visible until an in-flight send settles after cancellation", async () => {
    let finishSubmit: (() => void) | undefined;
    let finishCancel: (() => void) | undefined;
    submissionResult.submit.mockImplementationOnce(() => new Promise<undefined>(resolve => { finishSubmit = () => resolve(undefined); }));
    submissionResult.cancel.mockImplementationOnce(() => new Promise<undefined>(resolve => { finishCancel = () => resolve(undefined); }));
    render(<SiteManagerReportForm type="URGENT" />);
    fillValidForm();
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi" }));
    fireEvent.click(await screen.findByRole("button", { name: "Kirim Laporan" }));
    expect(await screen.findByTestId("transfer-overlay")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Batalkan transfer" }));
    fireEvent.click(await screen.findByRole("button", { name: "Konfirmasi keluar" }));
    await waitFor(() => expect(submissionResult.cancel).toHaveBeenCalledOnce());

    finishSubmit?.();
    await waitFor(() => expect(screen.getByTestId("transfer-overlay")).toBeInTheDocument());
    finishCancel?.();
    await waitFor(() => expect(screen.queryByTestId("transfer-overlay")).not.toBeInTheDocument());
  });

  it("opens exit confirmation from the browser exit guard for an idle form", () => {
    render(<SiteManagerReportForm type="URGENT" />);
    const beforeLeave = hooks.formExit.mock.calls.at(-1)?.[1] as (() => void) | undefined;

    act(() => beforeLeave?.());

    expect(screen.getByTestId("confirmation")).toHaveAttribute("data-mode", "exit");
  });

  it("keeps the browser exit guard closed during saving and uncertain states", () => {
    submissionResult.state = "saving";
    const saving = render(<SiteManagerReportForm type="URGENT" />);
    const savingGuard = hooks.formExit.mock.calls.at(-1)?.[1] as (() => void) | undefined;
    act(() => savingGuard?.());
    expect(screen.getByTestId("confirmation")).toHaveAttribute("data-mode", "closed");
    saving.unmount();

    submissionResult.state = "unknown";
    draftResult.uncertain = true;
    render(<SiteManagerReportForm type="URGENT" />);
    const unknownGuard = hooks.formExit.mock.calls.at(-1)?.[1] as (() => void) | undefined;
    act(() => unknownGuard?.());
    expect(screen.getByTestId("confirmation")).toHaveAttribute("data-mode", "closed");
  });

  it("uses the browser exit guard to navigate after a submitted report", async () => {
    submissionResult.state = "submitted";
    submissionResult.submitted = { id: "report-1", at: "2026-06-18T12:00:00.000Z" };
    render(<SiteManagerReportForm type="URGENT" />);
    const beforeLeave = hooks.formExit.mock.calls.at(-1)?.[1] as (() => void) | undefined;

    act(() => beforeLeave?.());

    await waitFor(() => expect(submissionResult.navigateAfterSuccess).toHaveBeenCalledOnce());
    expect(hooks.closeOverlay).toHaveBeenCalledOnce();
    expect(release).toHaveBeenCalledOnce();
  });

  it("dismisses exit confirmation instead of cancelling while the submission is saving", async () => {
    submissionResult.state = "saving";
    render(<SiteManagerReportForm type="URGENT" />);

    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    fireEvent.click(await screen.findByRole("button", { name: "Konfirmasi keluar" }));

    await waitFor(() => expect(screen.getByTestId("confirmation")).toHaveAttribute("data-mode", "closed"));
    expect(submissionResult.cancel).not.toHaveBeenCalled();
  });

  it("deduplicates repeated confirmation dismissals while overlay close is pending", async () => {
    let resolveClose: (() => void) | undefined;
    hooks.closeOverlay.mockReturnValue(new Promise<undefined>(resolve => { resolveClose = () => resolve(undefined); }));
    render(<SiteManagerReportForm type="URGENT" />);
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    fireEvent.click(await screen.findByRole("button", { name: "Tutup konfirmasi" }));
    fireEvent.click(screen.getByRole("button", { name: "Tutup konfirmasi" }));

    expect(hooks.closeOverlay).toHaveBeenCalledOnce();
    resolveClose?.();
    await waitFor(() => expect(screen.getByTestId("confirmation")).toHaveAttribute("data-mode", "closed"));
  });

  it("reconciles an uncertain delivery from the exit confirmation", async () => {
    submissionResult.state = "unknown";
    draftResult.uncertain = true;
    render(<SiteManagerReportForm type="URGENT" />);

    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    fireEvent.click(await screen.findByRole("button", { name: "Konfirmasi keluar" }));

    await waitFor(() => expect(submissionResult.reconcile).toHaveBeenCalledOnce());
    expect(draftResult.setUncertain).toHaveBeenCalledWith(false);
    expect(submissionResult.cancel).not.toHaveBeenCalled();
  });

  it("opens exit confirmation from the overlay cancel action and supports dismissing it", async () => {
    submissionResult.state = "unknown";
    draftResult.uncertain = true;
    render(<SiteManagerReportForm type="URGENT" />);
    fireEvent.click(screen.getByRole("button", { name: "Batalkan transfer" }));

    expect(await screen.findByRole("button", { name: "Konfirmasi keluar" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tutup konfirmasi" }));

    await waitFor(() => expect(screen.getByTestId("confirmation")).toHaveAttribute("data-mode", "closed"));
    expect(submissionResult.cancel).not.toHaveBeenCalled();
  });

  it("ignores repeated reconciliation checks while the first check is pending", async () => {
    submissionResult.state = "unknown";
    let resolveReconcile: (() => void) | undefined;
    submissionResult.reconcile.mockImplementationOnce(() => new Promise<undefined>(resolve => { resolveReconcile = () => resolve(undefined); }));
    render(<SiteManagerReportForm type="URGENT" />);

    fireEvent.click(screen.getByRole("button", { name: "Periksa status transfer" }));
    fireEvent.click(screen.getByRole("button", { name: "Memeriksa status…" }));
    expect(submissionResult.reconcile).toHaveBeenCalledOnce();
    resolveReconcile?.();
    await waitFor(() => expect(screen.getByRole("button", { name: "Periksa status transfer" })).toBeInTheDocument());
  });

  it("ignores transfer close without a submitted report and deduplicates close while navigating", async () => {
    submissionResult.state = "unknown";
    const first = render(<SiteManagerReportForm type="URGENT" />);
    fireEvent.click(screen.getByRole("button", { name: "Tutup transfer" }));
    expect(hooks.closeOverlay).not.toHaveBeenCalled();
    expect(submissionResult.navigateAfterSuccess).not.toHaveBeenCalled();
    first.unmount();

    submissionResult.state = "submitted";
    submissionResult.submitted = { id: "report-1", at: "2026-06-18T12:00:00.000Z" };
    let resolveClose: (() => void) | undefined;
    const pendingClose = new Promise<void>(resolve => { resolveClose = resolve; });
    hooks.closeOverlay.mockReturnValue(pendingClose);
    render(<SiteManagerReportForm type="URGENT" />);
    fireEvent.click(screen.getByRole("button", { name: "Tutup transfer" }));
    fireEvent.click(screen.getByRole("button", { name: "Tutup transfer" }));
    expect(hooks.closeOverlay).toHaveBeenCalledOnce();
    resolveClose?.();
    await waitFor(() => expect(submissionResult.navigateAfterSuccess).toHaveBeenCalledOnce());
  });

  it("navigates after a submitted report is closed from the transfer overlay", async () => {
    submissionResult.state = "submitted";
    submissionResult.submitted = { id: "report-1", at: "2026-06-18T12:00:00.000Z" };
    render(<SiteManagerReportForm type="URGENT" />);

    fireEvent.click(screen.getByRole("button", { name: "Tutup transfer" }));

    await waitFor(() => expect(submissionResult.navigateAfterSuccess).toHaveBeenCalledOnce());
    expect(hooks.closeOverlay).toHaveBeenCalledOnce();
    expect(release).toHaveBeenCalled();
  });
});
