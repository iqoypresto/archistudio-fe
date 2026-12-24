import { beforeEach, describe, expect, it, vi } from "vitest";
import { siteManagerBootstrapApi } from "../api/site-manager-bootstrap.api";
import { useSiteManagerBootstrapQuery } from "../hooks/use-site-manager-bootstrap";
import { managerProjectApi } from "../../projects/api/manager-project.api";
import { useManagedProject, useManagedProjects, useManagerProjectFiles } from "../../projects/hooks/manager-project.hooks";

const dependencies = vi.hoisted(() => ({
  get: vi.fn(), useQuery: vi.fn((options: unknown) => options), placeholder: vi.fn(() => undefined),
}));
vi.mock("@/core/api/http-client", () => ({ api: { get: dependencies.get } }));
vi.mock("@tanstack/react-query", () => ({ useQuery: dependencies.useQuery }));
vi.mock("@/shared/lib/scoped-placeholder", () => ({ scopedPlaceholder: dependencies.placeholder }));

beforeEach(() => { dependencies.get.mockReset(); dependencies.useQuery.mockClear(); dependencies.placeholder.mockClear(); });
type QueryOptions = { queryKey: unknown[]; enabled?: boolean; staleTime?: number; gcTime?: number; queryFn: (context: { signal: AbortSignal }) => Promise<unknown>; placeholderData?: unknown };
function query(index = 0) { return dependencies.useQuery.mock.calls[index]?.[0] as QueryOptions; }

describe("site manager bootstrap and project data", () => {
  it("loads the bootstrap response and forwards cancellation", async () => {
    const signal = new AbortController().signal; const data = { role: "SITE_MANAGER", projects: [], areas: [] };
    dependencies.get.mockResolvedValue({ data: { data } });
    await expect(siteManagerBootstrapApi.get(signal)).resolves.toEqual(data);
    expect(dependencies.get).toHaveBeenCalledWith("/fields/site-manager/home", { signal });
  });

  it("configures the bootstrap query and can be disabled", async () => {
    const signal = new AbortController().signal; const data = { projects: [], areas: [] };
    dependencies.get.mockResolvedValue({ data: { data } });
    useSiteManagerBootstrapQuery(false);
    expect(query().enabled).toBe(false);
    expect(query().staleTime).toBe(60_000);
    expect(query().gcTime).toBe(300_000);
    await expect(query().queryFn({ signal })).resolves.toEqual(data);
    expect(dependencies.get).toHaveBeenCalledWith("/fields/site-manager/home", { signal });
  });

  it("loads project pages and details with their scoped query keys", async () => {
    const signal = new AbortController().signal; const list = { data: [], meta: {} }; const detail = { id: "p-1", name: "Project" };
    dependencies.get.mockResolvedValueOnce({ data: list }).mockResolvedValueOnce({ data: { data: detail } });
    useManagedProjects(2);
    expect(query(0).queryKey).toEqual(["site-manager", "projects", 2]);
    expect(dependencies.placeholder).toHaveBeenCalledWith(["site-manager", "projects", 2], { indices: [2] });
    await expect(query(0).queryFn({ signal })).resolves.toEqual(list);
    useManagedProject("p-1");
    expect(query(1).queryKey).toEqual(["site-manager", "project", "p-1"]);
    expect(query(1).enabled).toBe(true);
    await expect(query(1).queryFn({ signal })).resolves.toEqual(detail);
  });

  it("maps drawing files directly and filters/maps comms attachments", async () => {
    const signal = new AbortController().signal; const drawings = [{ id: "d1", fileName: "Plan.pdf", sizeBytes: 1 }];
    dependencies.get.mockResolvedValueOnce({ data: { data: drawings } });
    await expect(managerProjectApi.files("p-1", "drawings", "INBOUND", "plan", signal)).resolves.toEqual(drawings);
    expect(dependencies.get).toHaveBeenCalledWith("/fields/site-manager/projects/p-1/drawings", { params: { search: "plan" }, signal });

    dependencies.get.mockResolvedValueOnce({ data: { data: [
      { id: "comm-1", subject: "Fallback subject", attachmentStoredFileId: "file-1", attachmentName: null, attachmentMime: null, attachmentBytes: null, attachmentUploadedAt: null, attachmentContentPath: "/files/1" },
      { id: "comm-2", subject: "Named attachment", attachmentStoredFileId: "file-2", attachmentName: "Named.pdf", attachmentMime: "application/pdf", attachmentBytes: 900, attachmentUploadedAt: "2026-12-21", attachmentContentPath: "/files/2" },
      { id: "comm-3", subject: "No path", attachmentStoredFileId: "file-3", attachmentContentPath: null },
      { id: "comm-4", subject: "No id", attachmentStoredFileId: null, attachmentContentPath: "/files/4" },
    ] } });
    await expect(managerProjectApi.files("p-1", "comms", "OUTBOUND", "mail", signal)).resolves.toEqual([
      { id: "file-1", fileName: "Fallback subject", mimeType: "application/octet-stream", sizeBytes: 0, uploadedAt: null, contentPath: "/files/1" },
      { id: "file-2", fileName: "Named.pdf", mimeType: "application/pdf", sizeBytes: 900, uploadedAt: "2026-12-21", contentPath: "/files/2" },
    ]);
    expect(dependencies.get).toHaveBeenLastCalledWith("/fields/site-manager/projects/p-1/comms", { params: { direction: "OUTBOUND", search: "mail", attachmentsOnly: true }, signal });
  });

  it("configures project file queries and disables them without a project id", async () => {
    const signal = new AbortController().signal; const files = [{ id: "f1" }];
    dependencies.get.mockResolvedValue({ data: { data: files } });
    useManagerProjectFiles("p-1", "drawings", "OUTBOUND", "invoice");
    expect(query().enabled).toBe(true);
    expect(query().queryKey).toEqual(["site-manager", "project-files", "p-1", "drawings", "OUTBOUND", "invoice"]);
    expect(dependencies.placeholder).toHaveBeenCalledWith(["site-manager", "project-files", "p-1", "drawings", "OUTBOUND", "invoice"], { indices: [5] });
    await expect(query().queryFn({ signal })).resolves.toEqual(files);
    expect(dependencies.get).toHaveBeenCalledWith("/fields/site-manager/projects/p-1/drawings", { params: { search: "invoice" }, signal });
    dependencies.useQuery.mockClear();
    useManagedProject("");
    expect(query().enabled).toBe(false);
    dependencies.useQuery.mockClear();
    useManagerProjectFiles("", "drawings", "INBOUND", "");
    expect(query().enabled).toBe(false);
  });
});
