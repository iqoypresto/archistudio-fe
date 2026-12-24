// @vitest-environment jsdom
import { useEffect, type FormEvent, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ExpenseFormCard } from "../ExpenseFormCard";
import { ExpenseProofPicker } from "../ExpenseProofPicker";
import type { useExpenseForm } from "../../hooks/use-expense-form";
import type { useExpenseProof, ExpenseProofItem } from "../../hooks/use-expense-proof";
import type { ExpenseFormValues } from "../../schemas/expense.schema";
vi.mock("../ExpenseSubmissionDialog", () => ({ ExpenseSubmissionDialog: ({ onConfirm }: { onConfirm: () => void }) => <button type="button" onClick={onConfirm}>Confirm review</button> }));
vi.mock("../ExpenseExitDialog", () => ({ ExpenseExitDialog: () => null }));
vi.mock("@/shared/components/ui/select", () => ({
  Select: ({ value, onValueChange, children }: { value: string; onValueChange: (value: string | null) => void; children: ReactNode }) => (
    <div data-testid="category-select" data-value={value}>
      <button type="button" onClick={() => onValueChange(null)}>Clear category</button>
      <button type="button" onClick={() => onValueChange("TRANSPORT_FUEL")}>Choose category</button>
      {children}
    </div>
  ),
  SelectTrigger: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  SelectValue: ({ children }: { children: ReactNode }) => <span>{children}</span>,
  SelectContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  SelectItem: ({ children }: { children: ReactNode }) => <span>{children}</span>,
}));
vi.mock("@/workspaces/fields/supervisor/components/SupervisorPhotoViewer", () => ({ SupervisorPhotoViewer: ({ activeIndex, onIndexChange }: { activeIndex: number | null; onIndexChange: (value: number | null) => void }) => activeIndex !== null && <div role="dialog"><button onClick={() => onIndexChange(null)}>Close viewer</button></div> }));
const active = { project: { id: "p", code: "P", name: "Tower" }, area: { id: "a", code: "A", name: "Lobby" }, startsOn: "2026-01-01", endsOn: "2026-01-31" };
function proof(items: ExpenseProofItem[] = []) {
  return { items, status: items.length ? "ready" : "empty", error: null, selectFiles: vi.fn().mockResolvedValue(undefined), remove: vi.fn() } as ReturnType<typeof useExpenseProof>;
}
describe("Expense form and proof selection", () => {
  it("keeps the current category when the select emits null and accepts a real choice", () => {
    const proofEditor = proof([{ id: "ready", name: "proof.png", status: "ready", prepared: null, url: "blob:proof", error: null }]);
    function Harness() {
      const form = useForm<ExpenseFormValues>({ defaultValues: { category: "MEAL", expenseDate: "2026-01-05", amount: "100", description: "Makan" } });
      const editor = { form, proofEditor, isPending: false, progress: null, onSubmit: vi.fn(), reviewValues: null, phase: "idle", submissionError: null, saveUncertain: false, cancelReview: vi.fn(), confirmSubmission: vi.fn(), exit: { exitTarget: null, cancelExit: vi.fn(), confirmExit: vi.fn() } } as unknown as ReturnType<typeof useExpenseForm>;
      return <ExpenseFormCard active={active} editor={editor} />;
    }
    render(<Harness />);

    const select = screen.getByTestId("category-select");
    expect(select).toHaveAttribute("data-value", "MEAL");
    fireEvent.click(screen.getByRole("button", { name: "Clear category" }));
    expect(select).toHaveAttribute("data-value", "MEAL");
    fireEvent.click(screen.getByRole("button", { name: "Choose category" }));
    expect(select).toHaveAttribute("data-value", "TRANSPORT_FUEL");
  });

  it("submits form actions, exposes validation errors and locks pending fields", () => {
    const submit = vi.fn((event: FormEvent) => event.preventDefault()), confirm = vi.fn();
    const proofEditor = proof();
    function Harness({ pending = false }: { pending?: boolean }) {
      const form = useForm<ExpenseFormValues>({ defaultValues: { category: "MEAL", expenseDate: "2026-01-05", amount: "100", description: "Makan" } });
      useEffect(() => { form.setError("description", { message: "Description invalid" }); }, [form]);
      const editor = { form, proofEditor, isPending: pending, progress: null, onSubmit: submit, reviewValues: null, phase: "idle", submissionError: null, saveUncertain: false, cancelReview: vi.fn(), confirmSubmission: confirm, exit: { exitTarget: null, cancelExit: vi.fn(), confirmExit: vi.fn() } } as unknown as ReturnType<typeof useExpenseForm>;
      return <ExpenseFormCard active={active} editor={editor} />;
    }
    const view = render(<Harness />);
    expect(screen.getByRole("alert")).toHaveTextContent("Description invalid");
    expect(screen.getByRole("button", { name: "Tinjau & Simpan" })).toBeDisabled();
    proofEditor.status = "ready"; view.rerender(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Tinjau & Simpan" })); expect(submit).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Confirm review" })); expect(confirm).toHaveBeenCalledOnce();
    view.rerender(<Harness pending />);
    expect(screen.getByRole("button", { name: "Menyimpan…" })).toBeDisabled();
    expect(screen.getByLabelText("Keterangan")).toBeDisabled();
  });
  it("forwards files and cancellation from the proof chooser", () => {
    const editor = proof();
    const view = render(<ExpenseProofPicker editor={editor} disabled={false} expenseDate="2026-01-05" />);
    const input = view.container.querySelector<HTMLInputElement>('input[type="file"]')!;
    const file = new File(["image"], "proof.png", { type: "image/png" });
    fireEvent.change(input, { target: { files: [file] } });
    expect(editor.selectFiles).toHaveBeenCalledWith([file]); expect(input.value).toBe("");
    fireEvent.change(input, { target: { files: null } }); expect(editor.selectFiles).toHaveBeenLastCalledWith([]);
  });
  it("shows preparing, failed and ready proofs with preview and remove actions", () => {
    const file = new File(["png"], "proof.png", { type: "image/png" });
    const items: ExpenseProofItem[] = [
      { id: "prep", name: "pending.png", status: "preparing", prepared: null, url: null, error: null },
      { id: "bad", name: "bad.png", status: "failed", prepared: null, url: null, error: "Invalid image" },
      { id: "ready", name: "proof.png", status: "ready", prepared: { file, originalBytes: 100 }, url: "blob:proof", error: null },
    ];
    const editor = proof(items);
    render(<ExpenseProofPicker editor={editor} disabled={false} expenseDate="2026-01-05" />);
    expect(screen.getByText("Menyiapkan foto…")).toBeVisible(); expect(screen.getByRole("alert")).toHaveTextContent("Invalid image");
    expect(screen.getByText("Siap diunggah")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Periksa Foto" })); expect(screen.getByRole("dialog")).toBeVisible();
    fireEvent.click(screen.getByText("Close viewer"));
    fireEvent.click(screen.getByRole("button", { name: "Hapus proof.png" })); expect(editor.remove).toHaveBeenCalledWith("ready");
  });
});
