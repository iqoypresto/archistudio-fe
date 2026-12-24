// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { PaginationMeta } from "@/core/types/api.types";
import { SupervisorAsyncStateView } from "../SupervisorAsyncStateView";
import { SupervisorInfoDialog } from "../SupervisorDialog";
import { SupervisorPagination } from "../SupervisorPagination";
import { SupervisorProfileAvatar } from "../../shell/SupervisorProfileAvatar";

const meta: PaginationMeta = { page: 2, pageSize: 10, totalItems: 23, totalPages: 3, hasNextPage: true, hasPreviousPage: true };

describe("supervisor shared components", () => {
  it("renders the profile avatar shell", () => {
    const { container } = render(<SupervisorProfileAvatar />);
    expect(container.querySelector(".spv-header-avatar")).toBeInTheDocument();
    expect(container.querySelector(".spv-profile-avatar-badge")).toBeInTheDocument();
  });

  it("uses default, custom, and explicit loading fallbacks in the async view", () => {
    const { rerender } = render(<SupervisorAsyncStateView isLoading isError={false} data={undefined}>{() => <p>Loaded</p>}</SupervisorAsyncStateView>);
    expect(screen.getByRole("status", { name: "Memuat konten halaman" })).toHaveAttribute("data-supervisor-skeleton", "history");

    rerender(<SupervisorAsyncStateView skeleton="recent" isLoading isError={false} data={undefined}>{() => <p>Loaded</p>}</SupervisorAsyncStateView>);
    expect(screen.getByRole("status", { name: "Memuat konten halaman" })).toHaveAttribute("data-supervisor-skeleton", "recent");

    rerender(<SupervisorAsyncStateView isLoading isError={false} data={undefined} loadingFallback={<p>Memuat khusus</p>}>{() => <p>Loaded</p>}</SupervisorAsyncStateView>);
    expect(screen.getByText("Memuat khusus")).toBeInTheDocument();
  });

  it("renders data, a retryable error, and cached background notices", () => {
    const retry = vi.fn();
    const { rerender } = render(<SupervisorAsyncStateView isLoading={false} isError={false} data="laporan">{value => <p>Data {value}</p>}</SupervisorAsyncStateView>);
    expect(screen.getByText("Data laporan")).toBeInTheDocument();

    rerender(<SupervisorAsyncStateView isLoading={false} isError data={undefined} error={new Error("Gagal memuat")} onRetry={retry}>{() => <p>Loaded</p>}</SupervisorAsyncStateView>);
    expect(screen.getByRole("heading", { name: "Gagal memuat data" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(retry).toHaveBeenCalledOnce();

    rerender(<SupervisorAsyncStateView isLoading={false} isError data="cache" error={new Error("Pembaruan gagal")} onRetry={retry}>{value => <p>Data {value}</p>}</SupervisorAsyncStateView>);
    expect(screen.getByText("Data cache")).toBeInTheDocument();
    expect(screen.getByText(/Pembaruan gagal/)).toBeInTheDocument();
  });

  it("opens an information dialog and applies the supervisor content class", () => {
    render(<SupervisorInfoDialog title="Informasi laporan" description="Penjelasan singkat" />);
    fireEvent.click(screen.getByRole("button", { name: "Informasi laporan" }));
    expect(screen.getByRole("dialog")).toHaveClass("supervisor-ui");
    expect(screen.getByRole("heading", { name: "Informasi laporan" })).toBeInTheDocument();
    expect(screen.getByText("Penjelasan singkat")).toBeInTheDocument();

  });

  it("omits pagination when one page is enough and calls back on a visible page", () => {
    const onPageChange = vi.fn();
    const { rerender, container } = render(<SupervisorPagination meta={{ ...meta, totalItems: 10, totalPages: 1 }} onPageChange={onPageChange} />);
    expect(container.firstChild).toBeNull();

    rerender(<SupervisorPagination meta={{ ...meta, totalItems: 11, totalPages: 1 }} onPageChange={onPageChange} />);
    expect(container.firstChild).toBeNull();

    rerender(<SupervisorPagination meta={meta} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Halaman 3" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });
});
