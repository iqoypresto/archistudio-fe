// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ManagerPagination } from "../ManagerPagination";

describe("ManagerPagination", () => {
  it("returns nothing when there is no second page", () => {
    const { container } = render(<ManagerPagination page={1} totalPages={1} onPage={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders every page when the list is short and navigates with the default query URL", () => {
    const onPage = vi.fn();
    render(<ManagerPagination page={2} totalPages={4} onPage={onPage} />);
    expect(screen.getByRole("navigation", { name: "Halaman laporan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Halaman 1" })).toHaveAttribute("href", "?page=1");
    expect(screen.getByRole("button", { name: "Halaman 2" })).toHaveAttribute("aria-current", "page");
    fireEvent.click(screen.getByRole("button", { name: "Halaman 3" }));
    expect(onPage).toHaveBeenCalledWith(3);
    expect(screen.getByRole("button", { name: "Halaman sebelumnya" })).toHaveAttribute("href", "?page=1");
    expect(screen.getByRole("button", { name: "Halaman berikutnya" })).toHaveAttribute("href", "?page=3");
  });

  it("shows leading pages and an end ellipsis on early pages", () => {
    render(<ManagerPagination page={3} totalPages={9} onPage={vi.fn()} href={(page) => `/reports?page=${page}`} label="Navigasi laporan" />);
    expect(screen.getByRole("navigation", { name: "Navigasi laporan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Halaman 1" })).toHaveAttribute("href", "/reports?page=1");
    expect(screen.getByRole("button", { name: "Halaman 3" })).toHaveAttribute("aria-current", "page");
    expect(screen.getAllByText("More pages")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Halaman 9" })).toHaveAttribute("href", "/reports?page=9");
  });

  it("shows a start ellipsis on late pages and both ellipses in the middle", () => {
    const { rerender } = render(<ManagerPagination page={8} totalPages={10} onPage={vi.fn()} />);
    expect(screen.getAllByText("More pages")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Halaman 8" })).toBeInTheDocument();
    rerender(<ManagerPagination page={5} totalPages={10} onPage={vi.fn()} />);
    expect(screen.getAllByText("More pages")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Halaman 5" })).toBeInTheDocument();
  });

  it("does not navigate for the current page, out-of-range arrows, or updates in progress", () => {
    const onPage = vi.fn();
    const { rerender } = render(<ManagerPagination page={1} totalPages={7} onPage={onPage} />);
    const previous = screen.getByRole("button", { name: "Halaman sebelumnya" });
    expect(previous).toHaveAttribute("aria-disabled", "true");
    expect(previous).toHaveAttribute("tabindex", "-1");
    fireEvent.click(screen.getByRole("button", { name: "Halaman 1" }));
    fireEvent.click(previous);
    expect(onPage).not.toHaveBeenCalled();

    rerender(<ManagerPagination page={1} totalPages={7} onPage={onPage} updating />);
    const next = screen.getByRole("button", { name: "Halaman berikutnya" });
    expect(screen.getByRole("navigation", { name: "Halaman laporan" })).toHaveAttribute("aria-busy", "true");
    expect(next).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Halaman 2" })).toHaveAttribute("tabindex", "-1");
    fireEvent.click(screen.getByRole("button", { name: "Halaman 2" }));
    expect(onPage).not.toHaveBeenCalled();
  });

  it("lets modified clicks on explicit hrefs pass through to the browser", () => {
    const onPage = vi.fn();
    render(<ManagerPagination page={2} totalPages={8} onPage={onPage} href={(page) => `/reports?page=${page}`} />);
    const link = screen.getByRole("button", { name: "Halaman berikutnya" });
    const events = [
      new MouseEvent("click", { bubbles: true, cancelable: true, button: 1 }),
      new MouseEvent("click", { bubbles: true, cancelable: true, metaKey: true }),
      new MouseEvent("click", { bubbles: true, cancelable: true, shiftKey: true }),
      new MouseEvent("click", { bubbles: true, cancelable: true, altKey: true }),
    ];
    for (const event of events) {
      fireEvent(link, event);
      expect(event.defaultPrevented).toBe(false);
    }
    expect(onPage).not.toHaveBeenCalled();
  });
});
