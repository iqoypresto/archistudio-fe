// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PhotoCaptionDialog } from "../PhotoCaptionDialog";
import { SupervisorDailyReportFormShell } from "../SupervisorDailyReportFormShell";
import type { PhotoQueueItem } from "../../../types/photo-queue.types";
const state = vi.hoisted(() => ({ params: "", data: undefined as unknown, isError: false, isLoading: false, error: null as unknown, refetch: vi.fn() }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(state.params) }));
vi.mock("../../../hooks/use-report-obligations", () => ({ useMyAreasStatusQuery: () => state }));
vi.mock("../SupervisorDailyReportEditor", () => ({ SupervisorDailyReportEditor: ({ reportDate }: { reportDate: string }) => <div>Editor date {reportDate}</div> }));
vi.mock("@/workspaces/fields/supervisor/components/SupervisorPhotoPreview", () => ({ SupervisorPhotoPreview: ({ photo, alt }: { photo: { contentPath: string | null; pendingMessage?: string }; alt: string }) => <span role="img" aria-label={alt} data-content-path={photo.contentPath} data-pending-message={photo.pendingMessage} /> }));
const photo: PhotoQueueItem = { id: "f", fileName: "photo.png", contentType: "image/png", previewUrl: "blob:photo", file: null, status: "local", progress: 0, caption: "Original", storedFileId: null, uploadSessionId: null, takenAt: null, errorMessage: null };
describe("Photo captions and report form guard", () => {
  beforeEach(() => { Object.assign(state, { params: "", data: undefined, isError: false, isLoading: false, error: null }); });
  it("edits a caption and forwards save plus close actions", () => {
    const save = vi.fn(), close = vi.fn();
    render(<PhotoCaptionDialog photo={photo} index={0} total={2} onSave={save} onClose={close} />);
    expect(screen.getByText("Foto 1 dari 2")).toBeVisible();
    fireEvent.change(screen.getByLabelText("Keterangan"), { target: { value: "Pondasi" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Keterangan" }));
    expect(save).toHaveBeenCalledWith("f", "Pondasi"); expect(close).toHaveBeenCalledOnce();
  });
  it("closes the caption dialog when the user dismisses it with Escape", () => {
    const close = vi.fn();
    render(<PhotoCaptionDialog photo={photo} index={0} total={1} onSave={() => {}} onClose={close} />);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(close).toHaveBeenCalledOnce();
  });
  it("describes HEIC previews, resolves uploaded paths and disables editing", () => {
    const close = vi.fn();
    const view = render(<PhotoCaptionDialog photo={{ ...photo, contentType: "image/heic" }} index={1} total={2} disabled onSave={() => {}} onClose={close} />);
    expect(screen.getByRole("img")).toHaveAttribute("data-pending-message", expect.stringContaining("HEIC"));
    expect(screen.getByLabelText("Keterangan")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Simpan Keterangan" })).toBeDisabled();
    view.rerender(<PhotoCaptionDialog photo={{ ...photo, status: "uploaded", storedFileId: "stored" }} index={1} total={2} onSave={() => {}} onClose={close} />);
    expect(screen.getByRole("img")).toHaveAttribute("data-content-path", "/files/stored/content");
    fireEvent.click(screen.getByRole("button", { name: "Batal" })); expect(close).toHaveBeenCalledOnce();
    view.rerender(<PhotoCaptionDialog photo={{ ...photo, contentType: "image/heif", status: "uploaded", storedFileId: null }} index={1} total={2} onSave={() => {}} onClose={close} />);
    expect(screen.getByRole("img")).toHaveAttribute("data-pending-message", expect.stringContaining("HEIC"));
    expect(screen.getByRole("img")).not.toHaveAttribute("data-content-path");
  });
  it("requires area and date parameters before rendering the editor", () => {
    const view = render(<SupervisorDailyReportFormShell />);
    expect(screen.getByText("Parameter laporan tidak lengkap")).toBeVisible();
    state.params = "areaId=a&date=2026-01-01"; state.data = [];
    view.rerender(<SupervisorDailyReportFormShell />);
    expect(screen.getByText("Area tidak ditugaskan")).toBeVisible();
  });
  it("guards report order, permits the next allowed date and retries failed area queries", () => {
    state.params = "areaId=a&date=2026-01-02"; state.data = [{ areaId: "a", nextAllowedReportDate: "2026-01-01" }];
    const view = render(<SupervisorDailyReportFormShell />);
    expect(screen.getByText("Kerjakan laporan tertua terlebih dahulu")).toBeVisible();
    expect(screen.getByText("Tanggal yang dapat dikerjakan: 2026-01-01.")).toBeVisible();
    state.data = [{ areaId: "a", nextAllowedReportDate: null }]; view.rerender(<SupervisorDailyReportFormShell />);
    expect(screen.getByText("Tidak ada laporan yang perlu dibuat.")).toBeVisible();
    state.data = [{ areaId: "a", nextAllowedReportDate: "2026-01-02" }]; view.rerender(<SupervisorDailyReportFormShell />);
    expect(screen.getByText("Editor date 2026-01-02")).toBeVisible();
    Object.assign(state, { data: undefined, isError: true, error: new Error("Offline") }); view.rerender(<SupervisorDailyReportFormShell />);
    fireEvent.click(screen.getByRole("button", { name: /coba/i })); expect(state.refetch).toHaveBeenCalledOnce();
  });
});
