// @vitest-environment jsdom
import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { useManagerFinancePage } from "../hooks/use-manager-finance-page";
import { ManagerFinanceList } from "../ManagerFinanceList";

vi.mock("@/workspaces/fields/site-manager/shell/ManagerAsyncStateView", () => ({
  ManagerAsyncStateView: ({ isLoading, isError, error, data, isEmpty, onRetry, emptyAction, children }: {
    isLoading?: boolean; isError?: boolean; error?: unknown; data?: { id: string }[];
    isEmpty: (items: { id: string }[]) => boolean; onRetry: () => void; emptyAction: ReactNode;
    children: (items: { id: string }[]) => ReactNode;
  }) => {
    if (isLoading) return <div role="status">Finance list loading</div>;
    if (isError) return <div><p role="alert">{error instanceof Error ? error.message : "List failed"}</p><button onClick={onRetry}>Retry list</button></div>;
    if (!data) return null;
    if (isEmpty(data)) return <div><p>No transactions</p>{emptyAction}</div>;
    return <div data-testid="list-success">{children(data)}</div>;
  },
}));
vi.mock("../ManagerFinanceTransactions", () => ({
  ManagerFinanceTransactions: ({ items, hideArea }: { items: { id: string }[]; hideArea: boolean }) => <div data-testid="transactions" data-count={items.length} data-hide-area={String(hideArea)} />,
}));
vi.mock("../ManagerFinancePagination", () => ({
  ManagerFinancePagination: ({ updating, href, onPage }: { updating: boolean; href: (page: number) => string; onPage: (page: number) => void }) => (
    <div data-testid="finance-pagination" data-updating={String(updating)} data-href={href(2)}><button onClick={() => onPage(2)}>Page two</button></div>
  ),
}));

const transaction = { id: "expense-1" };
function page(overrides: Record<string, unknown> = {}) {
  return {
    context: { isLoading: false },
    scope: { projectId: "p-1", weekStart: "2026-12-14", page: 1, sortBy: "newest" },
    detailAreaId: undefined,
    pageHref: vi.fn((pageNumber: number) => `/finance?page=${pageNumber}`),
    onPage: vi.fn(),
    change: vi.fn(),
    list: {
      isPlaceholderData: false, isFetching: false, isLoading: false, isError: false, error: null,
      data: { data: [transaction], meta: { page: 1, pageSize: 20, totalItems: 1, totalPages: 1, hasNextPage: false, hasPreviousPage: false } },
      refetch: vi.fn(),
    },
    ...overrides,
  } as unknown as ReturnType<typeof useManagerFinancePage>;
}

describe("ManagerFinanceList", () => {
  it("shows loading for context or list and retries a list error", () => {
    const loadingPage = page({ context: { isLoading: true } });
    const view = render(<ManagerFinanceList page={loadingPage} />);
    expect(screen.getByRole("status")).toHaveTextContent("Finance list loading");

    view.rerender(<ManagerFinanceList page={page({ context: { isLoading: false }, list: { ...page().list, isLoading: true } })} />);
    expect(screen.getByRole("status")).toBeInTheDocument();

    const refetch = vi.fn();
    view.rerender(<ManagerFinanceList page={page({ list: { ...page().list, isError: true, error: new Error("offline"), refetch } })} />);
    expect(screen.getByRole("alert")).toHaveTextContent("offline");
    fireEvent.click(screen.getByRole("button", { name: "Retry list" }));
    expect(refetch).toHaveBeenCalledOnce();
    expect(screen.queryByTestId("finance-pagination")).not.toBeInTheDocument();
  });

  it("offers a first-page action when the result is empty", () => {
    const financePage = page({ list: { ...page().list, data: { data: [], meta: { page: 2, pageSize: 20, totalItems: 0, totalPages: 1, hasNextPage: false, hasPreviousPage: false } } } });
    render(<ManagerFinanceList page={financePage} />);
    fireEvent.click(screen.getByRole("button", { name: "Ke Halaman Pertama" }));
    expect(financePage.change).toHaveBeenCalledWith({ page: "1" });
  });

  it("renders transactions with the detail-area flag and forwards pagination helpers", () => {
    const financePage = page({ detailAreaId: "area-1", list: { ...page().list, isFetching: true, isPlaceholderData: true } });
    render(<ManagerFinanceList page={financePage} />);
    expect(screen.getByTestId("transactions")).toHaveAttribute("data-count", "1");
    expect(screen.getByTestId("transactions")).toHaveAttribute("data-hide-area", "true");
    expect(screen.getByTestId("finance-pagination")).toHaveAttribute("data-updating", "true");
    expect(screen.getByTestId("finance-pagination")).toHaveAttribute("data-href", "/finance?page=2");
    fireEvent.click(screen.getByRole("button", { name: "Page two" }));
    expect(financePage.onPage).toHaveBeenCalledWith(2);
  });

  it("omits pagination when the list is loading, failed, or unavailable", () => {
    const view = render(<ManagerFinanceList page={page({ list: { ...page().list, isLoading: true } })} />);
    expect(screen.queryByTestId("finance-pagination")).not.toBeInTheDocument();
    view.rerender(<ManagerFinanceList page={page({ list: { ...page().list, isError: true } })} />);
    expect(screen.queryByTestId("finance-pagination")).not.toBeInTheDocument();
    view.rerender(<ManagerFinanceList page={page({ list: { ...page().list, data: undefined } })} />);
    expect(screen.queryByTestId("finance-pagination")).not.toBeInTheDocument();
  });
});
