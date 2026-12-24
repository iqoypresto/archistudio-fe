// @vitest-environment jsdom
import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { useManagerFinancePage } from "../hooks/use-manager-finance-page";
import { ManagerFinanceContextControls } from "../ManagerFinanceContextControls";

vi.mock("../ManagerFinanceControls", () => ({
  ManagerFinanceProject: ({ context, projectId, disabled, onChange }: { context: { projects: { id: string; name: string }[] }; projectId: string; disabled?: boolean; onChange: (id: string) => void }) => (
    <button disabled={disabled} data-project-count={context.projects.length} onClick={() => onChange("project-2")}>Project: {context.projects.find(project => project.id === projectId)?.name ?? "Pilih project"}</button>
  ),
  ManagerFinanceWeek: ({ weekStart, onShift }: { weekStart: string; onShift: (days: number) => void }) => <button onClick={() => onShift(-7)}>Week: {weekStart}</button>,
}));
vi.mock("../../../shell/ManagerAsyncStateView", () => ({
  ManagerAsyncStateView: ({ isError, data, isEmpty, onRetry, children, emptyTitle }: {
    isError?: boolean; data?: { projects: { id: string; name: string }[] }; isEmpty: (data: { projects: { id: string; name: string }[] }) => boolean;
    onRetry: () => void; children: (data: { projects: { id: string; name: string }[] }) => ReactNode; emptyTitle: string;
  }) => {
    if (isError) return <div role="alert"><p>Scope failed</p><button onClick={onRetry}>Retry scope</button></div>;
    if (data && isEmpty(data)) return <div role="status">{emptyTitle}</div>;
    return <div>{data ? children(data) : null}</div>;
  },
}));

const data = { projects: [{ id: "project-1", name: "Project Satu" }], areas: [] };
function page(overrides: Record<string, unknown> = {}) {
  return {
    context: { isLoading: false, isFetching: false, isError: false, error: null, data, refetch: vi.fn() },
    scope: { projectId: "project-1", weekStart: "2026-12-14" },
    detailAreaId: undefined,
    change: vi.fn(), shift: vi.fn(),
    ...overrides,
  } as unknown as ReturnType<typeof useManagerFinancePage>;
}

describe("ManagerFinanceContextControls", () => {
  it("shows project and week controls and forwards their changes", () => {
    const financePage = page();
    render(<ManagerFinanceContextControls page={financePage} />);
    fireEvent.click(screen.getByRole("button", { name: "Project: Project Satu" }));
    fireEvent.click(screen.getByRole("button", { name: /Week: 2026-12-14/ }));
    expect(financePage.change).toHaveBeenCalledWith({ projectId: "project-2" });
    expect(financePage.shift).toHaveBeenCalledWith(-7);
  });

  it("keeps the last project list visible during loading and marks it disabled", () => {
    const financePage = page();
    const view = render(<ManagerFinanceContextControls page={financePage} />);
    view.rerender(<ManagerFinanceContextControls page={page({ context: { isLoading: true, isFetching: true, isError: false, error: null, data: undefined, refetch: vi.fn() } })} />);
    expect(screen.getByRole("button", { name: "Project: Project Satu" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Memuat cakupan periode");
  });

  it("retries failed context requests and reports an empty project scope", () => {
    const refetch = vi.fn();
    const view = render(<ManagerFinanceContextControls page={page({ context: { isLoading: false, isFetching: false, isError: true, error: new Error("offline"), data: undefined, refetch } })} />);
    fireEvent.click(screen.getByRole("button", { name: "Retry scope" }));
    expect(refetch).toHaveBeenCalledOnce();
    view.rerender(<ManagerFinanceContextControls page={page({ context: { isLoading: false, isFetching: false, isError: false, error: null, data: { projects: [], areas: [] }, refetch } })} />);
    expect(screen.getByRole("status")).toHaveTextContent("Tidak ada cakupan pada minggu ini");
  });

  it("hides project and week controls inside an area detail", () => {
    render(<ManagerFinanceContextControls page={page({ detailAreaId: "area-1" })} />);
    expect(screen.queryByRole("button", { name: /Project:/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Week:/ })).not.toBeInTheDocument();
  });
});
