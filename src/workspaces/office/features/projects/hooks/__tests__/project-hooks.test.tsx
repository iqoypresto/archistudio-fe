// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { toast } from "sonner";
import {
  useAreaAssignmentsQuery,
  useAssignSiteManagerMutation,
  useAssignSupervisorMutation,
  useCreateAreaMutation,
  useProjectAreasQuery,
  useUpdateAreaMutation,
} from "../area.hooks";
import {
  useCommsAttachmentUpload,
  useCreateCommsMutation,
  useProjectCommsQuery,
  useUpdateCommsMutation,
} from "../comms.hooks";
import {
  useArchiveDrawingMutation,
  useDrawingUpload,
  useProjectDrawingsQuery,
} from "../drawing.hooks";
import {
  useDeleteProjectDocumentMutation,
  useProjectDocumentUpload,
  useProjectDocumentsQuery,
} from "../project-document.hooks";
import {
  useCreateProjectMutation,
  useProjectDetailQuery,
  useProjectsQuery,
  useUpdateProjectMutation,
} from "../project.hooks";

const mocks = vi.hoisted(() => ({
  areaApi: {
    getAreasByProject: vi.fn(), createArea: vi.fn(), updateArea: vi.fn(),
    assignSupervisor: vi.fn(), assignSiteManager: vi.fn(), getAssignmentHistory: vi.fn(),
  },
  commsApi: { getEntries: vi.fn(), createEntry: vi.fn(), updateEntry: vi.fn(), uploadAttachment: vi.fn() },
  drawingApi: { getDrawings: vi.fn(), archiveDrawing: vi.fn(), uploadDrawing: vi.fn(), createDrawing: vi.fn() },
  projectDocumentApi: { getDocumentView: vi.fn(), deleteDocument: vi.fn(), uploadDocument: vi.fn(), createDocument: vi.fn() },
  projectApi: { getProjects: vi.fn(), getProjectById: vi.fn(), createProject: vi.fn(), updateProject: vi.fn() },
  validateComms: vi.fn(), validateDrawingType: vi.fn(), validateDrawingSize: vi.fn(),
  validateDocument: vi.fn(), documentLabel: vi.fn(), imageCompression: vi.fn(),
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

vi.mock("@/workspaces/office/features/projects/api/area.api", () => ({ areaApi: mocks.areaApi }));
vi.mock("@/workspaces/office/features/projects/api/comms.api", () => ({ commsApi: mocks.commsApi }));
vi.mock("@/workspaces/office/features/projects/api/drawing.api", () => ({ drawingApi: mocks.drawingApi }));
vi.mock("@/workspaces/office/features/projects/api/project-document.api", () => ({ projectDocumentApi: mocks.projectDocumentApi }));
vi.mock("@/workspaces/office/features/projects/api/project.api", () => ({ projectApi: mocks.projectApi }));
vi.mock("@/workspaces/office/features/projects/schemas/comms.validation", () => ({ validateCommsAttachmentFile: mocks.validateComms }));
vi.mock("@/workspaces/office/features/projects/schemas/drawing.validation", () => ({
  validateDrawingFileType: mocks.validateDrawingType,
  validateCompressedDrawingSize: mocks.validateDrawingSize,
}));
vi.mock("@/workspaces/office/features/projects/schemas/project-document.validation", () => ({
  validateProjectDocumentFile: mocks.validateDocument,
  getDocumentTypeLabel: mocks.documentLabel,
}));
vi.mock("browser-image-compression", () => ({ default: mocks.imageCompression }));
vi.mock("sonner", () => ({ toast: mocks.toast }));

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  function wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  }
  return { client, wrapper };
}

const file = (name: string, type = "application/pdf", size = 10) => new File([new Uint8Array(size)], name, { type });

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Office project data hooks", () => {
  it("loads areas for a selected surface and keeps empty project queries disabled", async () => {
    mocks.areaApi.getAreasByProject.mockResolvedValue([{ id: "area-1" }]);
    const { wrapper } = setup();
    const active = renderHook(() => useProjectAreasQuery("project-1", "fields/supervisor"), { wrapper });
    await waitFor(() => expect(active.result.current.data).toEqual([{ id: "area-1" }]));
    expect(mocks.areaApi.getAreasByProject).toHaveBeenCalledWith("project-1", "fields/supervisor");

    const disabled = renderHook(() => useProjectAreasQuery(""), { wrapper });
    expect(disabled.result.current.fetchStatus).toBe("idle");
    expect(mocks.areaApi.getAreasByProject).toHaveBeenCalledOnce();
  });

  it("loads assignment history and leaves a null area query disabled", async () => {
    mocks.areaApi.getAssignmentHistory.mockResolvedValue([{ id: "assignment-1" }]);
    const { wrapper } = setup();
    const active = renderHook(() => useAreaAssignmentsQuery("area-1"), { wrapper });
    await waitFor(() => expect(active.result.current.data).toEqual([{ id: "assignment-1" }]));
    expect(mocks.areaApi.getAssignmentHistory).toHaveBeenCalledWith("area-1");

    const disabled = renderHook(() => useAreaAssignmentsQuery(null), { wrapper });
    expect(disabled.result.current.fetchStatus).toBe("idle");
  });

  it("passes comms filters, surface, and abort signal; respects an explicit disabled option", async () => {
    mocks.commsApi.getEntries.mockResolvedValue([{ id: "comms-1" }]);
    const { wrapper } = setup();
    const params = { direction: "INBOUND" } as never;
    const active = renderHook(() => useProjectCommsQuery("project-1", params, undefined, "fields/site-manager"), { wrapper });
    await waitFor(() => expect(active.result.current.data).toEqual([{ id: "comms-1" }]));
    expect(mocks.commsApi.getEntries).toHaveBeenCalledWith("project-1", params, "fields/site-manager", expect.any(AbortSignal));

    const disabled = renderHook(() => useProjectCommsQuery("project-2", undefined, { enabled: false }), { wrapper });
    expect(disabled.result.current.fetchStatus).toBe("idle");
  });

  it("loads drawings with their surface and keeps an empty project disabled", async () => {
    mocks.drawingApi.getDrawings.mockResolvedValue([{ id: "drawing-1" }]);
    const { wrapper } = setup();
    const active = renderHook(() => useProjectDrawingsQuery("project-1", { status: "ACTIVE" } as never, undefined, "fields/site-manager"), { wrapper });
    await waitFor(() => expect(active.result.current.data).toEqual([{ id: "drawing-1" }]));
    expect(mocks.drawingApi.getDrawings).toHaveBeenCalledWith("project-1", { status: "ACTIVE" }, "fields/site-manager", expect.any(AbortSignal));

    const disabled = renderHook(() => useProjectDrawingsQuery(""), { wrapper });
    expect(disabled.result.current.fetchStatus).toBe("idle");
  });

  it("loads project documents and respects empty IDs and the enabled option", async () => {
    mocks.projectDocumentApi.getDocumentView.mockResolvedValue([{ id: "doc-1" }]);
    const { wrapper } = setup();
    const active = renderHook(() => useProjectDocumentsQuery("project-1", { type: "BAST" } as never), { wrapper });
    await waitFor(() => expect(active.result.current.data).toEqual([{ id: "doc-1" }]));
    expect(mocks.projectDocumentApi.getDocumentView).toHaveBeenCalledWith("project-1", { type: "BAST" });

    const disabled = renderHook(() => useProjectDocumentsQuery("project-2", undefined, { enabled: false }), { wrapper });
    const noId = renderHook(() => useProjectDocumentsQuery(""), { wrapper });
    expect(disabled.result.current.fetchStatus).toBe("idle");
    expect(noId.result.current.fetchStatus).toBe("idle");
  });

  it("loads project lists with options and keeps detail queries disabled without an ID", async () => {
    const response = { items: [{ id: "project-1" }], total: 1 };
    mocks.projectApi.getProjects.mockResolvedValue(response);
    mocks.projectApi.getProjectById.mockResolvedValue({ id: "project-1", name: "Project" });
    const { wrapper } = setup();
    const params = { page: 1 } as never;
    const list = renderHook(() => useProjectsQuery(params, { surface: "fields/supervisor", staleTime: 1000, keepPreviousData: true }), { wrapper });
    await waitFor(() => expect(list.result.current.data).toEqual(response));
    expect(mocks.projectApi.getProjects).toHaveBeenCalledWith(params, "fields/supervisor", expect.any(AbortSignal));

    const detail = renderHook(() => useProjectDetailQuery("project-1", "fields/supervisor"), { wrapper });
    await waitFor(() => expect(detail.result.current.data).toEqual({ id: "project-1", name: "Project" }));
    expect(mocks.projectApi.getProjectById).toHaveBeenCalledWith("project-1", "fields/supervisor");
    const noId = renderHook(() => useProjectDetailQuery(""), { wrapper });
    expect(noId.result.current.fetchStatus).toBe("idle");
  });
});

describe("Office project mutations", () => {
  it("creates an area, invalidates project caches, invokes the callback, and reports errors", async () => {
    const area = { id: "area-1" };
    mocks.areaApi.createArea.mockResolvedValue(area);
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const callback = vi.fn();
    const { result } = renderHook(() => useCreateAreaMutation("project-1", callback), { wrapper });
    await act(async () => { await result.current.mutateAsync({ name: "Tower" } as never); });
    expect(mocks.areaApi.createArea).toHaveBeenCalledWith("project-1", { name: "Tower" });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.areas.projectBase });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.projects.all });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.users.all });
    expect(callback).toHaveBeenCalledOnce();
    expect(toast.success).toHaveBeenCalledWith("Area baru berhasil ditambahkan.");

    mocks.areaApi.createArea.mockRejectedValueOnce(new Error("Area ditolak"));
    await act(async () => { await expect(result.current.mutateAsync({ name: "Invalid" } as never)).rejects.toThrow("Area ditolak"); });
    expect(toast.error).toHaveBeenCalledWith("Area ditolak");
  });

  it("updates an area and assigns a supervisor and site manager", async () => {
    mocks.areaApi.updateArea.mockResolvedValue({ id: "area-1" });
    mocks.areaApi.assignSupervisor.mockResolvedValue({ id: "assignment-1" });
    mocks.areaApi.assignSiteManager.mockResolvedValue({ id: "manager-assignment-1" });
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const update = renderHook(() => useUpdateAreaMutation("project-1"), { wrapper });
    await act(async () => { await update.result.current.mutateAsync({ areaId: "area-1", payload: { name: "North" } as never }); });
    expect(mocks.areaApi.updateArea).toHaveBeenCalledWith("area-1", { name: "North" });

    const supervisor = renderHook(() => useAssignSupervisorMutation("project-1"), { wrapper });
    await act(async () => { await supervisor.result.current.mutateAsync({ areaId: "area-1", payload: { supervisorId: "s-1" } as never }); });
    expect(mocks.areaApi.assignSupervisor).toHaveBeenCalledWith("area-1", { supervisorId: "s-1" });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.users.all });

    const manager = renderHook(() => useAssignSiteManagerMutation(), { wrapper });
    await act(async () => { await manager.result.current.mutateAsync({ areaId: "area-1", payload: { siteManagerId: "m-1" } as never }); });
    expect(mocks.areaApi.assignSiteManager).toHaveBeenCalledWith("area-1", { siteManagerId: "m-1" });
    expect(toast.success).toHaveBeenCalledWith("Site Manager berhasil ditugaskan ke area.");
  });

  it("creates and updates comms entries with the configured surface", async () => {
    mocks.commsApi.createEntry.mockResolvedValue({ id: "comms-1" });
    mocks.commsApi.updateEntry.mockResolvedValue({ id: "comms-1" });
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const create = renderHook(() => useCreateCommsMutation("project-1", undefined, "fields/site-manager"), { wrapper });
    await act(async () => { await create.result.current.mutateAsync({ subject: "Visit" } as never); });
    expect(mocks.commsApi.createEntry).toHaveBeenCalledWith("project-1", { subject: "Visit" }, "fields/site-manager");
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.comms.project("fields/site-manager", "project-1") });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.projects.detail("office", "project-1") });

    const update = renderHook(() => useUpdateCommsMutation("project-1"), { wrapper });
    await act(async () => { await update.result.current.mutateAsync({ commsId: "comms-1", payload: { subject: "Updated" } as never }); });
    expect(mocks.commsApi.updateEntry).toHaveBeenCalledWith("comms-1", { subject: "Updated" }, "office");
    expect(toast.success).toHaveBeenCalledWith("Catatan Comms berhasil diperbarui.");
  });

  it("validates Comms attachments and returns metadata on success or an error on failure", async () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useCommsAttachmentUpload("project-1"), { wrapper });
    const invalid = file("bad.txt", "text/plain");
    mocks.validateComms.mockReturnValueOnce({ valid: false, message: "Format salah" });
    await act(async () => { await expect(result.current.uploadFile(invalid)).resolves.toBeNull(); });
    expect(result.current.errorMessage).toBe("Format salah");
    expect(mocks.commsApi.uploadAttachment).not.toHaveBeenCalled();

    const valid = file("quote.pdf");
    mocks.validateComms.mockReturnValueOnce({ valid: true });
    mocks.commsApi.uploadAttachment.mockResolvedValueOnce({ storedFileId: "stored-1" });
    let uploaded;
    await act(async () => { uploaded = await result.current.uploadFile(valid); });
    expect(uploaded).toEqual({ storedFileId: "stored-1", fileName: "quote.pdf", mimeType: "application/pdf", sizeBytes: 10 });
    expect(result.current.isUploading).toBe(false);

    mocks.validateComms.mockReturnValueOnce({ valid: true });
    mocks.commsApi.uploadAttachment.mockRejectedValueOnce("offline");
    await act(async () => { await expect(result.current.uploadFile(valid)).resolves.toBeNull(); });
    expect(result.current.errorMessage).toBe("Gagal mengunggah lampiran.");
    act(() => result.current.clearError());
    expect(result.current.errorMessage).toBeNull();
  });

  it("archives drawings and uploads only supported compressed files", async () => {
    mocks.drawingApi.archiveDrawing.mockResolvedValue(undefined);
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const archive = renderHook(() => useArchiveDrawingMutation("project-1"), { wrapper });
    await act(async () => { await archive.result.current.mutateAsync("drawing-1"); });
    expect(mocks.drawingApi.archiveDrawing).toHaveBeenCalledWith("drawing-1");
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.drawings.project("office", "project-1") });

    const upload = renderHook(() => useDrawingUpload("project-1"), { wrapper });
    mocks.validateDrawingType.mockReturnValueOnce({ valid: false, message: "Jenis salah" });
    await act(async () => { await expect(upload.result.current.uploadDrawing(file("x.txt", "text/plain"))).resolves.toBe(false); });
    expect(mocks.imageCompression).not.toHaveBeenCalled();

    mocks.validateDrawingType.mockReturnValueOnce({ valid: true, mimeType: "image/png" });
    mocks.imageCompression.mockResolvedValueOnce(file("plan.png", "image/png", 100));
    mocks.validateDrawingSize.mockReturnValueOnce({ valid: true });
    mocks.drawingApi.uploadDrawing.mockResolvedValueOnce({ storedFileId: "stored-drawing" });
    mocks.drawingApi.createDrawing.mockResolvedValueOnce({ id: "drawing-2" });
    await act(async () => { await expect(upload.result.current.uploadDrawing(file("plan.png", "image/png"))).resolves.toBe(true); });
    expect(mocks.drawingApi.uploadDrawing).toHaveBeenCalledWith("project-1", expect.any(File), "plan.png", "image/png");
    expect(mocks.drawingApi.createDrawing).toHaveBeenCalledWith("project-1", { storedFileId: "stored-drawing" });
    expect(upload.result.current.isUploading).toBe(false);
  });

  it("stops drawing uploads for oversize compression and reports thrown compression errors", async () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useDrawingUpload("project-1"), { wrapper });
    mocks.validateDrawingType.mockReturnValue({ valid: true, mimeType: "image/jpeg" });
    mocks.imageCompression.mockResolvedValueOnce(file("large.jpg", "image/jpeg", 100));
    mocks.validateDrawingSize.mockReturnValueOnce({ valid: false, message: "Terlalu besar" });
    await act(async () => { await expect(result.current.uploadDrawing(file("large.jpg", "image/jpeg"))).resolves.toBe(false); });
    expect(toast.error).toHaveBeenCalledWith("Terlalu besar");
    expect(mocks.drawingApi.uploadDrawing).not.toHaveBeenCalled();

    mocks.imageCompression.mockRejectedValueOnce(new Error("Kompresi gagal"));
    await act(async () => { await expect(result.current.uploadDrawing(file("plan.jpg", "image/jpeg"))).resolves.toBe(false); });
    expect(toast.error).toHaveBeenCalledWith("Kompresi gagal");
    expect(result.current.isUploading).toBe(false);
  });

  it("deletes project documents and uploads a batch while skipping invalid files", async () => {
    mocks.projectDocumentApi.deleteDocument.mockResolvedValue(undefined);
    mocks.projectDocumentApi.uploadDocument.mockResolvedValue({ storedFileId: "stored-doc" });
    mocks.projectDocumentApi.createDocument.mockResolvedValue({ id: "doc-1" });
    mocks.validateDocument.mockReturnValue({ valid: true });
    mocks.documentLabel.mockReturnValue("Quotation");
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const onDeleted = vi.fn();
    const remove = renderHook(() => useDeleteProjectDocumentMutation("project-1", onDeleted), { wrapper });
    await act(async () => { await remove.result.current.mutateAsync("doc-1"); });
    expect(mocks.projectDocumentApi.deleteDocument).toHaveBeenCalledWith("doc-1");
    expect(onDeleted).toHaveBeenCalledOnce();

    const upload = renderHook(() => useProjectDocumentUpload("project-1"), { wrapper });
    await act(async () => { await upload.result.current.uploadFiles([], "QUOTATION"); });
    expect(mocks.validateDocument).not.toHaveBeenCalled();
    mocks.validateDocument.mockReturnValueOnce({ valid: false, message: "Format salah" }).mockReturnValueOnce({ valid: true });
    await act(async () => { await upload.result.current.uploadFiles([file("bad.zip", "application/zip"), file("quote.pdf")], "QUOTATION"); });
    expect(mocks.projectDocumentApi.uploadDocument).toHaveBeenCalledWith("project-1", "QUOTATION", expect.any(File));
    expect(mocks.projectDocumentApi.createDocument).toHaveBeenCalledWith("project-1", { type: "QUOTATION", storedFileId: "stored-doc" });
    expect(toast.error).toHaveBeenCalledWith("bad.zip: Format salah");
    expect(toast.success).toHaveBeenCalledWith("1 file Quotation berhasil diunggah.");
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.projectDocuments.project("project-1") });
    expect(upload.result.current.isUploading).toBe(false);
  });

  it("reports project document upload failures and does not invalidate when none succeeded", async () => {
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const { result } = renderHook(() => useProjectDocumentUpload("project-1"), { wrapper });
    mocks.validateDocument.mockReturnValueOnce({ valid: true });
    mocks.projectDocumentApi.uploadDocument.mockRejectedValueOnce("offline");
    await act(async () => { await result.current.uploadFiles([file("quote.pdf")], "BAST"); });
    expect(toast.error).toHaveBeenCalledWith("Gagal mengunggah dokumen.");
    expect(invalidate).not.toHaveBeenCalled();
    expect(result.current.isUploading).toBe(false);
  });

  it("creates and updates projects with callbacks and cache invalidation", async () => {
    const created = { id: "project-1", name: "Project" };
    mocks.projectApi.createProject.mockResolvedValue(created);
    mocks.projectApi.updateProject.mockResolvedValue({ id: "project-1", name: "Updated" });
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const onCreated = vi.fn();
    const create = renderHook(() => useCreateProjectMutation(onCreated), { wrapper });
    await act(async () => { await create.result.current.mutateAsync({ name: "Project" } as never); });
    expect(mocks.projectApi.createProject).toHaveBeenCalledWith({ name: "Project" });
    expect(onCreated).toHaveBeenCalledWith(created);
    expect(toast.info).toHaveBeenCalledWith("Project tersimpan. Menyiapkan seluruh folder project…");
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.projects.all });

    const update = renderHook(() => useUpdateProjectMutation(), { wrapper });
    await act(async () => { await update.result.current.mutateAsync({ id: "project-1", payload: { name: "Updated" } as never }); });
    expect(mocks.projectApi.updateProject).toHaveBeenCalledWith("project-1", { name: "Updated" });
    expect(toast.success).toHaveBeenCalledWith("Data project berhasil diperbarui.");
  });
});
