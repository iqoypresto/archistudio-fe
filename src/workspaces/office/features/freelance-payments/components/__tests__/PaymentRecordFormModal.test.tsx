// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PaymentRecordItem, PaymentProofPayload } from "@/workspaces/office/features/freelance-payments/types/payment.types";
import { PaymentRecordFormModal } from "../PaymentRecordFormModal";

const mocks = vi.hoisted(() => ({
  uploadFile: vi.fn(),
  isUploading: false,
  errorMessage: null as string | null,
  clearError: vi.fn(),
}));

vi.mock("@/workspaces/office/features/freelance-payments/hooks/payment.hooks", () => ({
  usePaymentProofUpload: () => ({
    uploadFile: mocks.uploadFile,
    isUploading: mocks.isUploading,
    errorMessage: mocks.errorMessage,
    clearError: mocks.clearError,
  }),
}));

vi.mock("../PaymentProofField", () => ({
  PaymentProofField: ({
    proof,
    existingContentPath,
    isUploading,
    errorMessage,
    onSelectFile,
    onRemoveProof,
  }: {
    proof: PaymentProofPayload | null;
    existingContentPath: string | null;
    isUploading: boolean;
    errorMessage: string | null;
    onSelectFile: (file: File) => void;
    onRemoveProof: () => void;
  }) => (
    <section aria-label="Bukti pembayaran">
      <p>{proof?.fileName ?? "Bukti belum dipilih"}</p>
      {existingContentPath && <p>Existing file: {existingContentPath}</p>}
      {errorMessage && <p role="alert">{errorMessage}</p>}
      <button type="button" disabled={isUploading} onClick={() => onSelectFile(new File(["proof"], "bukti.png", { type: "image/png" }))}>
        Pilih file bukti
      </button>
      <button type="button" disabled={isUploading} onClick={onRemoveProof}>Hapus bukti</button>
    </section>
  ),
}));

vi.mock("@/shared/components/files/ProjectFilePreviewDialog", () => ({ ProjectFilePreviewDialog: () => null }));

const record: PaymentRecordItem = {
  id: "record-1",
  payeeId: "payee-1",
  status: "PAID",
  amount: 1250000,
  recordDate: "2026-12-01T00:00:00.000Z",
  dueDate: "2026-12-10T00:00:00.000Z",
  proofStoredFileId: "stored-proof-1",
  proofFileName: "transfer.png",
  proofMimeType: "image/png",
  proofSizeBytes: 1536,
  proofContentPath: "/files/proof-1",
  createdById: "owner-1",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

const uploadedProof: PaymentProofPayload = {
  storedFileId: "stored-proof-new",
  fileName: "bukti.png",
  mimeType: "image/png",
  sizeBytes: 700,
};

function renderModal(overrides: Partial<Parameters<typeof PaymentRecordFormModal>[0]> = {}) {
  const onClose = vi.fn();
  const onSubmitCreate = vi.fn();
  const onSubmitUpdate = vi.fn();
  const props = {
    isOpen: true,
    onClose,
    payeeId: "payee-1",
    payeeName: "Ayu Putri",
    recordToEdit: null,
    onSubmitCreate,
    onSubmitUpdate,
    isSubmitting: false,
    ...overrides,
  };
  return { ...render(<PaymentRecordFormModal {...props} />), onClose, onSubmitCreate, onSubmitUpdate };
}

describe("PaymentRecordFormModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.isUploading = false;
    mocks.errorMessage = null;
    mocks.uploadFile.mockReset();
    mocks.uploadFile.mockResolvedValue(uploadedProof);
  });

  it("shows create defaults, previews a valid amount, and submits a new record", async () => {
    const { onSubmitCreate } = renderModal();
    expect(screen.getByRole("heading", { name: "Tambah Catatan Pembayaran" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Belum Dibayar" })).toHaveAttribute("aria-checked", "true");
    expect((screen.getByLabelText("Tanggal Catatan") as HTMLInputElement).value).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    fireEvent.change(screen.getByLabelText("Nominal (Rp)"), { target: { value: "2500000" } });
    expect(screen.getByText(/Terbaca:/)).toHaveTextContent("Rp 2.500.000");
    fireEvent.change(screen.getByLabelText("Tanggal Catatan"), { target: { value: "2026-12-20" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Catatan" }));

    await waitFor(() => expect(onSubmitCreate).toHaveBeenCalledWith({
      status: "UNPAID",
      amount: 2500000,
      recordDate: "2026-12-20",
      dueDate: null,
      proof: null,
    }));
  });

  it("loads edit defaults and submits an update with the existing proof", async () => {
    const { onSubmitUpdate } = renderModal({ recordToEdit: record });

    expect(screen.getByRole("heading", { name: "Ubah Catatan Pembayaran" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Sudah Dibayar" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByLabelText("Nominal (Rp)")).toHaveValue(1250000);
    expect(screen.getByLabelText("Tanggal Catatan")).toHaveValue("2026-12-01");
    expect(screen.getByLabelText("Jatuh Tempo")).toHaveValue("2026-12-10");
    expect(screen.getByText("transfer.png")).toBeInTheDocument();
    expect(screen.getByText("Existing file: /files/proof-1")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: "Belum Dibayar" }));
    fireEvent.change(screen.getByLabelText("Nominal (Rp)"), { target: { value: "1500000" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Perubahan" }));
    await waitFor(() => expect(onSubmitUpdate).toHaveBeenCalledWith("record-1", {
      status: "UNPAID",
      amount: 1500000,
      recordDate: "2026-12-01",
      dueDate: "2026-12-10",
      proof: {
        storedFileId: "stored-proof-1",
        fileName: "transfer.png",
        mimeType: "image/png",
        sizeBytes: 1536,
      },
    }));
  });

  it("uploads a selected proof and clears it with the removal callback", async () => {
    const { onSubmitCreate } = renderModal();
    fireEvent.click(screen.getByRole("button", { name: "Pilih file bukti" }));
    await waitFor(() => expect(screen.getByText("bukti.png")).toBeInTheDocument());
    expect(mocks.uploadFile).toHaveBeenCalledWith(expect.any(File));

    fireEvent.change(screen.getByLabelText("Nominal (Rp)"), { target: { value: "500" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Catatan" }));
    await waitFor(() => expect(onSubmitCreate).toHaveBeenCalledWith(expect.objectContaining({ proof: uploadedProof })));

    fireEvent.click(screen.getByRole("button", { name: "Hapus bukti" }));
    expect(screen.getByText("Bukti belum dipilih")).toBeInTheDocument();
    expect(mocks.clearError).toHaveBeenCalledOnce();
  });

  it("keeps the proof empty when upload fails and displays the upload error", async () => {
    mocks.errorMessage = "Server upload sedang gagal.";
    mocks.uploadFile.mockResolvedValueOnce(null);
    renderModal();

    fireEvent.click(screen.getByRole("button", { name: "Pilih file bukti" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Server upload sedang gagal.");
    expect(screen.getByText("Bukti belum dipilih")).toBeInTheDocument();
  });

  it("disables close and submit controls while saving or uploading", () => {
    const onClose = vi.fn();
    const saving = renderModal({ isSubmitting: true, onClose });
    expect(screen.getByRole("button", { name: "Batal" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Menyimpan..." })).toBeDisabled();
    saving.unmount();

    mocks.isUploading = true;
    const uploading = renderModal({ onClose });
    expect(screen.getByRole("button", { name: "Batal" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Simpan Catatan" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Pilih file bukti" })).toBeDisabled();
    expect(onClose).not.toHaveBeenCalled();
    uploading.unmount();
  });
});
