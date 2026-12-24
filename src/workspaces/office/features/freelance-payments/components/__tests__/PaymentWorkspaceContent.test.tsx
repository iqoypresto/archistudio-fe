// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PaymentPayeeItem, PaymentRecordItem } from "@/workspaces/office/features/freelance-payments/types/payment.types";
import { PaymentWorkspaceContent } from "../PaymentWorkspaceContent";

const mocks = vi.hoisted(() => ({
  peopleCalls: [] as Array<Record<string, unknown>>,
  recordCalls: [] as unknown[][],
  allPeopleResult: {} as Record<string, unknown>,
  peopleResult: {} as Record<string, unknown>,
  recordResult: {} as Record<string, unknown>,
  peopleRefetch: vi.fn(),
  recordRefetch: vi.fn(),
  createPayee: vi.fn(),
  createRecord: vi.fn(),
  updateRecord: vi.fn(),
}));

vi.mock("@/shared/hooks/use-debounced-value", () => ({ useDebouncedValue: (value: string) => value }));
vi.mock("@/shared/components/ui/PageHeader", () => ({
  PageHeader: ({ title, action }: { title: string; action?: ReactNode }) => <header><h1>{title}</h1>{action}</header>,
}));
vi.mock("@/shared/components/ui/PageInfoDialog", () => ({ PageInfoDialog: () => null }));
vi.mock("@/workspaces/office/features/freelance-payments/hooks/payment.hooks", () => ({
  usePaymentPeopleQuery: (params: Record<string, unknown>) => {
    mocks.peopleCalls.push(params);
    return Object.hasOwn(params, "search")
      ? { ...mocks.peopleResult, refetch: mocks.peopleRefetch }
      : mocks.allPeopleResult;
  },
  usePayeeRecordsQuery: (...args: unknown[]) => {
    mocks.recordCalls.push(args);
    return { ...mocks.recordResult, refetch: mocks.recordRefetch };
  },
  useCreatePayeeMutation: (onSuccess: (id: string) => void) => ({
    isPending: false,
    mutate: (payload: unknown) => { mocks.createPayee(payload); onSuccess("payee-2"); },
  }),
  useCreatePaymentRecordMutation: (_payeeId: string | null, onSuccess: () => void) => ({
    isPending: false,
    mutate: (payload: unknown) => { mocks.createRecord(payload); onSuccess(); },
  }),
  useUpdatePaymentRecordMutation: (onSuccess: () => void) => ({
    isPending: false,
    mutate: (payload: unknown) => { mocks.updateRecord(payload); onSuccess(); },
  }),
}));
vi.mock("../PaymentSummaryCards", () => ({ PaymentSummaryCards: ({ label, peopleCount }: { label: string; peopleCount: number }) => <p>{label}: {peopleCount} people</p> }));
vi.mock("../PaymentPayeeFormModal", () => ({
  PaymentPayeeFormModal: ({ isOpen, payeeType, onClose, onSubmit }: { isOpen: boolean; payeeType: string; onClose: () => void; onSubmit: (payload: object) => void }) => isOpen ? (
    <div role="dialog" aria-label="Tambah penerima">
      <span>{payeeType}</span>
      <button onClick={() => onSubmit({ type: payeeType, name: "Citra" })}>Simpan penerima</button>
      <button onClick={onClose}>Tutup penerima</button>
    </div>
  ) : null,
}));
vi.mock("../PaymentRecordFormModal", () => ({
  PaymentRecordFormModal: ({ payeeId, recordToEdit, onClose, onSubmitCreate, onSubmitUpdate }: {
    payeeId: string;
    recordToEdit: PaymentRecordItem | null;
    onClose: () => void;
    onSubmitCreate: (payload: object) => void;
    onSubmitUpdate: (id: string, payload: object) => void;
  }) => (
    <div role="dialog" aria-label={recordToEdit ? "Edit catatan pembayaran" : "Tambah catatan pembayaran"}>
      <span>{payeeId}</span>
      <button onClick={() => recordToEdit ? onSubmitUpdate(recordToEdit.id, { amount: 2500 }) : onSubmitCreate({ amount: 2500 })}>Simpan catatan</button>
      <button onClick={onClose}>Tutup catatan</button>
    </div>
  ),
}));

const payees: PaymentPayeeItem[] = [
  {
    id: "payee-1", type: "FREELANCE", name: "Dewi", phone: "081234567890", createdAt: "2026-12-01", updatedAt: "2026-12-01",
    summary: { recordCount: 1, paidCount: 1, unpaidCount: 0, totalPaid: 2500, totalUnpaid: 0, latestRecordDate: "2026-12-02" },
  },
  {
    id: "payee-2", type: "FREELANCE", name: "Citra", phone: null, createdAt: "2026-12-02", updatedAt: "2026-12-02",
    summary: { recordCount: 0, paidCount: 0, unpaidCount: 0, totalPaid: 0, totalUnpaid: 0, latestRecordDate: null },
  },
];

const record: PaymentRecordItem = {
  id: "record-1", payeeId: "payee-1", status: "PAID", amount: 2500, recordDate: "2026-12-02", dueDate: null,
  proofStoredFileId: null, proofFileName: null, proofMimeType: null, proofSizeBytes: null, proofContentPath: null,
  createdById: "owner-1", createdAt: "2026-12-02", updatedAt: "2026-12-02",
};

beforeEach(() => {
  mocks.peopleCalls = [];
  mocks.recordCalls = [];
  mocks.peopleRefetch.mockReset();
  mocks.recordRefetch.mockReset();
  mocks.createPayee.mockReset();
  mocks.createRecord.mockReset();
  mocks.updateRecord.mockReset();
  mocks.allPeopleResult = { isLoading: false, isError: false, data: payees };
  mocks.peopleResult = { isLoading: false, isError: false, data: payees };
  mocks.recordResult = { isLoading: false, isError: false, data: [] };
});

describe("PaymentWorkspaceContent", () => {
  it("renders people loading, error and empty states, and retries or opens payee creation", () => {
    mocks.peopleResult = { isLoading: true, isError: false };
    const { rerender } = render(<PaymentWorkspaceContent payeeType="FREELANCE" />);
    expect(screen.getByRole("heading", { name: "Pembayaran Freelance" })).toBeInTheDocument();
    expect(screen.getByLabelText("Memuat data")).toHaveAttribute("aria-busy", "true");

    mocks.peopleResult = { isLoading: false, isError: true, error: new Error("Daftar penerima gagal") };
    rerender(<PaymentWorkspaceContent payeeType="FREELANCE" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Daftar penerima gagal");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(mocks.peopleRefetch).toHaveBeenCalledOnce();

    mocks.peopleResult = { isLoading: false, isError: false, data: [] };
    rerender(<PaymentWorkspaceContent payeeType="FREELANCE" />);
    expect(screen.getByText("Belum ada data freelance")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Tambah Freelance" })[0]);
    expect(screen.getByRole("dialog", { name: "Tambah penerima" })).toBeInTheDocument();
  });

  it("shows record loading, error, empty and ready states for the selected payee", () => {
    mocks.peopleResult = { isLoading: false, isError: false, data: payees };
    mocks.recordResult = { isLoading: true, isError: false };
    const { rerender } = render(<PaymentWorkspaceContent payeeType="FREELANCE" />);
    expect(screen.getByRole("heading", { name: "Dewi" })).toBeInTheDocument();
    expect(screen.getByLabelText("Memuat data")).toHaveAttribute("aria-busy", "true");

    mocks.recordResult = { isLoading: false, isError: true, error: new Error("Riwayat gagal") };
    rerender(<PaymentWorkspaceContent payeeType="FREELANCE" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Riwayat gagal");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(mocks.recordRefetch).toHaveBeenCalledOnce();

    mocks.recordResult = { isLoading: false, isError: false, data: [] };
    rerender(<PaymentWorkspaceContent payeeType="FREELANCE" />);
    expect(screen.getByText("Belum ada catatan pembayaran")).toBeInTheDocument();

    mocks.recordResult = { isLoading: false, isError: false, data: [record] };
    rerender(<PaymentWorkspaceContent payeeType="FREELANCE" />);
    expect(screen.getAllByText("Rp 2.500").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Sudah Dibayar").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("radio", { name: "Belum Dibayar" }));
    expect(mocks.recordCalls.at(-1)?.[1]).toEqual({ status: "UNPAID" });
    mocks.recordResult = { isLoading: false, isError: false, data: [] };
    rerender(<PaymentWorkspaceContent payeeType="FREELANCE" />);
    expect(screen.getByText("Tidak ada data yang cocok dengan filter")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tampilkan Semua" }));
    expect(mocks.recordCalls.at(-1)?.[1]).toBeUndefined();
  });

  it("selects a payee, creates and edits records, and selects a newly created payee", () => {
    mocks.peopleResult = { isLoading: false, isError: false, data: payees };
    mocks.recordResult = { isLoading: false, isError: false, data: [record] };
    render(<PaymentWorkspaceContent payeeType="FREELANCE" />);

    fireEvent.click(screen.getByText("Citra"));
    expect(mocks.recordCalls.at(-1)?.[0]).toBe("payee-2");
    fireEvent.click(screen.getByRole("button", { name: "Tambah Catatan" }));
    fireEvent.click(screen.getByRole("button", { name: "Simpan catatan" }));
    expect(mocks.createRecord).toHaveBeenCalledWith({ amount: 2500 });
    expect(screen.queryByRole("dialog", { name: "Tambah catatan pembayaran" })).not.toBeInTheDocument();

    mocks.recordResult = { isLoading: false, isError: false, data: [record] };
    fireEvent.click(screen.getAllByRole("button", { name: "Ubah Catatan" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Simpan catatan" }));
    expect(mocks.updateRecord).toHaveBeenCalledWith({ recordId: "record-1", payload: { amount: 2500 } });

    fireEvent.click(screen.getAllByRole("button", { name: "Tambah Freelance" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Simpan penerima" }));
    expect(mocks.createPayee).toHaveBeenCalledWith({ type: "FREELANCE", name: "Citra" });
    expect(mocks.recordCalls.at(-1)?.[0]).toBe("payee-2");
  });
});
