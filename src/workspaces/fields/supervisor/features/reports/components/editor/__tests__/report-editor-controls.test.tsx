// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReportFooter } from "../ReportFooter";
import { ReportStepIndicator } from "../ReportStepIndicator";
import { ReportTypeSwitch } from "../ReportTypeSwitch";
import { ReportUploadExitDialog } from "../ReportUploadExitDialog";
describe("Report editor navigation", () => {
  it.each([1, 2, 3] as const)("renders step %s and available footer actions", step => {
    const back = vi.fn(), next = vi.fn();
    render(<><ReportStepIndicator step={step} /><ReportFooter step={step} onBack={back} onNext={next} /></>);
    const current = screen.getByRole("list", { name: "Tahapan laporan" }).querySelector('[aria-current="step"]');
    expect(current).toHaveTextContent(step === 1 ? "Keterangan" : step === 2 ? "Foto" : "Konfirmasi");
    const backButton = screen.getByRole("button", { name: "Kembali" });
    if (step === 1) expect(backButton).toBeDisabled();
    else { fireEvent.click(backButton); expect(back).toHaveBeenCalledOnce(); }
    fireEvent.click(screen.getByRole("button", { name: step === 3 ? "Kirim Laporan" : "Lanjut" })); expect(next).toHaveBeenCalledOnce();
  });
  it("locks footer actions during submission", () => {
    render(<ReportFooter step={3} disabled onBack={() => {}} onNext={() => {}} />);
    expect(screen.getByRole("button", { name: "Kembali" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Kirim Laporan" })).toBeDisabled();
  });
  it("switches report type and respects disabled controls", () => {
    const change = vi.fn();
    const view = render(<ReportTypeSwitch value="WORK" disabled={false} onChange={change} />);
    fireEvent.click(screen.getByRole("radio", { name: "Tidak Ada Pekerjaan" })); expect(change).toHaveBeenCalledWith("NO_WORK");
    view.rerender(<ReportTypeSwitch value="NO_WORK" disabled onChange={change} />);
    fireEvent.click(screen.getByRole("radio", { name: "Ada Pekerjaan" })); expect(change).toHaveBeenCalledOnce();
  });
  it("allows cancellation only while an upload can still be cancelled", () => {
    const stay = vi.fn(), cancel = vi.fn();
    const props = { open: true, canCancelUpload: true, cancelling: false, error: null, onOpenChange: vi.fn(), onStay: stay, onCancelUpload: cancel };
    const view = render(<ReportUploadExitDialog {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "Tetap di sini" }));
    fireEvent.click(screen.getByRole("button", { name: "Batalkan upload & keluar" }));
    expect(stay).toHaveBeenCalledOnce(); expect(cancel).toHaveBeenCalledOnce();
    view.rerender(<ReportUploadExitDialog {...props} cancelling error="Cleanup unavailable" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Cleanup unavailable");
    expect(screen.getByRole("button", { name: "Membatalkan…" })).toBeDisabled();
    view.rerender(<ReportUploadExitDialog {...props} canCancelUpload={false} />);
    expect(screen.getByRole("heading", { name: "Laporan sedang disimpan" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Batalkan upload & keluar" })).not.toBeInTheDocument();
  });
  it("allows external close only while an upload is not being cancelled", () => {
    const onOpenChange = vi.fn();
    const props = { open: true, canCancelUpload: true, cancelling: false, error: null, onOpenChange, onStay: vi.fn(), onCancelUpload: vi.fn() };
    const view = render(<ReportUploadExitDialog {...props} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);

    onOpenChange.mockClear();
    view.rerender(<ReportUploadExitDialog {...props} cancelling />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
