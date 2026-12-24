// @vitest-environment jsdom

import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthUserProfile } from "@/core/types/auth.types";
import type { CommsEntryItem, CommsFilterParams, CreateCommsPayload, UpdateCommsPayload } from "@/workspaces/office/features/projects/types/comms.types";
import { CommsContent } from "../CommsContent";

const mocks = vi.hoisted(() => ({
  projectQuery: vi.fn(),
  commsQuery: vi.fn(),
  createMutation: vi.fn(),
  updateMutation: vi.fn(),
  createMutate: vi.fn(),
  updateMutate: vi.fn(),
  openContent: vi.fn(),
  user: null as AuthUserProfile | null,
}));

vi.mock("@/core/auth/auth.store", () => ({
  useAuthStore: (selector: (state: { user: AuthUserProfile | null }) => unknown) => selector({ user: mocks.user }),
}));

vi.mock("@/workspaces/office/features/projects/hooks/project.hooks", () => ({ useProjectDetailQuery: mocks.projectQuery }));
vi.mock("@/workspaces/office/features/projects/hooks/comms.hooks", () => ({
  useProjectCommsQuery: mocks.commsQuery,
  useCreateCommsMutation: mocks.createMutation,
  useUpdateCommsMutation: mocks.updateMutation,
}));
vi.mock("@/core/api/file.api", () => ({ fileApi: { openContent: mocks.openContent } }));

vi.mock("@/shared/components/ui/PageInfoDialog", () => ({ PageInfoDialog: ({ title }: { title: string }) => <button type="button">{title}</button> }));
vi.mock("@/workspaces/office/features/projects/components/ProjectChildBackLink", () => ({
  ProjectChildBackLink: ({ projectId }: { projectId: string }) => <a href={`/office/projects/${projectId}`}>Back to project</a>,
}));

vi.mock("../CommsFiltersBar", () => ({
  CommsFiltersBar: ({ search, dateFrom, dateTo, direction, hideDirectionFilter, onSearchChange, onDateFromChange, onDateToChange, onDirectionChange, onReset }: {
    search: string;
    dateFrom: string;
    dateTo: string;
    direction: string;
    hideDirectionFilter: boolean;
    onSearchChange: (value: string) => void;
    onDateFromChange: (value: string) => void;
    onDateToChange: (value: string) => void;
    onDirectionChange: (value: string) => void;
    onReset: () => void;
  }) => (
    <div>
      <output aria-label="Current comms filters">{search}|{dateFrom}|{dateTo}|{direction || "all"}|{String(hideDirectionFilter)}</output>
      <button type="button" onClick={() => onSearchChange("bridge update")}>Set search</button>
      <button type="button" onClick={() => onDateFromChange("2026-12-01")}>Set start date</button>
      <button type="button" onClick={() => onDateToChange("2026-12-07")}>Set end date</button>
      <button type="button" onClick={() => onDirectionChange("OUTBOUND")}>Set outbound</button>
      <button type="button" onClick={onReset}>Reset comms filters</button>
    </div>
  ),
}));

vi.mock("../CommsFormModal", () => ({
  CommsFormModal: ({ isOpen, fixedDirection, entryToEdit, onClose, onSubmitCreate, onSubmitUpdate, isSubmitting }: {
    isOpen: boolean;
    fixedDirection?: "INBOUND" | "OUTBOUND";
    entryToEdit: CommsEntryItem | null;
    onClose: () => void;
    onSubmitCreate: (payload: CreateCommsPayload) => void;
    onSubmitUpdate: (id: string, payload: UpdateCommsPayload) => void;
    isSubmitting: boolean;
  }) => isOpen ? (
    <section role="dialog" aria-label="Comms form">
      <p>{entryToEdit ? `Editing ${entryToEdit.subject}` : "Creating comms entry"}</p>
      <p>Direction scope: {fixedDirection ?? "any"}</p>
      <button type="button" disabled={isSubmitting} onClick={() => onSubmitCreate({ entryDate: "2026-12-23", direction: fixedDirection ?? "INBOUND", subject: "New subject" })}>Submit create</button>
      <button type="button" disabled={isSubmitting} onClick={() => onSubmitUpdate(entryToEdit?.id ?? "missing", { subject: "Updated subject" })}>Submit update</button>
      <button type="button" onClick={onClose}>Close form</button>
    </section>
  ) : null,
}));

vi.mock("@/shared/components/files/ProjectFilePreviewDialog", () => ({
  ProjectFilePreviewDialog: ({ file, onClose }: { file: { fileName: string } | null; onClose: () => void }) => file ? (
    <div role="dialog" aria-label="Attachment preview">
      <p>Previewing {file.fileName}</p>
      <button type="button" onClick={onClose}>Close attachment preview</button>
    </div>
  ) : null,
}));

const owner: AuthUserProfile = {
  id: "owner-1", name: "Ayu Owner", username: "ayu", phone: "08123456789", role: "OWNER", jobTitle: "Owner",
};

const entry: CommsEntryItem = {
  id: "comms-1",
  projectId: "project-1",
  direction: "INBOUND",
  entryDate: "2026-12-20T00:00:00.000Z",
  subject: "Revisi denah diterima",
  note: "Tim dapat melanjutkan pekerjaan.",
  attachmentStoredFileId: "stored-1",
  attachmentName: "approval.pdf",
  attachmentMime: "application/pdf",
  attachmentBytes: 1024,
  attachmentUploadedAt: null,
  attachmentContentPath: "/files/approval.pdf",
  createdBy: { id: owner.id, name: owner.name, role: owner.role },
  updatedBy: null,
  createdAt: "2026-12-20T00:00:00.000Z",
  updatedAt: "2026-12-20T00:00:00.000Z",
};

function setQuery(data: CommsEntryItem[] | undefined, overrides: Record<string, unknown> = {}) {
  mocks.commsQuery.mockReturnValue({
    data,
    isLoading: false,
    isError: false,
    error: undefined,
    refetch: vi.fn(),
    ...overrides,
  });
}

function latestFilterParams(): CommsFilterParams | undefined {
  return mocks.commsQuery.mock.calls.at(-1)?.[1] as CommsFilterParams | undefined;
}

describe("CommsContent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.user = owner;
    mocks.projectQuery.mockReturnValue({ data: { id: "project-1", code: "PRJ-01", name: "Gedung Utama", status: "BERJALAN" } });
    setQuery([entry]);
    mocks.createMutation.mockImplementation((_projectId: string, onSuccess?: () => void) => ({
      isPending: false,
      mutate: (payload: CreateCommsPayload) => { mocks.createMutate(payload); onSuccess?.(); },
    }));
    mocks.updateMutation.mockImplementation((_projectId: string, onSuccess?: () => void) => ({
      isPending: false,
      mutate: (payload: { commsId: string; payload: UpdateCommsPayload }) => { mocks.updateMutate(payload); onSuccess?.(); },
    }));
  });

  afterEach(() => vi.useRealTimers());

  it("shows the access denial view and disables the query when the role cannot view Comms", () => {
    mocks.user = null;
    render(<CommsContent projectId="project-1" />);

    expect(screen.getByText("Anda tidak memiliki akses ke modul komunikasi proyek ini.")).toBeInTheDocument();
    expect(mocks.commsQuery).toHaveBeenCalledWith("project-1", {}, { enabled: false }, "office");
    expect(screen.queryByRole("button", { name: "Tambah Catatan" })).not.toBeInTheDocument();
  });

  it("shows loading and lets the user retry a failed request", () => {
    const refetch = vi.fn();
    setQuery(undefined, { isLoading: true, refetch });
    const { rerender } = render(<CommsContent projectId="project-1" fixedDirection="INBOUND" />);
    expect(screen.getByLabelText("Memuat data")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Comms In" })).toBeInTheDocument();

    setQuery(undefined, { isError: true, error: new Error("Comms service unavailable"), refetch });
    rerender(<CommsContent projectId="project-1" fixedDirection="INBOUND" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Comms service unavailable");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(refetch).toHaveBeenCalledOnce();
  });

  it("shows the empty state and opens a scoped create form", () => {
    setQuery([]);
    render(<CommsContent projectId="project-1" fixedDirection="OUTBOUND" />);

    expect(screen.getByRole("heading", { name: "Comms Out" })).toBeInTheDocument();
    expect(screen.getByText("Belum ada catatan Comms Out")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Tambah Catatan" })[0]);
    expect(screen.getByRole("dialog", { name: "Comms form" })).toHaveTextContent("Direction scope: OUTBOUND");
    fireEvent.click(screen.getByRole("button", { name: "Submit create" }));
    expect(mocks.createMutate).toHaveBeenCalledWith({ entryDate: "2026-12-23", direction: "OUTBOUND", subject: "New subject" });
    expect(screen.queryByRole("dialog", { name: "Comms form" })).not.toBeInTheDocument();
  });

  it("renders entries, opens an editable form, and submits an update", () => {
    render(<CommsContent projectId="project-1" />);

    expect(screen.getByRole("heading", { name: "Comms Project" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Revisi denah diterima" })).toBeInTheDocument();
    expect(screen.getByText("Masuk")).toBeInTheDocument();
    expect(screen.getByText("Ayu Owner (Owner)")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ubah" }));
    expect(screen.getByRole("dialog", { name: "Comms form" })).toHaveTextContent("Editing Revisi denah diterima");
    fireEvent.click(screen.getByRole("button", { name: "Submit update" }));
    expect(mocks.updateMutate).toHaveBeenCalledWith({ commsId: "comms-1", payload: { subject: "Updated subject" } });
    expect(screen.queryByRole("dialog", { name: "Comms form" })).not.toBeInTheDocument();
  });

  it("previews supported attachments and closes the preview", () => {
    render(<CommsContent projectId="project-1" />);

    fireEvent.click(screen.getByRole("button", { name: "approval.pdf" }));
    expect(screen.getByRole("dialog", { name: "Attachment preview" })).toHaveTextContent("Previewing approval.pdf");
    expect(mocks.openContent).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Close attachment preview" }));
    expect(screen.queryByRole("dialog", { name: "Attachment preview" })).not.toBeInTheDocument();
  });

  it("debounces search and combines date and direction filters, preserving a fixed direction", () => {
    vi.useFakeTimers();
    const { rerender } = render(<CommsContent projectId="project-1" fixedDirection="INBOUND" />);
    expect(screen.getByLabelText("Current comms filters")).toHaveTextContent("|||INBOUND|true");
    fireEvent.click(screen.getByRole("button", { name: "Set start date" }));
    fireEvent.click(screen.getByRole("button", { name: "Set end date" }));
    fireEvent.click(screen.getByRole("button", { name: "Set outbound" }));
    expect(latestFilterParams()).toMatchObject({ dateFrom: "2026-12-01", dateTo: "2026-12-07", direction: "INBOUND" });

    fireEvent.click(screen.getByRole("button", { name: "Set search" }));
    act(() => vi.advanceTimersByTime(300));
    expect(latestFilterParams()).toMatchObject({ search: "bridge update", direction: "INBOUND" });

    fireEvent.click(screen.getByRole("button", { name: "Reset comms filters" }));
    act(() => vi.advanceTimersByTime(300));
    expect(latestFilterParams()).toMatchObject({ direction: "INBOUND" });
    expect(latestFilterParams()?.search).toBeUndefined();
    expect(latestFilterParams()?.dateFrom).toBeUndefined();

    rerender(<CommsContent projectId="project-1" />);
    expect(screen.getByLabelText("Current comms filters")).toHaveTextContent("|||all|false");
  });

  it("hides mutation controls for completed projects and still shows read-only entries", () => {
    mocks.projectQuery.mockReturnValue({ data: { id: "project-1", code: "PRJ-01", name: "Gedung Utama", status: "SELESAI" } });
    render(<CommsContent projectId="project-1" />);

    expect(screen.getByRole("button", { name: "Tentang Comms Project" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tambah Catatan" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Revisi denah diterima" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ubah" })).not.toBeInTheDocument();
  });
});
