// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { PaginationMeta } from "@/core/types/api.types";
import { PageInfoDialog } from "../PageInfoDialog";
import { ServerPagination } from "../ServerPagination";

const meta = (overrides: Partial<PaginationMeta> = {}): PaginationMeta => ({
  page: 3,
  pageSize: 10,
  totalItems: 42,
  totalPages: 5,
  hasNextPage: true,
  hasPreviousPage: true,
  ...overrides,
});

describe("ServerPagination", () => {
  it("omits controls for a single page when no summary is requested", () => {
    const onPageChange = vi.fn();
    const { container } = render(
      <ServerPagination meta={meta({ page: 1, totalPages: 1, hasNextPage: false, hasPreviousPage: false })} onPageChange={onPageChange} />,
    );

    expect(container).toBeEmptyDOMElement();
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it("shows the visible range and changes pages without navigating the browser", () => {
    const onPageChange = vi.fn();
    render(<ServerPagination meta={meta()} onPageChange={onPageChange} showSummary />);

    expect(screen.getByText(/Menampilkan/)).toHaveTextContent("Menampilkan 21–30 dari 42 data");
    expect(screen.getByRole("button", { name: "Halaman 3" })).toHaveAttribute("aria-current", "page");

    fireEvent.click(screen.getByRole("button", { name: "Halaman 4" }));
    expect(onPageChange).toHaveBeenCalledWith(4);
    fireEvent.click(screen.getByRole("button", { name: "Halaman 3" }));
    expect(onPageChange).toHaveBeenCalledTimes(1);
  });

  it("renders ellipses for distant pages and blocks page changes while updating", () => {
    const onPageChange = vi.fn();
    const { rerender } = render(
      <ServerPagination
        meta={meta({ page: 1, totalPages: 10, hasNextPage: true, hasPreviousPage: false })}
        onPageChange={onPageChange}
        isUpdating
      />,
    );

    expect(screen.getByRole("navigation", { name: "Navigasi halaman" }).parentElement).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("More pages", { selector: "span.sr-only" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Halaman sebelumnya" })).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(screen.getByRole("button", { name: "Halaman 2" }));
    expect(onPageChange).not.toHaveBeenCalled();

    rerender(
      <ServerPagination
        meta={meta({ page: 1, totalPages: 10, hasNextPage: true, hasPreviousPage: false })}
        onPageChange={onPageChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Halaman 2" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("adds the current page size when missing and reports a valid size selection", async () => {
    const onPageChange = vi.fn();
    const onPageSizeChange = vi.fn();
    render(
      <ServerPagination
        meta={meta({ page: 2, pageSize: 30 })}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        pageSizeOptions={[10, 25, 50]}
        showSummary
      />,
    );

    const select = screen.getByRole("combobox", { name: "Jumlah baris per halaman" });
    expect(select).toHaveTextContent("30 / hal");
    fireEvent.click(select);
    const option = await screen.findByRole("option", { name: "50 / hal" });
    fireEvent.pointerDown(option, { pointerType: "mouse" });
    fireEvent.click(option);

    await waitFor(() => expect(onPageSizeChange).toHaveBeenCalledWith(50));
  });

  it("does not render a summary footer when there are no items", () => {
    const { container } = render(
      <ServerPagination
        meta={meta({ totalItems: 0, totalPages: 0 })}
        onPageChange={vi.fn()}
        showSummary
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});

describe("PageInfoDialog", () => {
  it("opens with its accessible title and description and lists provided points", async () => {
    render(
      <PageInfoDialog
        title="Tentang ringkasan"
        description="Ringkasan menampilkan data terbaru."
        points={["Gunakan filter tanggal", "Data diperbarui otomatis"]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Tentang ringkasan" }));
    expect(await screen.findByRole("dialog", { name: "Tentang ringkasan" })).toBeInTheDocument();
    expect(screen.getByText("Ringkasan menampilkan data terbaru.")).toBeInTheDocument();
    expect(screen.getByRole("list")).toHaveTextContent("Gunakan filter tanggalData diperbarui otomatis");
    fireEvent.click(screen.getByRole("button", { name: "Tutup" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("does not render an empty points list", async () => {
    render(<PageInfoDialog title="Bantuan" description="Petunjuk ringkas." points={[]} />);
    fireEvent.click(screen.getByRole("button", { name: "Bantuan" }));

    expect(await screen.findByRole("dialog", { name: "Bantuan" })).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});
