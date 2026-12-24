// @vitest-environment jsdom
import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ManagerFinanceContent } from "../ManagerFinanceContent";

const financePage = vi.hoisted(() => ({ use: vi.fn() }));

vi.mock("../hooks/use-manager-finance-page", () => ({ useManagerFinancePage: financePage.use }));
vi.mock("../../../shell/ManagerHeader", () => ({
  ManagerHeader: ({ title, subtitle, action, children }: { title: string; subtitle?: string; action: ReactNode; children?: ReactNode }) => (
    <header>
      <h1>{title}</h1>
      {subtitle && <p data-testid="finance-subtitle">{subtitle}</p>}
      <div data-testid="finance-action">{action}</div>
      {children}
    </header>
  ),
}));
vi.mock("../../../shell/ManagerBackButton", () => ({
  ManagerBackButton: ({ label, onClick }: { label: string; onClick: () => void }) => <button onClick={onClick}>{label}</button>,
}));
vi.mock("../ManagerFinanceExport", () => ({
  ManagerFinanceExport: ({ scope, project, area, count, disabled }: { scope: { projectId: string }; project?: string; area?: string; count: number; disabled: boolean }) => (
    <button data-testid="finance-export" data-project-id={scope.projectId} data-project={project} data-area={area} data-count={count} data-disabled={String(disabled)}>Export</button>
  ),
}));
vi.mock("../ManagerFinancePanels", () => ({ ManagerFinancePanels: () => <div data-testid="finance-panels" /> }));
vi.mock("../ManagerFinanceContextControls", () => ({ ManagerFinanceContextControls: () => <div data-testid="finance-controls" /> }));
vi.mock("@/shared/components/ui/button", () => ({ Button: ({ children, variant, ...props }: { children: ReactNode; variant?: string; onClick?: () => void }) => { void variant; return <button {...props}>{children}</button>; } }));

type FinancePage = {
  context: {
    isLoading: boolean;
    isError: boolean;
    data?: { projects: { id: string; name: string }[]; areas: { id: string; projectId: string; name: string }[] };
  };
  scope: { projectId: string; areaId?: string; weekStart: string };
  summary: { data?: { transactionCount: number }; isFetching: boolean; isLoading: boolean; isError: boolean };
  detailAreaId?: string;
  valid: boolean;
  validWeek: boolean;
  change: ReturnType<typeof vi.fn>;
};

function page(overrides: Partial<FinancePage> = {}): FinancePage {
  return {
    context: {
      isLoading: false,
      isError: false,
      data: {
        projects: [{ id: "project-1", name: "Project One" }],
        areas: [
          { id: "area-1", projectId: "project-1", name: "Area One" },
          { id: "area-export", projectId: "project-1", name: "Export Area" },
        ],
      },
    },
    scope: { projectId: "project-1", areaId: "area-export", weekStart: "2026-12-14" },
    summary: { data: { transactionCount: 4 }, isFetching: false, isLoading: false, isError: false },
    valid: true,
    validWeek: true,
    change: vi.fn(),
    ...overrides,
  };
}

beforeEach(() => vi.clearAllMocks());

describe("ManagerFinanceContent", () => {
  it("renders the project summary title, controls, panels, and enabled export metadata", () => {
    financePage.use.mockReturnValue(page());

    render(<ManagerFinanceContent />);

    expect(screen.getByRole("heading", { name: "Laporan Keuangan" })).toBeInTheDocument();
    expect(screen.queryByTestId("finance-subtitle")).not.toBeInTheDocument();
    expect(screen.getByTestId("finance-controls")).toBeInTheDocument();
    expect(screen.getByTestId("finance-panels")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Kembali ke Ringkasan" })).not.toBeInTheDocument();
    expect(screen.getByTestId("finance-export")).toHaveAttribute("data-project-id", "project-1");
    expect(screen.getByTestId("finance-export")).toHaveAttribute("data-project", "Project One");
    expect(screen.getByTestId("finance-export")).toHaveAttribute("data-area", "Export Area");
    expect(screen.getByTestId("finance-export")).toHaveAttribute("data-count", "4");
    expect(screen.getByTestId("finance-export")).toHaveAttribute("data-disabled", "false");
  });

  it("shows area detail header and sends the summary reset when going back", () => {
    const mockedPage = page({ detailAreaId: "area-1" });
    financePage.use.mockReturnValue(mockedPage);

    render(<ManagerFinanceContent />);

    expect(screen.getByRole("heading", { name: "Area One" })).toBeInTheDocument();
    expect(screen.getByTestId("finance-subtitle")).toHaveTextContent("Project One ·");
    fireEvent.click(screen.getByRole("button", { name: "Kembali ke Ringkasan" }));
    expect(mockedPage.change).toHaveBeenCalledWith({ detailAreaId: undefined, areaId: undefined, category: undefined, tab: "summary" });
  });

  it("uses fallbacks when project, detail area, and export area are unavailable", () => {
    financePage.use.mockReturnValue(page({
      detailAreaId: "missing-area",
      scope: { projectId: "missing-project", areaId: "missing-export-area", weekStart: "2026-12-14" },
      context: { isLoading: false, isError: false, data: { projects: [], areas: [{ id: "missing-area", projectId: "other-project", name: "Wrong Project Area" }] } },
      valid: false,
      summary: { data: undefined, isFetching: false, isLoading: false, isError: false },
    }));

    render(<ManagerFinanceContent />);

    expect(screen.getByRole("heading", { name: "Detail Area" })).toBeInTheDocument();
    expect(screen.getByTestId("finance-subtitle")).toHaveTextContent("Project ·");
    expect(screen.getByTestId("finance-export")).not.toHaveAttribute("data-project");
    expect(screen.getByTestId("finance-export")).not.toHaveAttribute("data-area");
    expect(screen.getByTestId("finance-export")).toHaveAttribute("data-count", "0");
    expect(screen.getByTestId("finance-export")).toHaveAttribute("data-disabled", "true");
  });

  it("shows invalid-week recovery and uses the first project when resetting scope", () => {
    const mockedPage = page({
      valid: false,
      validWeek: false,
      summary: { data: { transactionCount: 1 }, isFetching: false, isLoading: false, isError: false },
    });
    financePage.use.mockReturnValue(mockedPage);

    render(<ManagerFinanceContent />);

    expect(screen.getByRole("alert")).toHaveTextContent("Periode tidak valid. Minggu harus dimulai hari Senin.");
    fireEvent.click(screen.getByRole("button", { name: "Atur Ulang Cakupan" }));
    expect(mockedPage.change).toHaveBeenCalledWith({ projectId: "project-1", weekStart: undefined });
    expect(screen.getByTestId("finance-export")).toHaveAttribute("data-disabled", "true");
  });

  it("shows a missing project or area message and handles absent context data", () => {
    const mockedPage = page({
      valid: false,
      validWeek: true,
      context: { isLoading: false, isError: false, data: undefined },
    });
    financePage.use.mockReturnValue(mockedPage);

    render(<ManagerFinanceContent />);

    expect(screen.getByRole("alert")).toHaveTextContent("Project atau area tidak tersedia pada minggu ini.");
    fireEvent.click(screen.getByRole("button", { name: "Atur Ulang Cakupan" }));
    expect(mockedPage.change).toHaveBeenCalledWith({ projectId: undefined, weekStart: undefined });
  });

  it("does not show scope recovery while context is loading or failed", () => {
    financePage.use.mockReturnValue(page({ valid: false, context: { isLoading: true, isError: false, data: undefined } }));
    const view = render(<ManagerFinanceContent />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    financePage.use.mockReturnValue(page({ valid: false, context: { isLoading: false, isError: true, data: undefined } }));
    view.rerender(<ManagerFinanceContent />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it.each([
    ["fetching", { isFetching: true, isLoading: false, isError: false, data: { transactionCount: 2 } }, { isLoading: false, isError: false }],
    ["loading", { isFetching: false, isLoading: true, isError: false, data: { transactionCount: 2 } }, { isLoading: false, isError: false }],
    ["summary error", { isFetching: false, isLoading: false, isError: true, data: { transactionCount: 2 } }, { isLoading: false, isError: false }],
    ["context error", { isFetching: false, isLoading: false, isError: false, data: { transactionCount: 2 } }, { isLoading: false, isError: true }],
    ["zero transactions", { isFetching: false, isLoading: false, isError: false, data: { transactionCount: 0 } }, { isLoading: false, isError: false }],
    ["missing summary", { isFetching: false, isLoading: false, isError: false, data: undefined }, { isLoading: false, isError: false }],
  ] as const)("disables export for %s state", (_name, summary, context) => {
    financePage.use.mockReturnValue(page({ summary: summary as FinancePage["summary"], context: { ...page().context, ...context } }));

    render(<ManagerFinanceContent />);

    expect(screen.getByTestId("finance-export")).toHaveAttribute("data-disabled", "true");
  });
});
