// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectDocumentItem, ProjectDocumentType } from "@/workspaces/office/features/projects/types/project-document.types";
import { DocumentOutContent } from "../DocumentOutContent";

const mocks = vi.hoisted(() => ({
  role: "OWNER",
  projectQueryResult: {} as Record<string, unknown>,
  documentQueryResult: {} as Record<string, unknown>,
  documentQueryCalls: [] as unknown[][],
  isUploading: false,
  uploadFiles: vi.fn(),
  deleteDocument: vi.fn(),
  openContent: vi.fn(),
}));

vi.mock("@/core/auth/auth.store", () => ({
  useAuthStore: (selector: (state: { user: { role: string } }) => unknown) =>
    selector({ user: { role: mocks.role } }),
}));

vi.mock("@/workspaces/office/features/projects/hooks/project.hooks", () => ({
  useProjectDetailQuery: () => mocks.projectQueryResult,
}));

vi.mock("@/workspaces/office/features/projects/hooks/project-document.hooks", () => ({
  useProjectDocumentsQuery: (...args: unknown[]) => {
    mocks.documentQueryCalls.push(args);
    return mocks.documentQueryResult;
  },
  useDeleteProjectDocumentMutation: () => ({ mutate: mocks.deleteDocument, isPending: false }),
  useProjectDocumentUpload: () => ({ uploadFiles: mocks.uploadFiles, isUploading: mocks.isUploading }),
}));

vi.mock("@/core/api/file.api", () => ({
  fileApi: { openContent: mocks.openContent },
}));

vi.mock("@/shared/components/ui/PageHeader", () => ({
  PageHeader: ({ title, action }: { title: string; action?: ReactNode }) => <header><h1>{title}</h1>{action}</header>,
}));
vi.mock("@/shared/components/ui/PageInfoDialog", () => ({ PageInfoDialog: () => null }));
vi.mock("@/workspaces/office/features/projects/components/ProjectChildBackLink", () => ({
  ProjectChildBackLink: () => <span>Kembali ke overview</span>,
}));
vi.mock("../ConfirmDeleteDocumentDialog", () => ({ ConfirmDeleteDocumentDialog: () => null }));
vi.mock("@/shared/components/files/ProjectFilePreviewDialog", () => ({
  ProjectFilePreviewDialog: ({ file, onClose }: { file: { fileName: string } | null; onClose: () => void }) => file ? (
    <div role="dialog" aria-label="Pratinjau dokumen">
      <span>{file.fileName}</span>
      <button type="button" onClick={onClose}>Tutup pratinjau</button>
    </div>
  ) : null,
}));

const pdfDocument: ProjectDocumentItem = {
  id: "document-pdf",
  projectId: "project-1",
  type: "QUOTATION",
  storedFileId: "stored-pdf",
  fileName: "quotation.pdf",
  mimeType: "application/pdf",
  sizeBytes: 1024,
  uploadedAt: "2026-12-01T00:00:00.000Z",
  contentPath: "/files/quotation.pdf",
};

const excelDocument: ProjectDocumentItem = {
  ...pdfDocument,
  id: "document-xls",
  storedFileId: "stored-xls",
  fileName: "rekap.xlsx",
  mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  contentPath: "/files/rekap.xlsx",
};

const dataFor = (documents: ProjectDocumentItem[]) => ({
  data: documents,
  countsByType: { QUOTATION: documents.length, BAST: 1, INVOICE: 0 },
});

function setup({
  data = dataFor([pdfDocument, excelDocument]),
  isLoading = false,
  isError = false,
  isUploading = false,
  status = "BERJALAN",
}: {
  data?: ReturnType<typeof dataFor> | undefined;
  isLoading?: boolean;
  isError?: boolean;
  isUploading?: boolean;
  status?: string;
} = {}) {
  const refetch = vi.fn();
  mocks.projectQueryResult = {
    data: { id: "project-1", code: "PRJ-01", name: "Villa Melati", status },
  };
  mocks.documentQueryResult = { data, isLoading, isError, error: new Error("Gagal memuat dokumen"), refetch };
  mocks.isUploading = isUploading;
  mocks.documentQueryCalls = [];
  mocks.uploadFiles.mockReset();
  mocks.uploadFiles.mockResolvedValue(undefined);
  mocks.deleteDocument.mockReset();
  mocks.openContent.mockReset();
  const view = render(<DocumentOutContent projectId="project-1" />);
  return { ...view, refetch };
}

describe("DocumentOutContent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.role = "OWNER";
  });

  it("shows loading and error states and retries a failed document query", () => {
    const view = setup({ data: undefined, isLoading: true });
    expect(screen.getByLabelText("Memuat data")).toHaveAttribute("aria-busy", "true");

    mocks.documentQueryResult = {
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error("Gagal memuat dokumen"),
      refetch: view.refetch,
    };
    view.rerender(<DocumentOutContent projectId="project-1" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Gagal memuat dokumen");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(view.refetch).toHaveBeenCalledOnce();
  });

  it("shows empty state and filters documents by selected category", () => {
    setup({ data: dataFor([]) });
    expect(screen.getByRole("heading", { name: "Belum ada file Quotation" })).toBeInTheDocument();
    expect(screen.getByText("Unggah satu atau beberapa file Quotation (PDF, Word, atau Excel maks. 5 MB/file).")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /BAST/ }));
    expect(mocks.documentQueryCalls.at(-1)?.[0]).toBe("project-1");
    expect(mocks.documentQueryCalls.at(-1)?.[1]).toEqual({ type: "BAST" as ProjectDocumentType });
    expect(screen.getByLabelText("Unggah BAST")).toBeInTheDocument();
  });

  it("opens previewable documents and delegates non-preview files to the file API", () => {
    setup();
    expect(screen.getByRole("heading", { name: "Document Out" })).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "Lihat / Unduh" })[0]!);
    expect(screen.getByRole("dialog", { name: "Pratinjau dokumen" })).toHaveTextContent("quotation.pdf");
    fireEvent.click(screen.getByRole("button", { name: "Tutup pratinjau" }));
    expect(screen.queryByRole("dialog", { name: "Pratinjau dokumen" })).not.toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "Buka / Unduh" })[0]!);
    expect(mocks.openContent).toHaveBeenCalledWith("/files/rekap.xlsx");
  });

  it("passes selected files and active category to upload and disables selection while uploading", () => {
    const view = setup();
    fireEvent.click(screen.getByRole("tab", { name: /BAST/ }));
    const file = new File(["doc"], "bast.pdf", { type: "application/pdf" });
    fireEvent.change(screen.getByLabelText("Unggah BAST"), { target: { files: [file] } });
    expect(mocks.uploadFiles).toHaveBeenCalledWith([file], "BAST");

    view.unmount();
    const pendingView = setup({ isUploading: true });
    expect(screen.getByText("Mengunggah...")).toBeInTheDocument();
    expect(screen.getByLabelText("Mengunggah...")).toBeDisabled();
    pendingView.unmount();
  });

  it("restricts the page to owners and removes mutations for a completed project", () => {
    mocks.role = "ADMIN";
    const restricted = setup({ data: dataFor([]) });
    expect(screen.getByText("Halaman Document Out hanya dapat diakses oleh Owner.")).toBeInTheDocument();
    expect(mocks.documentQueryCalls.at(-1)?.[2]).toEqual({ enabled: false });
    restricted.unmount();

    mocks.role = "OWNER";
    setup({ data: dataFor([]), status: "SELESAI" });
    expect(screen.getByText("Kategori Quotation belum memiliki file.")).toBeInTheDocument();
    expect(screen.queryByLabelText("Unggah Quotation")).not.toBeInTheDocument();
  });
});
