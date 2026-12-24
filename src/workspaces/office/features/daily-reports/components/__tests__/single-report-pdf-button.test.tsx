// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { SingleReportPdfButton } from "../SingleReportPdfButton";
const state = vi.hoisted(() => ({ mutate: vi.fn(), isPending: false, isError: false, error: vi.fn() }));
vi.mock("sonner", () => ({ toast: { error: state.error } }));
vi.mock("@/workspaces/office/features/dashboard/hooks/dashboard.hooks", () => ({ useFetchSingleReportPdfMutation: () => state }));
vi.mock("@/shared/components/files/ProjectFilePreviewDialog", () => ({
  ProjectFilePreviewDialog: ({ file, onClose }: { file: ProjectFilePreviewItem | null; onClose: () => void }) => file && <div role="dialog">{file.fileName} ({file.sizeBytes})<button onClick={onClose}>Close preview</button></div>,
}));
describe("Single report PDF download", () => {
  beforeEach(() => { state.isPending = false; state.isError = false; });
  it("requests the report and opens then closes the generated document", () => {
    render(<SingleReportPdfButton reportId="r" reportNumber="RPT-1" />);
    fireEvent.click(screen.getByRole("button", { name: "Unduh PDF Laporan Ini" }));
    expect(state.mutate).toHaveBeenCalledWith({ reportId: "r", reportNumber: "RPT-1" }, expect.anything());
    act(() => state.mutate.mock.calls[0][1].onSuccess({ fileName: "report.pdf", blob: new Blob(["PDF"]) }));
    expect(screen.getByRole("dialog")).toHaveTextContent("report.pdf (3)");
    fireEvent.click(screen.getByRole("button", { name: "Close preview" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it.each([new Error("Export failed"), "unexpected"])("offers a working retry after failure %s", (error) => {
    render(<SingleReportPdfButton reportId="r" reportNumber="RPT-1" />);
    fireEvent.click(screen.getByRole("button", { name: "Unduh PDF Laporan Ini" }));
    act(() => state.mutate.mock.calls[0][1].onError(error));
    expect(state.error).toHaveBeenCalledWith(error instanceof Error ? error.message : "Gagal menyiapkan PDF laporan ini.", expect.objectContaining({ action: expect.objectContaining({ label: "Coba lagi" }) }));
    act(() => state.error.mock.calls[0][1].action.onClick());
    expect(state.mutate).toHaveBeenCalledTimes(2);
  });
  it("disables duplicate requests while pending and labels retry state", () => {
    state.isPending = true;
    const { rerender } = render(<SingleReportPdfButton reportId="r" reportNumber="RPT-1" />);
    fireEvent.click(screen.getByRole("button", { name: "Menyiapkan PDF..." }));
    expect(state.mutate).not.toHaveBeenCalled();
    expect(screen.getByRole("button")).toBeDisabled();
    state.isPending = false; state.isError = true;
    rerender(<SingleReportPdfButton reportId="r" reportNumber="RPT-1" />);
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi PDF" }));
    expect(state.mutate).toHaveBeenCalledOnce();
  });
});
