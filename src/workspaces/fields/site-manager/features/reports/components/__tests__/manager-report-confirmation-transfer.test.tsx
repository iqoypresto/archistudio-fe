// @vitest-environment jsdom

import type { ComponentProps, ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ManagerPhoto, ManagerReportValues } from "../../schemas/manager-report.schema";
import type { ManagerSubmitState } from "../../hooks/use-manager-submission";
import { ManagerReportConfirmation } from "../ManagerReportConfirmation";
import { ManagerReportTransferOverlay } from "../ManagerReportTransferOverlay";

vi.mock("@/workspaces/fields/site-manager/shell/ManagerDialog", () => ({ ManagerDialog: ({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) => open ? <div>{children}<button onClick={() => onOpenChange(false)}>Close manager dialog</button></div> : null, ManagerDialogContent: ({ children }: { children: ReactNode }) => <section role="dialog">{children}</section> }));
vi.mock("@/shared/components/ui/dialog", () => ({
  Dialog: ({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) => open ? <div>{children}<button onClick={() => onOpenChange(false)}>Close dialog</button></div> : null,
  DialogContent: ({ children }: { children: ReactNode }) => <section role="dialog">{children}</section>,
  DialogHeader: ({ children }: { children: ReactNode }) => <header>{children}</header>,
  DialogTitle: ({ children }: { children: ReactNode }) => <h2>{children}</h2>,
  DialogDescription: ({ children }: { children: ReactNode }) => <p>{children}</p>,
  DialogFooter: ({ children }: { children: ReactNode }) => <footer>{children}</footer>,
}));
vi.mock("../ManagerPhotoPreview", () => ({ ManagerPhotoPreview: ({ photo }: { photo: ManagerPhoto }) => <span>Preview {photo.name}</span> }));
vi.mock("../ManagerReportUploadVisual", () => ({ ManagerReportUploadVisual: () => <div>Upload animation</div> }));
vi.mock("../ManagerReportSuccessOverlay", () => ({ ManagerReportSuccessOverlay: ({ submittedAtLabel, areaLabel, photoCount, onClose }: { submittedAtLabel: string; areaLabel: string; photoCount: number; onClose: () => void }) => <div><p>{submittedAtLabel} {areaLabel} {photoCount} photos</p><button onClick={onClose}>Close success</button></div> }));

const values: ManagerReportValues = { areaId: "area-1", eventDate: "2026-12-23", bodyBlocks: [{ type: "paragraph", text: "Pondasi selesai." }, { type: "bullet", text: "Cuaca cerah." }] };
const photo: ManagerPhoto = { id: "photo-1", name: "site.jpg", caption: "Area kerja", file: new File([new Uint8Array(1024)], "site.jpg", { type: "image/jpeg" }), progress: 50 };

describe("ManagerReportConfirmation", () => {
  it("shows a send summary and runs dismiss or confirm actions", () => {
    const onDismiss = vi.fn();
    const onConfirm = vi.fn();
    render(<ManagerReportConfirmation mode="send" onDismiss={onDismiss} onConfirm={onConfirm} areaLabel="Area Barat" period="23 Des 2026" values={values} photos={[photo]} uncertain={false} pending={false} />);
    expect(screen.getByRole("heading", { name: "Ringkasan Laporan" })).toBeInTheDocument();
    expect(screen.getByText("Area Barat")).toBeInTheDocument();
    expect(screen.getByText("• Cuaca cerah.")).toBeInTheDocument();
    expect(screen.getByText("Foto Dokumentasi (1)")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    fireEvent.click(screen.getByRole("button", { name: "Kirim Laporan" }));
    expect(onDismiss).toHaveBeenCalledOnce();
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("shows exit uncertainty and saving copy while locking controls", () => {
    const onConfirm = vi.fn();
    const { rerender } = render(<ManagerReportConfirmation mode="exit" onDismiss={vi.fn()} onConfirm={onConfirm} areaLabel="Area Barat" period="2026" values={values} photos={[]} uncertain pending={false} />);
    expect(screen.getByRole("heading", { name: "Keluar dari pengisian?" })).toBeInTheDocument();
    expect(screen.getByText("Hasil penyimpanan harus diperiksa terlebih dahulu.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Periksa status" })).toBeEnabled();
    rerender(<ManagerReportConfirmation mode="send" onDismiss={vi.fn()} onConfirm={onConfirm} areaLabel="Area Barat" period="2026" values={values} photos={[]} uncertain={false} pending />);
    expect(screen.getByRole("button", { name: "Memproses…" })).toBeDisabled();
    rerender(<ManagerReportConfirmation mode="exit" onDismiss={vi.fn()} onConfirm={onConfirm} areaLabel="Area Barat" period="2026" values={values} photos={[]} uncertain={false} pending saving />);
    expect(screen.getByText("Laporan sedang disimpan. Tunggu hasil pengiriman sebelum keluar.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Menyimpan laporan…" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Tetap di sini" })).toBeDisabled();
  });

  it("explains the ordinary exit path and confirms draft removal", () => {
    const onConfirm = vi.fn();
    render(<ManagerReportConfirmation mode="exit" onDismiss={vi.fn()} onConfirm={onConfirm} areaLabel="Area Barat" period="2026" values={values} photos={[]} uncertain={false} pending={false} />);

    expect(screen.getByText("Isian sementara akan dihapus dan sesi unggahan dibatalkan.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Batalkan dan keluar" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("closes when mode is null", () => {
    const { container } = render(<ManagerReportConfirmation mode={null} onDismiss={vi.fn()} onConfirm={vi.fn()} areaLabel="Area" period="2026" values={values} photos={[]} uncertain={false} pending={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("dismisses when the confirmation dialog requests closure", () => {
    const onDismiss = vi.fn();
    render(<ManagerReportConfirmation mode="send" onDismiss={onDismiss} onConfirm={vi.fn()} areaLabel="Area" period="2026" values={values} photos={[]} uncertain={false} pending={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Close manager dialog" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});

function transferProps(state: ManagerSubmitState, overrides: Partial<ComponentProps<typeof ManagerReportTransferOverlay>> = {}) {
  return { state, photos: [photo], areaLabel: "Area Barat", error: null, onCancel: vi.fn(), onCheck: vi.fn(), onClose: vi.fn(), confirmation: null, checking: false, ...overrides };
}

describe("ManagerReportTransferOverlay", () => {
  it("shows upload progress, byte totals and cancel behavior", () => {
    const props = transferProps("uploading");
    render(<ManagerReportTransferOverlay {...props} />);
    expect(screen.getByRole("heading", { name: "Mengirim Laporan…" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Pengiriman laporan" })).toHaveAttribute("aria-valuenow", "50");
    expect(screen.getByText(/0 dari 1 foto siap/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Batalkan Pengiriman" }));
    expect(props.onCancel).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(props.onCancel).toHaveBeenCalledTimes(2);
  });

  it("blocks cancel while saving and checks uncertain submission status", () => {
    const saving = transferProps("saving");
    const { rerender } = render(<ManagerReportTransferOverlay {...saving} />);
    expect(screen.getByText("Menyimpan dan memastikan laporan…")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Menunggu konfirmasi penyimpanan…" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(saving.onCancel).not.toHaveBeenCalled();

    const unknown = transferProps("unknown", { error: "Hasil belum diketahui.", checking: true });
    rerender(<ManagerReportTransferOverlay {...unknown} />);
    expect(screen.getByRole("heading", { name: "Memastikan pengiriman…" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Hasil belum diketahui.");
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Memeriksa…" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(unknown.onCancel).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Memeriksa…" }));
    expect(unknown.onCheck).not.toHaveBeenCalled();
  });

  it("shows the submitted receipt and closes through its success action", () => {
    const props = transferProps("submitted", { submittedAt: "now", submittedAtLabel: "23 Des 2026" });
    render(<ManagerReportTransferOverlay {...props} />);
    expect(screen.getByText("23 Des 2026 Area Barat 1 photos")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(props.onClose).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Close success" }));
    expect(props.onClose).toHaveBeenCalledTimes(2);
  });
});
