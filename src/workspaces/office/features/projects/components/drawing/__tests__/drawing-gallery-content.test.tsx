// @vitest-environment jsdom

import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DrawingItem } from "@/workspaces/office/features/projects/types/drawing.types";
import { DrawingGalleryContent } from "../DrawingGalleryContent";

const mocks = vi.hoisted(() => ({
  role: "OWNER",
  drawingsQuery: vi.fn(),
  projectQuery: vi.fn(),
  archiveMutation: vi.fn(),
  uploadHook: vi.fn(),
  uploadDrawing: vi.fn(),
  refetch: vi.fn(),
}));

vi.mock("@/core/auth/auth.store", () => ({ useAuthStore: (selector: (state: { user: { role: string } }) => unknown) => selector({ user: { role: mocks.role } }) }));
vi.mock("@/workspaces/office/features/projects/hooks/drawing.hooks", () => ({
  useProjectDrawingsQuery: mocks.drawingsQuery,
  useArchiveDrawingMutation: mocks.archiveMutation,
  useDrawingUpload: mocks.uploadHook,
}));
vi.mock("@/workspaces/office/features/projects/hooks/project.hooks", () => ({ useProjectDetailQuery: mocks.projectQuery }));
vi.mock("@/shared/components/files/StoredFileImage", () => ({ StoredFileImage: ({ alt }: { alt: string }) => <div role="img" aria-label={alt} /> }));
vi.mock("@/shared/components/ui/PageInfoDialog", () => ({ PageInfoDialog: ({ title }: { title: string }) => <button type="button">{title}</button> }));
vi.mock("@/workspaces/office/features/projects/components/ProjectChildBackLink", () => ({ ProjectChildBackLink: () => <span>Back to project</span> }));
vi.mock("../ConfirmArchiveDrawingDialog", () => ({ ConfirmArchiveDrawingDialog: () => null }));
vi.mock("../DrawingPreviewModal", () => ({
  DrawingPreviewModal: ({ drawings, activeIndex, onChangeIndex }: { drawings: DrawingItem[]; activeIndex: number | null; onChangeIndex: (index: number | null) => void }) => activeIndex === null ? null : (
    <section role="dialog" aria-label="Drawing preview">
      <p>{drawings[activeIndex]?.fileName}</p>
      <button type="button" onClick={() => onChangeIndex(null)}>Close drawing preview</button>
    </section>
  ),
}));

const drawing: DrawingItem = {
  id: "drawing-1", projectId: "project-1", storedFileId: "file-1", fileName: "floor-plan.png", mimeType: "image/png",
  sizeBytes: 2048, uploadedAt: "2026-12-20T00:00:00.000Z", archivedAt: null, contentPath: "/drawings/floor-plan.png",
};

function setDrawings(data: DrawingItem[] | undefined, overrides: Record<string, unknown> = {}) {
  mocks.drawingsQuery.mockReturnValue({ data, isLoading: false, isError: false, error: undefined, refetch: mocks.refetch, ...overrides });
}
function latestDrawingFilter() { return mocks.drawingsQuery.mock.calls.at(-1)?.[1] as Record<string, unknown> | undefined; }

describe("DrawingGalleryContent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.role = "OWNER";
    mocks.projectQuery.mockReturnValue({ data: { id: "project-1", code: "PRJ-01", name: "Main Building", status: "BERJALAN" } });
    setDrawings([drawing]);
    mocks.archiveMutation.mockReturnValue({ isPending: false, mutate: vi.fn() });
    mocks.uploadHook.mockReturnValue({ uploadDrawing: mocks.uploadDrawing, isUploading: false });
  });
  afterEach(() => vi.useRealTimers());

  it("shows loading and retry for a failed drawings query", () => {
    setDrawings(undefined, { isLoading: true });
    const view = render(<DrawingGalleryContent projectId="project-1" />);
    expect(screen.getByLabelText("Memuat data")).toBeInTheDocument();
    setDrawings(undefined, { isError: true, error: new Error("Drawing service unavailable") });
    view.rerender(<DrawingGalleryContent projectId="project-1" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Drawing service unavailable");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(mocks.refetch).toHaveBeenCalledOnce();
  });

  it("shows the empty state and opens/closes a drawing preview from a result", () => {
    setDrawings([]);
    const view = render(<DrawingGalleryContent projectId="project-1" />);
    expect(screen.getByText("Belum ada Drawing")).toBeInTheDocument();
    expect(screen.getByText(/Unggah gambar desain/)).toBeInTheDocument();

    setDrawings([drawing]);
    view.rerender(<DrawingGalleryContent projectId="project-1" />);
    fireEvent.click(screen.getByRole("button", { name: "Pratinjau floor-plan.png" }));
    expect(screen.getByRole("dialog", { name: "Drawing preview" })).toHaveTextContent("floor-plan.png");
    fireEvent.click(screen.getByRole("button", { name: "Close drawing preview" }));
    expect(screen.queryByRole("dialog", { name: "Drawing preview" })).not.toBeInTheDocument();
  });

  it("debounces filename search and switches between active and archived drawings", () => {
    vi.useFakeTimers();
    render(<DrawingGalleryContent projectId="project-1" />);
    fireEvent.change(screen.getByRole("textbox", { name: "Cari nama file drawing" }), { target: { value: "floor plan" } });
    act(() => vi.advanceTimersByTime(300));
    expect(latestDrawingFilter()).toMatchObject({ search: "floor plan", archiveStatus: "ACTIVE" });
    fireEvent.click(screen.getByRole("radio", { name: "Diarsipkan" }));
    expect(latestDrawingFilter()).toMatchObject({ search: "floor plan", archiveStatus: "ARCHIVED" });
  });

  it("uploads the selected file for an owner", () => {
    render(<DrawingGalleryContent projectId="project-1" />);
    const fileInput = document.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    const file = new File(["drawing"], "site.png", { type: "image/png" });
    fireEvent.change(fileInput as HTMLInputElement, { target: { files: [file] } });
    expect(mocks.uploadDrawing).toHaveBeenCalledWith(file);
  });

  it("keeps archive filtering and upload controls unavailable to an admin", () => {
    mocks.role = "ADMIN";
    render(<DrawingGalleryContent projectId="project-1" />);
    expect(screen.queryByRole("radio", { name: "Diarsipkan" })).not.toBeInTheDocument();
    expect(document.querySelector('input[type="file"]')).toBeNull();
    expect(latestDrawingFilter()).toMatchObject({ archiveStatus: "ACTIVE" });
  });

  it("shows archived status without archive action and removes owner controls after completion", () => {
    setDrawings([{ ...drawing, archivedAt: "2026-12-22T00:00:00.000Z" }]);
    const archived = render(<DrawingGalleryContent projectId="project-1" />);
    expect(screen.getAllByText("Diarsipkan")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Arsipkan" })).not.toBeInTheDocument();
    archived.unmount();

    mocks.projectQuery.mockReturnValue({ data: { id: "project-1", code: "PRJ-01", name: "Main Building", status: "SELESAI" } });
    setDrawings([]);
    render(<DrawingGalleryContent projectId="project-1" />);
    expect(screen.getByText("Belum ada gambar desain Drawing pada proyek ini.")).toBeInTheDocument();
    expect(document.querySelector('input[type="file"]')).toBeNull();
  });
});
