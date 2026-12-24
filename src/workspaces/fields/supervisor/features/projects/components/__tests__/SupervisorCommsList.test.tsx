// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CommsEntryItem } from "@/workspaces/fields/supervisor/features/projects/types/comms.types";
import { SupervisorCommsList } from "../SupervisorCommsList";

const mocks = vi.hoisted(() => ({
  role: null as string | null,
  commsResult: {} as Record<string, unknown>,
  projectResult: {} as Record<string, unknown>,
  commsCalls: [] as Array<{ projectId: string; params: Record<string, unknown>; enabled: boolean; surface: string }>,
  projectCalls: [] as unknown[][],
  commsRefetch: vi.fn(),
  projectRefetch: vi.fn(),
}));

vi.mock("@/core/auth/auth.store", () => ({
  useAuthStore: (selector: (state: { user: { role: string } | null }) => unknown) =>
    selector({ user: mocks.role ? { role: mocks.role } : null }),
}));
vi.mock("@/workspaces/fields/supervisor/features/projects/hooks/comms.hooks", () => ({
  useProjectCommsQuery: (projectId: string, params: Record<string, unknown>, options: { enabled: boolean }, surface: string) => {
    mocks.commsCalls.push({ projectId, params, enabled: options.enabled, surface });
    return { ...mocks.commsResult, refetch: mocks.commsRefetch };
  },
}));
vi.mock("@/workspaces/fields/supervisor/features/projects/hooks/project.hooks", () => ({
  useProjectDetailQuery: (...args: unknown[]) => {
    mocks.projectCalls.push(args);
    return { ...mocks.projectResult, refetch: mocks.projectRefetch };
  },
}));
vi.mock("@/shared/components/files/ProjectFilePreviewDialog", () => ({
  ProjectFilePreviewDialog: ({ file, onClose }: { file: { fileName: string } | null; onClose: () => void }) => file ? (
    <div role="dialog" aria-label="Pratinjau dokumen"><span>{file.fileName}</span><button onClick={onClose}>Tutup pratinjau dokumen</button></div>
  ) : null,
}));
vi.mock("@/workspaces/fields/supervisor/components/SupervisorPhotoViewer", () => ({
  SupervisorPhotoViewer: ({ photos, onIndexChange }: { photos: Array<{ caption: string }>; onIndexChange: () => void }) => (
    <div role="dialog" aria-label="Pratinjau foto"><span>{photos[0]?.caption}</span><button onClick={onIndexChange}>Tutup pratinjau foto</button></div>
  ),
}));

const entries: CommsEntryItem[] = [
  {
    id: "file-pdf",
    projectId: "project-1",
    direction: "INBOUND",
    entryDate: "2026-12-10",
    subject: "Surat revisi",
    note: "Surat diterima",
    attachmentStoredFileId: "stored-pdf",
    attachmentName: "surat-revisi.pdf",
    attachmentMime: "application/pdf",
    attachmentBytes: 2048,
    attachmentUploadedAt: "2026-12-10T09:00:00.000Z",
    attachmentContentPath: "/files/surat-revisi.pdf",
    createdBy: { id: "user-1", name: "Dina", role: "SUPERVISOR" },
    updatedBy: null,
    createdAt: "2026-12-10T09:00:00.000Z",
    updatedAt: "2026-12-10T09:00:00.000Z",
  },
  {
    id: "file-image",
    projectId: "project-1",
    direction: "INBOUND",
    entryDate: "2026-12-11",
    subject: "Foto kondisi lokasi",
    note: null,
    attachmentStoredFileId: "stored-image",
    attachmentName: "lokasi.png",
    attachmentMime: "image/png",
    attachmentBytes: 3072,
    attachmentUploadedAt: "2026-12-11T09:00:00.000Z",
    attachmentContentPath: "/files/lokasi.png",
    createdBy: { id: "user-2", name: "Rudi", role: "SUPERVISOR" },
    updatedBy: null,
    createdAt: "2026-12-11T09:00:00.000Z",
    updatedAt: "2026-12-11T09:00:00.000Z",
  },
];

beforeEach(() => {
  mocks.role = "SUPERVISOR";
  mocks.commsCalls = [];
  mocks.projectCalls = [];
  mocks.commsRefetch.mockReset();
  mocks.projectRefetch.mockReset();
  mocks.projectResult = { data: { id: "project-1", name: "Jembatan Utara" }, isError: false, error: null };
  mocks.commsResult = { data: entries, isLoading: false, isError: false, isFetching: false, isPlaceholderData: false, error: null };
});

describe("SupervisorCommsList", () => {
  it("denies unavailable roles and disables the communications query", () => {
    mocks.role = null;
    render(<SupervisorCommsList projectId="project-1" />);

    expect(screen.getByRole("alert")).toHaveTextContent("Akun ini tidak memiliki akses ke komunikasi project.");
    expect(screen.queryByRole("tab", { name: "Comms In" })).not.toBeInTheDocument();
    expect(mocks.commsCalls[0]).toEqual({
      projectId: "project-1",
      params: { direction: "INBOUND", search: "", attachmentsOnly: true },
      enabled: false,
      surface: "fields/supervisor",
    });
  });

  it("renders loading, error and empty query states and retries failures", () => {
    mocks.commsResult = { data: undefined, isLoading: true, isError: false, isFetching: true, isPlaceholderData: false, error: null };
    const { rerender } = render(<SupervisorCommsList projectId="project-1" />);
    expect(screen.getByRole("heading", { name: "Jembatan Utara" })).toBeInTheDocument();
    expect(screen.getByText("Memuat dokumen…")).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Memuat konten halaman" })).toBeInTheDocument();

    mocks.commsResult = { data: undefined, isLoading: false, isError: true, isFetching: false, isPlaceholderData: false, error: new Error("Comms gagal dimuat") };
    rerender(<SupervisorCommsList projectId="project-1" />);
    expect(screen.getByRole("status")).toHaveTextContent("Pembaruan gagal. Menampilkan data terakhir pada pilihan ini.");
    expect(screen.getByText("Belum ada dokumen Comms In")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(mocks.commsRefetch).toHaveBeenCalledOnce();

    mocks.commsResult = { data: [], isLoading: false, isError: false, isFetching: false, isPlaceholderData: false, error: null };
    rerender(<SupervisorCommsList projectId="project-1" />);
    expect(screen.getByText("Belum ada dokumen Comms In")).toBeInTheDocument();
  });

  it("filters by direction and search, and opens/clears PDF and image previews", () => {
    render(<SupervisorCommsList projectId="project-1" />);
    expect(screen.getByText("2 file komunikasi")).toBeInTheDocument();
    expect(screen.getByText("Pengunggah: Dina")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Cari dokumen Comms In" }), { target: { value: "surat" } });
    expect(mocks.commsCalls.at(-1)?.params).toEqual({ direction: "INBOUND", search: "surat", attachmentsOnly: true });

    fireEvent.click(screen.getByRole("tab", { name: "Comms Out" }));
    expect(mocks.commsCalls.at(-1)?.params).toEqual({ direction: "OUTBOUND", search: "", attachmentsOnly: true });
    const outboundSearch = screen.getByRole("textbox", { name: "Cari dokumen Comms Out" });
    fireEvent.change(outboundSearch, { target: { value: "lokasi" } });
    expect(mocks.commsCalls.at(-1)?.params).toMatchObject({ direction: "OUTBOUND", search: "lokasi" });

    fireEvent.click(screen.getAllByRole("button", { name: "Buka" })[0]);
    expect(screen.getByRole("dialog", { name: "Pratinjau dokumen" })).toHaveTextContent("surat-revisi.pdf");
    fireEvent.click(screen.getByRole("button", { name: "Tutup pratinjau dokumen" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Buka" })[1]);
    expect(screen.getByRole("dialog", { name: "Pratinjau foto" })).toHaveTextContent("lokasi.png");
    fireEvent.click(screen.getByRole("button", { name: "Tutup pratinjau foto" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows a project-detail error with its own retry action", () => {
    mocks.projectResult = { data: undefined, isError: true, error: new Error("Project gagal dimuat") };
    render(<SupervisorCommsList projectId="project-1" />);
    expect(screen.getByRole("heading", { name: "Project" })).toBeInTheDocument();
    expect(screen.getByText("Project gagal dimuat")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Coba Lagi" })[0]);
    expect(mocks.projectRefetch).toHaveBeenCalledOnce();
    expect(mocks.projectCalls[0]).toEqual(["project-1", "fields/supervisor"]);
  });
});
