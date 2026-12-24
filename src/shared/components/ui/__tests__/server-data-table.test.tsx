// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { DataColumn } from "../ServerDataTable";
import { ServerDataTable } from "../ServerDataTable";
import type { PaginationMeta } from "@/core/types/api.types";

interface Row { id: string; name: string }
const columns: DataColumn<Row>[] = [{ key: "name", header: "Nama", cell: (row) => row.name, cellClassName: "cell-name" }];
const data: Row[] = [{ id: "row-1", name: "Area Utama" }, { id: "row-2", name: "Area Barat" }];
const meta: PaginationMeta = { page: 1, pageSize: 10, totalItems: 12, totalPages: 2, hasNextPage: true, hasPreviousPage: false };

describe("ServerDataTable", () => {
  it("renders headers, data, row styling and a paginated footer", () => {
    const onPageChange = vi.fn();
    const onPageSizeChange = vi.fn();
    render(<ServerDataTable columns={columns} data={data} getRowKey={(row) => row.id} getRowClassName={(row) => row.id === "row-1" ? "selected" : undefined} meta={meta} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange} />);

    expect(screen.getByRole("columnheader", { name: "Nama" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Area Utama" })).toHaveClass("cell-name");
    expect(screen.getByRole("row", { name: "Area Utama" })).toHaveClass("selected");
    expect(screen.getByText(/Menampilkan/)).toBeInTheDocument();
  });

  it("renders optional mobile cards and updating styles", () => {
    render(<ServerDataTable columns={columns} data={data} getRowKey={(row) => row.id} getRowClassName={() => "row-tone"} renderMobileCard={(row) => <span>Kartu {row.name}</span>} isUpdating bare className="outer" />);

    expect(screen.getByText("Kartu Area Utama").parentElement).toHaveClass("row-tone");
    expect(screen.getByText("Kartu Area Utama").parentElement?.parentElement).toHaveClass("opacity-65");
    expect(screen.getByRole("table").parentElement?.parentElement).toHaveClass("border-t");
    expect(screen.getByRole("table").parentElement?.parentElement?.parentElement).toHaveClass("outer", "overflow-hidden");
  });

  it("does not add the footer for empty results or when pagination handler is absent", () => {
    const { rerender } = render(<ServerDataTable columns={columns} data={[]} getRowKey={(row) => row.id} meta={{ ...meta, totalItems: 0 }} onPageChange={vi.fn()} />);
    expect(screen.queryByText(/Menampilkan/)).not.toBeInTheDocument();

    rerender(<ServerDataTable columns={columns} data={data} getRowKey={(row) => row.id} meta={meta} />);
    expect(screen.queryByText(/Menampilkan/)).not.toBeInTheDocument();
  });

  it("passes footer page changes through", () => {
    const onPageChange = vi.fn();
    render(<ServerDataTable columns={columns} data={data} getRowKey={(row) => row.id} meta={meta} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Halaman berikutnya" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
