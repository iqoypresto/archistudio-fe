// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SubmissionScreen } from "../SubmissionScreen";
import { ReportPhotoPreviewDialog } from "../../detail/ReportPhotoPreviewDialog";
import type { PhotoQueueItem } from "../../../types/photo-queue.types";
const state = vi.hoisted(() => ({ held: false, wake: vi.fn() }));
vi.mock("../../../hooks/use-report-wake-lock", () => ({ useReportWakeLock: (busy: boolean) => { state.wake(busy); return state.held; } }));
vi.mock("../ReportUploadVisual", () => ({ ReportUploadVisual: () => <div>Upload visual</div> }));
vi.mock("@/workspaces/fields/supervisor/components/SupervisorPhotoViewer", () => ({ SupervisorPhotoViewer: ({ activeIndex, onIndexChange }: { activeIndex: number | null; onIndexChange: (value: number | null) => void }) => activeIndex !== null && <div role="dialog">Photo preview<button onClick={() => onIndexChange(null)}>Close preview</button></div> }));
const photo: PhotoQueueItem = { id: "p", fileName: "photo.png", contentType: "image/png", previewUrl: "blob:photo", file: new Blob(["photo"]), status: "uploading", progress: 50, caption: "", storedFileId: null, uploadSessionId: "s", takenAt: null, errorMessage: null };
describe("Report submission screen", () => {
  it("renders nothing before submission", () => {
    render(<SubmissionScreen status={null} retryAllowed={false} photos={[]} onRetry={() => {}} onCheck={() => {}} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(); expect(state.wake).toHaveBeenCalledWith(false);
  });
  it.each(["uploading", "saving"] as const)("announces %s progress and holds the screen awake", status => {
    state.held = true;
    render(<SubmissionScreen status={status} retryAllowed={false} photos={[photo]} onRetry={() => {}} onCheck={() => {}} />);
    expect(screen.getByRole("dialog")).toHaveAccessibleName(status === "uploading" ? "Mengunggah foto laporan" : "Menyimpan laporan");
    expect(screen.getByRole("progressbar", { name: "Progres pengiriman laporan" })).toHaveAttribute("aria-valuenow", "50");
    expect(screen.getByText("Layar dijaga tetap menyala selama pengiriman.")).toBeInTheDocument(); expect(state.wake).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("button", { name: "Coba kirim lagi" })).not.toBeInTheDocument();
  });
  it("describes fallback screen behavior when wake lock is unavailable", () => {
    state.held = false;
    render(<SubmissionScreen status="uploading" retryAllowed={false} photos={[{ ...photo, file: null }]} onRetry={() => {}} onCheck={() => {}} />);
    expect(screen.getByText("Usahakan layar tetap menyala hingga proses selesai.")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Mengunggah dokumentasi ke server");
  });
  it.each(["failed", "unknown"] as const)("offers status checking and optional retry for %s", status => {
    const retry = vi.fn(), check = vi.fn();
    const view = render(<SubmissionScreen status={status} retryAllowed photos={[photo]} message="Connection interrupted" onRetry={retry} onCheck={check} />);
    expect(screen.getByRole("status")).toHaveTextContent("Connection interrupted");
    fireEvent.click(screen.getByRole("button", { name: "Coba kirim lagi" })); expect(retry).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Periksa status laporan" })); expect(check).toHaveBeenCalledOnce();
    view.rerender(<SubmissionScreen status={status} retryAllowed={false} photos={[]} onRetry={retry} onCheck={check} />);
    expect(screen.queryByRole("button", { name: "Coba kirim lagi" })).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Periksa koneksi");
  });
  it("forwards closing the report photo preview to the parent", () => {
    const setActive = vi.fn();
    render(<ReportPhotoPreviewDialog photos={[]} activeIndex={0} setActiveIndex={setActive} />);
    fireEvent.click(screen.getByText("Close preview")); expect(setActive).toHaveBeenCalledWith(null);
  });
});
