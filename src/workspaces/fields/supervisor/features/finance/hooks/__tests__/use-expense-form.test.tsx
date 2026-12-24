// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/api/api-error";
import type { ExpenseContext } from "../../types/expense-context.types";
import { toast } from "sonner";
import { useExpenseForm } from "../use-expense-form";

const mocks = vi.hoisted(() => ({
  generation: 1,
  authSignal: null as AbortSignal | null,
  mutation: { isPending: false, mutateAsync: vi.fn() },
  proofEditor: { items: [] as Array<Record<string, unknown>>, status: "empty" as "empty" | "preparing" | "ready" | "failed" },
  exit: { leave: vi.fn(), exitTarget: null, cancelExit: vi.fn(), confirmExit: vi.fn() },
  assertPrepared: vi.fn(), isUncertain: vi.fn(), submit: vi.fn(),
  uploadFile: vi.fn(), proofName: vi.fn(), toast: { error: vi.fn() },
}));
vi.mock("@/core/auth/auth-lifecycle", () => ({ getAuthGeneration: () => mocks.generation, getAuthSignal: () => mocks.authSignal }));
vi.mock("@/core/api/upload.api", () => ({ uploadApi: { uploadFile: mocks.uploadFile } }));
vi.mock("sonner", () => ({ toast: mocks.toast }));
vi.mock("@/workspaces/fields/supervisor/features/finance/hooks/expense.hooks", () => ({ useCreateExpenseMutation: () => mocks.mutation }));
vi.mock("@/workspaces/fields/supervisor/features/finance/hooks/use-expense-proof", () => ({ useExpenseProof: () => mocks.proofEditor }));
vi.mock("@/workspaces/fields/supervisor/features/finance/hooks/use-expense-exit-guard", () => ({ useExpenseExitGuard: vi.fn(() => mocks.exit) }));
vi.mock("@/workspaces/fields/supervisor/features/finance/lib/prepare-expense-proof", () => ({ assertPreparedExpenseProof: mocks.assertPrepared }));
vi.mock("@/workspaces/fields/supervisor/features/finance/lib/expense-save-outcome", () => ({ isExpenseSaveUncertain: mocks.isUncertain }));
vi.mock("@/workspaces/fields/supervisor/features/finance/lib/expense-submission", () => ({ submitExpenseWithProof: mocks.submit }));
vi.mock("@/workspaces/fields/supervisor/features/finance/lib/expense.utils", () => ({ todayJakarta: () => "2026-12-22", mondayOf: () => "2026-12-21" }));
vi.mock("@/workspaces/fields/supervisor/features/finance/lib/expense-proof-file-name", () => ({ expenseProofFileName: mocks.proofName }));

const active: NonNullable<ExpenseContext["active"]> = {
  project: { id: "project-1", code: "P-1", name: "Project" },
  area: { id: "area-1", code: "A-1", name: "North" },
  startsOn: "2026-01-01", endsOn: null,
};
const file = new File([new Uint8Array([1, 2, 3])], "proof.jpg", { type: "image/jpeg" });
const input = { category: "MEAL" as const, expenseDate: "2026-12-22", amount: "5000", description: "Lunch for crew" };

function setPreparedProofs(files: File[] = [file]) {
  mocks.proofEditor = {
    status: "ready",
    items: files.map((item, index) => ({ id: `proof-${index + 1}`, name: item.name, status: "ready", prepared: { file: item, originalBytes: item.size }, error: null, url: `blob:${item.name}` })),
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.generation = 1;
  mocks.authSignal = new AbortController().signal;
  mocks.mutation.isPending = false;
  mocks.proofEditor = { items: [], status: "empty" };
  mocks.exit = { leave: vi.fn(), exitTarget: null, cancelExit: vi.fn(), confirmExit: vi.fn() };
  mocks.mutation.mutateAsync.mockResolvedValue({ id: "expense-1" });
  mocks.assertPrepared.mockImplementation(() => undefined);
  mocks.isUncertain.mockReturnValue(false);
  mocks.uploadFile.mockImplementation(async (_target: unknown, _file: File, _type: string, onProgress?: (percent: number) => void) => {
    onProgress?.(55);
    return { storedFileId: "stored-proof-1" };
  });
  mocks.proofName.mockReturnValue("expense-proof.jpg");
  mocks.submit.mockImplementation(async (options: {
    proof: File; proofs: File[]; areaId: string; values: typeof input; onUploaded: (value: unknown) => void;
    onPhase: (phase: string) => void; upload: (id: string, file: File, index: number) => Promise<{ storedFileId: string }>;
    save: (payload: Record<string, unknown>) => Promise<unknown>;
  }) => {
    options.onPhase("uploading");
    const receipt = await options.upload("expense-1", options.proof, 0);
    options.onUploaded({ file: options.proof, date: options.values.expenseDate, areaId: options.areaId, expenseId: "expense-1", storedFileId: receipt.storedFileId, sourceFiles: options.proofs });
    options.onPhase("saving");
    await options.save({ expenseId: "expense-1", areaId: options.areaId, category: options.values.category, expenseDate: options.values.expenseDate, amount: Number(options.values.amount), description: options.values.description, proofStoredFileId: receipt.storedFileId });
  });
});

describe("useExpenseForm", () => {
  it("sets form defaults and derives proof, pending, and exit-guard state", () => {
    const { result } = renderHook(() => useExpenseForm(active));
    expect(result.current.form.getValues()).toEqual({ category: "MEAL", expenseDate: "2026-12-22", amount: "", description: "" });
    expect(result.current.phase).toBe("idle");
    expect(result.current.isPending).toBe(false);
    expect(result.current.proofEditor).toBe(mocks.proofEditor);
    expect(mocks.exit.leave).not.toHaveBeenCalled();
  });

  it("requires an active assignment and prepared proof before reviewing", async () => {
    const { result: noAssignment } = renderHook(() => useExpenseForm(null));
    act(() => noAssignment.current.form.reset(input));
    await act(async () => { await noAssignment.current.onSubmit(); });
    expect(toast.error).toHaveBeenCalledWith("Penugasan aktif dan bukti foto diperlukan.");
    expect(noAssignment.current.reviewValues).toBeNull();

    setPreparedProofs();
    const { result: unprepared } = renderHook(() => useExpenseForm(active));
    mocks.assertPrepared.mockImplementationOnce(() => { throw new Error("Foto belum siap"); });
    act(() => unprepared.current.form.reset(input));
    await act(async () => { await unprepared.current.onSubmit(); });
    expect(toast.error).toHaveBeenCalledWith("Foto belum siap");
    expect(unprepared.current.reviewValues).toBeNull();
  });

  it("rejects dates outside the active assignment and records a form error", async () => {
    setPreparedProofs();
    const assignment = { ...active, startsOn: "2026-06-01", endsOn: "2026-12-01" };
    const { result } = renderHook(() => useExpenseForm(assignment));
    act(() => result.current.form.reset({ ...input, expenseDate: "2026-12-02" }));
    await act(async () => { await result.current.onSubmit(); });
    expect(result.current.form.getFieldState("expenseDate").error?.message).toContain("Tanggal harus berada");
    expect(result.current.reviewValues).toBeNull();
    expect(mocks.submit).not.toHaveBeenCalled();
  });

  it("stores valid review values and lets the user cancel before upload starts", async () => {
    setPreparedProofs();
    const { result } = renderHook(() => useExpenseForm(active));
    act(() => result.current.form.reset(input));
    await act(async () => { await result.current.onSubmit(); });
    expect(result.current.reviewValues).toEqual(input);
    expect(result.current.phase).toBe("idle");
    expect(result.current.submissionError).toBeNull();
    act(() => result.current.cancelReview());
    expect(result.current.reviewValues).toBeNull();
    expect(result.current.phase).toBe("idle");
  });

  it("uploads proof, updates progress and saves normalized expense data", async () => {
    setPreparedProofs();
    const { result } = renderHook(() => useExpenseForm(active));
    act(() => result.current.form.reset(input));
    await act(async () => { await result.current.onSubmit(); });
    await act(async () => { await result.current.confirmSubmission(); });
    expect(mocks.assertPrepared).toHaveBeenCalledWith(file, 0, [file]);
    expect(mocks.submit).toHaveBeenCalledWith(expect.objectContaining({ proof: file, proofs: [file], areaId: "area-1", values: input }));
    expect(mocks.uploadFile).toHaveBeenCalledWith(
      { purpose: "expense-proof", projectId: "project-1", areaId: "area-1", expenseId: "expense-1", expenseDate: "2026-12-22" },
      file, "image/jpeg", expect.any(Function), "expense-proof.jpg", undefined, expect.any(AbortSignal),
    );
    expect(mocks.mutation.mutateAsync).toHaveBeenCalledWith(expect.objectContaining({ expenseId: "expense-1", amount: 5000, proofStoredFileId: "stored-proof-1", signal: expect.any(AbortSignal) }));
    expect(result.current.phase).toBe("success");
    expect(result.current.progress).toBeNull();
    expect(result.current.isPending).toBe(true);
  });

  it("ignores confirmation when review state or a ready proof is missing", async () => {
    const { result, rerender } = renderHook(() => useExpenseForm(active));
    await act(async () => { await result.current.confirmSubmission(); });
    expect(mocks.submit).not.toHaveBeenCalled();

    setPreparedProofs();
    rerender();
    act(() => result.current.form.reset(input));
    await act(async () => { await result.current.onSubmit(); });
    mocks.proofEditor = { items: [], status: "empty" };
    rerender();
    await act(async () => { await result.current.confirmSubmission(); });

    expect(result.current.reviewValues).toEqual(input);
    expect(mocks.submit).not.toHaveBeenCalled();
  });

  it("reports upload failure and records uncertain save outcomes", async () => {
    setPreparedProofs();
    const { result } = renderHook(() => useExpenseForm(active));
    act(() => result.current.form.reset(input));
    await act(async () => { await result.current.onSubmit(); });
    mocks.submit.mockRejectedValueOnce(new Error("Upload gagal"));
    await act(async () => { await result.current.confirmSubmission(); });
    expect(result.current.phase).toBe("failed");
    expect(result.current.submissionError).toBe("Upload gagal");
    expect(result.current.saveUncertain).toBe(false);
    expect(result.current.progress).toBeNull();

    await act(async () => { await result.current.confirmSubmission(); });
    expect(mocks.isUncertain).toHaveBeenCalledWith(false, expect.any(Error));
  });

  it("marks a save-phase network error as uncertain and prevents canceling while busy", async () => {
    setPreparedProofs();
    const { result } = renderHook(() => useExpenseForm(active));
    act(() => result.current.form.reset(input));
    await act(async () => { await result.current.onSubmit(); });
    mocks.submit.mockImplementationOnce(async options => {
      options.onPhase("saving");
      throw new ApiError("NETWORK_ERROR", "Koneksi terputus", 0);
    });
    mocks.isUncertain.mockReturnValueOnce(true);
    await act(async () => { await result.current.confirmSubmission(); });
    expect(result.current.phase).toBe("failed");
    expect(result.current.submissionError).toBe("Koneksi terputus");
    expect(result.current.saveUncertain).toBe(true);

    mocks.submit.mockImplementationOnce(async () => new Promise(() => {}));
    let pending: Promise<void> | undefined;
    act(() => { pending = result.current.confirmSubmission(); });
    await act(async () => { await Promise.resolve(); });
    expect(result.current.phase).toBe("uploading");
    expect(result.current.isPending).toBe(true);
    act(() => result.current.cancelReview());
    expect(result.current.reviewValues).toEqual(input);
    // The deferred submission is deliberately left pending to exercise the busy guard.
    void pending;
  });
});
