// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/api/api-error";
import { SupervisorFinancePage } from "../SupervisorFinancePage";
import { SupervisorExpenseNewPage } from "../SupervisorExpenseNewPage";
import { SupervisorExpenseDetailPage } from "../SupervisorExpenseDetailPage";
import type { ExpenseContext } from "../../types/expense-context.types";
vi.mock("@/workspaces/fields/supervisor/shell/SupervisorMainMenu", () => ({ SupervisorMainMenu: () => null }));
const state = vi.hoisted(() => ({
  context: { data: undefined as ExpenseContext | undefined, isLoading: false, isError: false, error: null as unknown, refetch: vi.fn() },
  detail: { data: undefined as unknown, isLoading: false, isError: false, error: null as unknown, refetch: vi.fn() },
  areaId: "", setArea: vi.fn(), form: vi.fn(),
}));
vi.mock("../../hooks/expense.hooks", () => ({ useExpenseContextQuery: () => state.context, useExpenseDetailQuery: () => state.detail }));
vi.mock("../../hooks/use-expense-navigation", () => ({ useExpenseNavigation: () => ({ areaId: state.areaId, weekStart: "2026-01-05", page: 1, setArea: state.setArea }) }));
vi.mock("../../hooks/use-expense-form", () => ({ useExpenseForm: (active: unknown) => { state.form(active); return {}; } }));
vi.mock("../ExpenseFormCard", () => ({ ExpenseFormCard: () => <div>Expense editor</div> }));
vi.mock("../ExpenseSummaryAndHistory", () => ({ ExpenseSummaryAndHistory: ({ canCreate }: { canCreate: boolean }) => <div>{canCreate ? "Active summary" : "Historical summary"}</div> }));
vi.mock("@/shared/components/files/StoredFileImage", () => ({ StoredFileImage: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));
vi.mock("@/workspaces/fields/supervisor/components/SupervisorPhotoViewer", () => ({ SupervisorPhotoViewer: ({ activeIndex, onIndexChange }: { activeIndex: number | null; onIndexChange: (index: number | null) => void }) => activeIndex !== null && <div role="dialog">Photo {activeIndex + 1}<button onClick={() => onIndexChange(null)}>Close photo</button></div> }));
const active = { project: { id: "p", code: "P", name: "Tower" }, area: { id: "a", code: "A", name: "Lobby" }, startsOn: "2026-01-01", endsOn: null };
const expense = { id: "e", category: "MEAL", expenseDate: "2026-01-05", amount: "10000", description: "Makan tim", project: active.project, area: active.area, supervisor: { id: "u", name: "Budi" }, proofStoredFileId: "f", proofContentPath: "/f" };
describe("Supervisor finance pages", () => {
  beforeEach(() => {
    state.areaId = "";
    Object.assign(state.context, { data: undefined, isLoading: false, isError: false, error: null });
    Object.assign(state.detail, { data: undefined, isLoading: false, isError: false, error: null });
  });
  it("permits new entries only with an active assignment and exposes retry", () => {
    state.context.data = { active: null, history: [] };
    const view = render(<SupervisorExpenseNewPage />);
    expect(screen.getByText("Tidak ada penugasan aktif")).toBeVisible();
    state.context.data = { active: null, history: [], preparing: active };
    view.rerender(<SupervisorExpenseNewPage />);
    expect(screen.getByText("Proyek masih berstatus Persiapan")).toBeVisible();
    expect(screen.getByText(/Proyek Tower masih berstatus Persiapan/)).toBeVisible();
    state.context.data = { active, history: [] };
    view.rerender(<SupervisorExpenseNewPage />);
    expect(screen.getByText("Expense editor")).toBeVisible(); expect(state.form).toHaveBeenCalledWith(active);
    Object.assign(state.context, { data: undefined, isError: true, error: new Error("Offline") });
    view.rerender(<SupervisorExpenseNewPage />);
    fireEvent.click(screen.getByRole("button", { name: /coba/i })); expect(state.context.refetch).toHaveBeenCalledOnce();
  });
  it("shows active, historical, preparing and empty contexts", () => {
    state.context.data = { active, history: [] };
    const view = render(<SupervisorFinancePage />);
    expect(screen.getByText("Active summary")).toBeVisible();
    state.context.data = { active: null, history: [], preparing: active };
    view.rerender(<SupervisorFinancePage />);
    expect(screen.getByRole("status")).toHaveTextContent("Proyek Tower masih berstatus Persiapan.");
    expect(screen.queryByText("Belum ada pengeluaran yang dapat ditampilkan.")).not.toBeInTheDocument();
    state.context.data = { active: null, history: [active] };
    view.rerender(<SupervisorFinancePage />);
    expect(screen.getByText("Historical summary")).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("Tidak ada penugasan aktif.");
    state.context.data = { active: null, history: [] };
    view.rerender(<SupervisorFinancePage />);
    expect(screen.getByText("Belum ada pengeluaran yang dapat ditampilkan.")).toBeVisible();
  });
  it("selects an archived area from multiple contexts", async () => {
    state.context.data = { active, history: [{ project: active.project, area: { id: "old", code: "OLD", name: "Old area" } }] };
    const view = render(<SupervisorFinancePage />);
    fireEvent.click(screen.getByRole("combobox", { name: "Konteks pengeluaran" }));
    const option = await screen.findByRole("option", { name: "Tower / Old area (riwayat)" });
    fireEvent.pointerDown(option, { pointerType: "mouse" }); fireEvent.click(option);
    expect(state.setArea).toHaveBeenCalledWith("old");
    state.areaId = "old"; view.rerender(<SupervisorFinancePage />);
    expect(screen.getByText(/Konteks riwayat/)).toBeVisible();
  });
  it.each([403, 404])("treats detail status %s as unavailable", status => {
    state.detail.isError = true; state.detail.error = new ApiError("DENIED", "Denied", status);
    render(<SupervisorExpenseDetailPage expenseId="e" />);
    expect(screen.getByText("Pengeluaran tidak ditemukan")).toBeVisible();
  });
  it("shows proof fallback and opens then closes its viewer", () => {
    state.detail.data = expense;
    render(<SupervisorExpenseDetailPage expenseId="e" />);
    expect(screen.getByText("Makan tim")).toBeVisible();
    expect(screen.getByText("Foto bukti 1")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Pratinjau bukti 1" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("Photo 1");
    fireEvent.click(screen.getByText("Close photo")); expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Lihat & Perbesar Bukti" }));
    expect(screen.getByRole("dialog")).toBeVisible();
  });
  it("renders named proof photos, recorded timestamps and retryable errors", () => {
    state.detail.data = { ...expense, createdAt: "2026-01-05T03:00:00Z", proofPhotos: [{ storedFileId: "f", contentPath: "/f", sortOrder: 0, fileName: "struk.png", uploadedAt: "2026-01-05T03:00:00Z" }] };
    const view = render(<SupervisorExpenseDetailPage expenseId="e" />);
    expect(screen.getByText("Foto bukti 1")).toHaveAttribute("title", "struk.png"); expect(screen.getByText(/Diunggah.*WIB/)).toBeVisible();
    Object.assign(state.detail, { data: undefined, isError: true, error: new Error("Offline") });
    view.rerender(<SupervisorExpenseDetailPage expenseId="e" />);
    fireEvent.click(screen.getByRole("button", { name: /coba/i })); expect(state.detail.refetch).toHaveBeenCalledOnce();
  });
});
