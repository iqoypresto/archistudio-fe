// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ExpenseExitDialog } from "../ExpenseExitDialog";
import { ExpenseSubmissionDialog } from "../ExpenseSubmissionDialog";
import { ExpenseProofHelp } from "../ExpenseProofHelp";
import type { ExpenseSubmissionPhase } from "../../types/expense.types";
vi.mock("../ExpenseWritingIndicator", () => ({ ExpenseWritingIndicator: () => <span>Writing indicator</span> }));
const values = { category: "MEAL" as const, expenseDate: "2026-01-01", amount: "10000", description: "Makan tim" };
const active = { project: { id: "p", code: "P", name: "Tower" }, area: { id: "a", code: "A", name: "Lobby" }, startsOn: "2026-01-01", endsOn: null };
describe("Expense confirmation dialogs", () => {
  it("lets the user continue editing or leave unsaved work", () => {
    const cancel = vi.fn(), leave = vi.fn();
    const view = render(<ExpenseExitDialog open={false} onCancel={cancel} onLeave={leave} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    view.rerender(<ExpenseExitDialog open onCancel={cancel} onLeave={leave} />);
    fireEvent.click(screen.getByRole("button", { name: "Lanjut mengisi" }));
    expect(cancel).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Keluar tanpa menyimpan" }));
    expect(leave).toHaveBeenCalledOnce();
  });
  it("routes an external close through the cancel action", () => {
    const cancel = vi.fn();
    render(<ExpenseExitDialog open onCancel={cancel} onLeave={() => {}} />);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(cancel).toHaveBeenCalledOnce();
  });
  it("reviews values and forwards confirm/cancel actions", () => {
    const cancel = vi.fn(), confirm = vi.fn();
    render(<ExpenseSubmissionDialog values={values} active={active} phase="idle" progress={null} error={null} onCancel={cancel} onConfirm={confirm} photoCount={3} />);
    expect(screen.getByRole("heading", { name: "Simpan pengeluaran ini?" })).toBeVisible();
    expect(screen.getByText(/mengunggah 3 foto bukti/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Unggah & Simpan" }));
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(confirm).toHaveBeenCalledOnce(); expect(cancel).toHaveBeenCalledOnce();
  });
  it("cancels an idle review when dismissed externally", () => {
    const cancel = vi.fn();
    render(<ExpenseSubmissionDialog values={values} active={active} phase="idle" progress={null} error={null} onCancel={cancel} onConfirm={() => {}} />);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(cancel).toHaveBeenCalledOnce();
  });
  it.each([
    ["uploading", null, "Mengunggah bukti 0%"],
    ["uploading", 50, "Mengunggah bukti 50%"],
    ["uploading", 100, "Memeriksa bukti di server…"],
    ["saving", null, "Memastikan catatan tersimpan di server…"],
    ["success", null, "Membuka riwayat pengeluaran…"],
  ] as const)("announces %s progress %s", (phase, progress, message) => {
    render(<ExpenseSubmissionDialog values={values} active={active} phase={phase as ExpenseSubmissionPhase} progress={progress} error={null} onCancel={() => {}} onConfirm={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent(message);
    expect(screen.queryByRole("button", { name: "Unggah & Simpan" })).not.toBeInTheDocument();
    if (phase === "uploading") expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", String(progress ?? 0));
  });
  it.each([false, true])("offers retry for an uncertain=%s failure", saveUncertain => {
    const cancel = vi.fn(), confirm = vi.fn();
    render(<ExpenseSubmissionDialog values={values} active={null} phase="failed" progress={null} error="Connection lost" saveUncertain={saveUncertain} onCancel={cancel} onConfirm={confirm} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Connection lost");
    expect(screen.getByRole("heading")).toHaveTextContent(saveUncertain ? "Penyimpanan Belum Dapat Dipastikan" : "Pengeluaran Belum Tersimpan");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    fireEvent.click(screen.getByRole("button", { name: "Kembali ke Form" }));
    expect(confirm).toHaveBeenCalledOnce(); expect(cancel).toHaveBeenCalledOnce();
  });
  it.each(["uploading", "saving", "success"] as const)("blocks external dismissal during %s", phase => {
    const cancel = vi.fn();
    render(<ExpenseSubmissionDialog values={values} active={active} phase={phase} progress={null} error={null} onCancel={cancel} onConfirm={() => {}} />);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(cancel).not.toHaveBeenCalled();
  });
  it("opens accessible proof requirements", () => {
    render(<ExpenseProofHelp />);
    fireEvent.click(screen.getByRole("button", { name: "Ketentuan foto" }));
    expect(screen.getByRole("dialog")).toHaveAccessibleName("Ketentuan bukti foto");
    expect(screen.getByText(/Maksimal 10 foto/)).toBeVisible();
    expect(screen.getByText(/Ukuran hasil maksimal 5 MiB/)).toBeVisible();
  });
});
