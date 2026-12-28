// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { PaginationMeta } from "@/core/types/api.types";
import { ManagerSupervisorPagination } from "../ManagerSupervisorPagination";

vi.mock("@/workspaces/fields/site-manager/shell/ManagerPagination", () => ({
  ManagerPagination: ({ page, totalPages, onPage, updating, href }: { page: number; totalPages: number; onPage: (page: number) => void; updating?: boolean; href: (page: number) => string }) => (
    <div data-testid="pagination" data-page={page} data-total={totalPages} data-updating={updating ? "yes" : "no"}>
      <span>{href(page + 1)}</span><button onClick={() => onPage(page + 1)}>Next</button>
    </div>
  ),
}));

const meta = (overrides: Partial<PaginationMeta> = {}): PaginationMeta => ({
  page: 2, pageSize: 10, totalItems: 11, totalPages: 2, hasNextPage: false, hasPreviousPage: true, ...overrides,
});

describe("ManagerSupervisorPagination", () => {
  it.each([
    ["empty", meta({ totalItems: 0 })],
    ["single page", meta({ totalPages: 1 })],
    ["page past total", meta({ page: 3 })],
  ])("hides pagination for %s results", (_label, value) => {
    const navigate = vi.fn();
    const { container } = render(<ManagerSupervisorPagination meta={value} href={page => `?page=${page}`} navigate={navigate} />);
    expect(container).toBeEmptyDOMElement();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("shows the range and delegates page navigation", () => {
    const navigate = vi.fn();
    render(<ManagerSupervisorPagination meta={meta()} href={page => `?page=${page}`} navigate={navigate} updating />);
    expect(screen.getByRole("status")).toHaveTextContent("11–11 dari 11 laporan");
    expect(screen.queryByText(/Halaman 2 dari 2/)).not.toBeInTheDocument();
    expect(screen.getByTestId("pagination")).toHaveAttribute("data-updating", "yes");
    expect(screen.getByText("?page=3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(navigate).toHaveBeenCalledWith(3);
  });
});
