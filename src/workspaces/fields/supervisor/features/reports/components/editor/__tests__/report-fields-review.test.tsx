// @vitest-environment jsdom
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorkReportFields } from "../WorkReportFields";
import { NoWorkReportFields } from "../NoWorkReportFields";
import { ReportReview } from "../ReportReview";
import { ReportContextCard } from "../NewReportInformation";
import { FinalSubmitDialog } from "../ReportConfirmations";
import { buildDefaultReportValues, type ReportFormValues } from "../../../schemas/report.schema";
import type { PhotoQueueItem } from "../../../types/photo-queue.types";
function Fields({ work = true, disabled = false, errors = false }: { work?: boolean; disabled?: boolean; errors?: boolean }) {
  const form = useForm<ReportFormValues>({ defaultValues: work ? buildDefaultReportValues() : { reportType: "NO_WORK", noWorkReason: "" } });
  useEffect(() => { if (errors) for (const name of ["weather", "workerCount", "progressText", "obstaclesText", "tomorrowPlanText", "noWorkReason"] as const) form.setError(name, { message: `${name} invalid` }); }, [form, errors]);
  const values = useWatch({ control: form.control });
  return <>{work ? <WorkReportFields form={form} disabled={disabled} /> : <NoWorkReportFields form={form} disabled={disabled} />}<output>{JSON.stringify(values)}</output></>;
}
const photo = (id: string, contentType: PhotoQueueItem["contentType"] = "image/png", previewUrl = "blob:photo"): PhotoQueueItem => ({ id, contentType, previewUrl, fileName: "photo.png", file: null, status: "local", progress: 0, caption: "", storedFileId: null, uploadSessionId: null, takenAt: null, errorMessage: null });
describe("Report field and review widgets", () => {
  it("updates weather, worker count and narrative fields", () => {
    render(<Fields />);
    fireEvent.click(screen.getByRole("radio", { name: "Hujan" }));
    fireEvent.change(screen.getByLabelText("Jumlah Pekerja Hadir"), { target: { value: "5" } });
    fireEvent.change(screen.getByLabelText("Uraian pekerjaan hari ini"), { target: { value: "Pengecoran" } });
    fireEvent.change(screen.getByLabelText("Hambatan / Kendala"), { target: { value: "Tidak ada" } });
    fireEvent.change(screen.getByLabelText("Rencana Pekerjaan Besok"), { target: { value: "Bekisting" } });
    expect(screen.getByRole("status")).toHaveTextContent('"weather":"HUJAN"');
    expect(screen.getByRole("status")).toHaveTextContent('"workerCount":5');
    expect(screen.getByText("10/500")).toBeVisible();
  });
  it("renders validation feedback and locks work inputs", () => {
    render(<Fields errors disabled />);
    for (const key of ["weather", "workerCount", "progressText", "obstaclesText", "tomorrowPlanText"]) expect(screen.getByText(`${key} invalid`)).toBeVisible();
    expect(screen.getByLabelText("Jumlah Pekerja Hadir")).toBeDisabled();
    expect(screen.getByLabelText("Uraian pekerjaan hari ini")).toBeDisabled();
  });
  it("chooses preset no-work reasons and supports custom explanations", () => {
    render(<Fields work={false} errors />);
    expect(screen.getByText("noWorkReason invalid")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Hujan Lebat" }));
    expect(screen.getByLabelText("Keterangan Alasan")).toHaveValue("Hujan Lebat");
    fireEvent.click(screen.getByRole("button", { name: "Lainnya" }));
    expect(screen.getByLabelText("Keterangan Alasan")).toHaveValue("");
    fireEvent.change(screen.getByLabelText("Keterangan Alasan"), { target: { value: "Akses tertutup" } });
    expect(screen.getByRole("button", { name: "Lainnya" })).toHaveAttribute("aria-pressed", "true");
  });
  it.each(["CERAH", "BERAWAN", "HUJAN"] as const)("reviews %s work details and provides edit actions", weather => {
    const edit = vi.fn();
    render(<ReportReview values={{ ...buildDefaultReportValues(), reportType: "WORK", weather, workerCount: 3, progressText: "Cor selesai", obstaclesText: "Tidak ada", tomorrowPlanText: "Kolom" }} photos={[photo("png"), photo("heic", "image/heic"), photo("no-preview", "image/png", "")]} signerName="Budi" signerTitle="Supervisor" late onEdit={edit} />);
    expect(screen.getByText("Cor selesai")).toBeVisible(); expect(screen.getByText("3 foto")).toBeVisible();
    expect(screen.getByRole("img", { name: "Foto laporan 1" })).toBeVisible();
    expect(screen.queryByRole("img", { name: "Foto laporan 2" })).not.toBeInTheDocument();
    expect(screen.getByRole("note")).toHaveTextContent("dicatat terlambat");
    fireEvent.click(screen.getAllByRole("button", { name: "Ubah" })[0]); expect(edit).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getAllByRole("button", { name: "Ubah" })[1]); expect(edit).toHaveBeenLastCalledWith(2);
  });
  it("reviews no-work reasons without work-only fields", () => {
    render(<ReportReview values={{ reportType: "NO_WORK", noWorkReason: "Libur" }} photos={[]} signerName="Budi" signerTitle="Supervisor" late={false} onEdit={() => {}} />);
    expect(screen.getByText("Libur")).toBeVisible(); expect(screen.queryByText("Cuaca")).not.toBeInTheDocument(); expect(screen.queryByRole("note")).not.toBeInTheDocument();
  });
  it("shows report context and protects the final send action while busy", () => {
    const confirm = vi.fn(), change = vi.fn();
    const props = { open: true, onOpenChange: change, onConfirm: confirm, busy: false, projectName: "Tower", areaName: "Lobby", reportDate: "2026-01-01", reportType: "WORK" as const, photoCount: 1, late: false };
    const view = render(<><ReportContextCard projectName="Tower" areaName="Lobby" reportDate="2026-01-01" /><FinalSubmitDialog {...props} /></>);
    fireEvent.click(screen.getByRole("button", { name: "Kirim laporan" })); expect(confirm).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Batal" })); expect(change).toHaveBeenCalledWith(false);
    view.rerender(<FinalSubmitDialog {...props} reportType="NO_WORK" late busy />);
    expect(screen.getByRole("note")).toHaveTextContent("dicatat terlambat"); expect(screen.getByRole("button", { name: "Kirim laporan" })).toBeDisabled();
  });
  it("blocks external dismissal while the final submit is busy", () => {
    const onOpenChange = vi.fn();
    render(<FinalSubmitDialog open onOpenChange={onOpenChange} onConfirm={() => {}} busy projectName="Tower" areaName="Lobby" reportDate="2026-01-01" reportType="WORK" photoCount={1} late={false} />);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
