// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ManagerObligations } from "../../types/site-manager-report.types";
import { SiteManagerObligationList } from "../SiteManagerObligationList";

const state = vi.hoisted(() => ({
  query: { data: null as ManagerObligations | null, isPlaceholderData: false, isFetching: false, isLoading: false, isError: false, error: null as Error | null, refetch: vi.fn() },
  bootstrap: { data: { areas: [{ area: { project: { id: "project-1", status: "BERJALAN" } } }] } as { areas: { area: { project: { id: string; status: string } } }[] } | undefined },
  onPage: vi.fn(),
}));
vi.mock("@/workspaces/fields/site-manager/features/reports/hooks/site-manager-report.hooks", () => ({ useSiteManagerReportObligationsQuery: () => state.query }));
vi.mock("@/workspaces/fields/site-manager/features/home/hooks/use-site-manager-bootstrap", () => ({ useSiteManagerBootstrapQuery: () => state.bootstrap }));
vi.mock("../ManagerUrgentBanner", () => ({ ManagerUrgentBanner: () => <p>Urgent banner</p> }));
vi.mock("../ManagerObligationCard", () => ({ ManagerObligationCard: ({ item }: { item: { area: { name: string }; weekStart: string } }) => <li>{item.area.name} {item.weekStart}</li> }));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerPagination", () => ({ ManagerPagination: ({ page, onPage, label }: { page: number; onPage: (target: number) => void; label: string }) => <button aria-label={label} onClick={() => onPage(page + 1)}>Page next</button> }));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerAsyncStateView", () => ({
  ManagerAsyncStateView: ({ data, isLoading, isError, onRetry, isEmpty, children, emptyTitle, emptyDescription }: { data?: unknown[]; isLoading: boolean; isError: boolean; onRetry: () => void; isEmpty?: (items: unknown[]) => boolean; children: (items: unknown[]) => ReactNode; emptyTitle: string; emptyDescription: string }) => isLoading ? <p role="status">Loading obligations</p> : isError ? <div role="alert"><p>Failed obligations</p><button onClick={onRetry}>Retry obligations</button></div> : !data || (isEmpty?.(data) ?? false) ? <div><h3>{emptyTitle}</h3><p>{emptyDescription}</p></div> : children(data),
}));

const data: ManagerObligations = {
  items: [{ area: { id: "area-1", code: "A-1", name: "Area Barat", project: { id: "project-1", code: "P-1", name: "Proyek Satu" } }, weekStart: "2026-12-21", weekEnd: "2026-12-27", periodLabel: "21–27 Des 2026", deadlineAt: "2026-12-27", deadlineLabel: "27 Des 2026", submissionState: "MISSING", timeliness: "DUE", statusTone: "due", statusLabel: "Belum dikirim", actionLabel: "Buat laporan", canCreate: true, status: "DUE", reportId: null, submittedAt: null }],
  summary: { currentWeekMissing: 1, overdueMissing: 0, totalMissing: 1 }, projects: [],
  meta: { page: 1, pageSize: 20, totalItems: 1, totalPages: 2, hasNextPage: true, hasPreviousPage: false },
};

describe("SiteManagerObligationList", () => {
  beforeEach(() => {
    state.query = { data, isPlaceholderData: false, isFetching: false, isLoading: false, isError: false, error: null, refetch: vi.fn() };
    state.bootstrap = { data: { areas: [{ area: { project: { id: "project-1", status: "BERJALAN" } } }] } };
    state.onPage.mockReset();
  });

  it("shows list cards, project filter, urgent banner and pagination", () => {
    render(<SiteManagerObligationList filters={{ projectId: "project-1", page: 1 }} onPage={state.onPage} projectFilter={<button>Projects</button>} />);
    expect(screen.getByText("Urgent banner")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Daftar Kewajiban" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Projects" })).toBeInTheDocument();
    expect(screen.getByText("Area Barat 2026-12-21")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Halaman kewajiban laporan" }));
    expect(state.onPage).toHaveBeenCalledWith(2);
  });

  it("shows loading, empty and error states and retries failed requests", () => {
    state.query.isLoading = true;
    const { rerender } = render(<SiteManagerObligationList />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading obligations");
    state.query.isLoading = false;
    state.query.data = { ...data, items: [], meta: { ...data.meta, totalPages: 1 } };
    rerender(<SiteManagerObligationList />);
    expect(screen.getByRole("heading", { name: "Tidak ada kewajiban pada pilihan ini" })).toBeInTheDocument();
    state.query.isError = true;
    rerender(<SiteManagerObligationList />);
    fireEvent.click(screen.getByRole("button", { name: "Retry obligations" }));
    expect(state.query.refetch).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: "Halaman kewajiban laporan" })).not.toBeInTheDocument();
  });

  it("hides urgent banner and explains when projects are still preparing", () => {
    state.query.data = { ...data, items: [], meta: { ...data.meta, totalPages: 1 } };
    state.bootstrap = { data: { areas: [{ area: { project: { id: "project-1", status: "PERSIAPAN" } } }] } };
    render(<SiteManagerObligationList />);
    expect(screen.queryByText("Urgent banner")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Proyek masih berstatus Persiapan" })).toBeInTheDocument();
  });

  it("handles missing page callback", () => {
    render(<SiteManagerObligationList />);
    fireEvent.click(screen.getByRole("button", { name: "Halaman kewajiban laporan" }));
  });
});
