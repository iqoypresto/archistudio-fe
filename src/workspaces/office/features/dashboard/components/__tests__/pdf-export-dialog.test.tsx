// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/api/api-error";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { PdfExportDialog } from "../PdfExportDialog";
const state = vi.hoisted(() => ({
  mutate: vi.fn(), reset: vi.fn(), isError: false, isPending: false, error: undefined as unknown,
  projects: undefined as { data: { id: string; code: string; name: string; status: string }[] } | undefined,
}));
vi.mock("../../hooks/dashboard.hooks", () => ({ useFetchDailyReportPdfMutation: () => state }));
vi.mock("../../../projects/hooks/project.hooks", () => ({ useProjectsQuery: () => ({ data: state.projects }) }));
vi.mock("../PdfExportReadinessPanel", () => ({ PdfExportReadinessPanel: () => <div>Readiness</div> }));
vi.mock("@/shared/components/files/ProjectFilePreviewDialog", () => ({ ProjectFilePreviewDialog: ({ file, onClose }: { file: ProjectFilePreviewItem | null; onClose: () => void }) => file && <div role="dialog" aria-label="PDF preview">{file.fileName}<button onClick={onClose}>Close preview</button></div> }));
describe("Daily PDF export dialog", () => {
  beforeEach(() => { state.isError = false; state.isPending = false; state.error = undefined; state.projects = { data: [{ id: "p", code: "P", name: "Tower", status: "BERJALAN" }] }; });
  it("requires a project and date and resets errors when filters change", async () => {
    render(<PdfExportDialog isOpen onClose={() => {}} />);
    expect(screen.getByRole("button", { name: "Pratinjau & Unduh PDF" })).toBeDisabled();
    fireEvent.submit(screen.getByRole("button", { name: "Pratinjau & Unduh PDF" }).closest("form")!);
    expect(state.mutate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("combobox", { name: "Proyek" }));
    const option = await screen.findByRole("option", { name: "P · Tower" });
    fireEvent.pointerDown(option, { pointerType: "mouse" }); fireEvent.click(option);
    fireEvent.change(screen.getByLabelText("Tanggal Laporan"), { target: { value: "2026-02-01" } });
    expect(state.reset).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button", { name: "Pratinjau & Unduh PDF" }));
    expect(state.mutate).toHaveBeenCalledWith({ projectId: "p", date: "2026-02-01", projectCode: "P" }, expect.anything());
  });
  it("previews successful exports and restores the form after closing preview", () => {
    render(<PdfExportDialog isOpen defaultProjectId="p" defaultDate="2026-02-01" onClose={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Pratinjau & Unduh PDF" }));
    act(() => state.mutate.mock.calls[0][1].onSuccess({ fileName: "daily.pdf", blob: new Blob(["pdf"]) }));
    expect(screen.getByRole("dialog", { name: "PDF preview" })).toHaveTextContent("daily.pdf");
    fireEvent.click(screen.getByRole("button", { name: "Close preview" }));
    expect(screen.getByRole("button", { name: "Pratinjau & Unduh PDF" })).toBeVisible();
  });
  it("shows pending projects and disables pending exports", () => {
    state.projects = undefined; state.isPending = true;
    render(<PdfExportDialog isOpen defaultProjectId="p" defaultDate="2026-02-01" onClose={() => {}} />);
    expect(screen.getByRole("combobox", { name: "Proyek" })).toHaveTextContent("Memuat proyek...");
    expect(screen.getByRole("button", { name: "Menyiapkan PDF..." })).toBeDisabled();
  });
  it.each([
    new ApiError("CONFLICT", "Missing reports", 409, [{ field: "missingAreas", message: "Area A" }, { field: "other", message: "Ignored" }]),
    new ApiError("CONFLICT", "Try again", 409),
    new Error("PDF unavailable"),
    "unknown",
  ])("explains export failure %s", (error) => {
    state.isError = true; state.error = error;
    const close = vi.fn();
    render(<PdfExportDialog isOpen defaultProjectId="p" defaultDate="2026-02-01" onClose={close} />);
    expect(screen.getByText(error instanceof Error ? error.message : "Gagal membuat PDF laporan.")).toBeVisible();
    if (error instanceof ApiError && error.fields) expect(screen.getByText("Area A")).toBeVisible();
    expect(screen.queryByText("Ignored")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(close).toHaveBeenCalledOnce();
  });
});
