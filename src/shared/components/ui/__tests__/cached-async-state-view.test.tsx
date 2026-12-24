// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/api/api-error";
import { CachedAsyncStateView } from "../CachedAsyncStateView";

describe("CachedAsyncStateView", () => {
  it("renders the loading fallback when there is no cached data", () => {
    render(
      <CachedAsyncStateView isLoading isError={false} data={undefined} loadingFallback={<p>Loading reports</p>}>
        {() => <p>Current reports</p>}
      </CachedAsyncStateView>,
    );

    expect(screen.getByText("Loading reports")).toBeInTheDocument();
    expect(screen.queryByText("Current reports")).not.toBeInTheDocument();
  });

  it("marks placeholder content busy and inert while announcing a refresh", () => {
    const isEmpty = (items: string[]) => items.length === 0;
    render(
      <CachedAsyncStateView
        isLoading={false}
        isError={false}
        data={[]}
        isFetching
        isPlaceholderData
        isEmpty={isEmpty}
        quietProgress
        noticeClassName="refresh-message"
        progressClassName="refresh-track"
      >
        {(items) => <p>{items.length} previous reports</p>}
      </CachedAsyncStateView>,
    );

    const content = screen.getByText("0 previous reports").parentElement;
    expect(content).toHaveAttribute("inert");
    expect(content).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveClass("refresh-message", "refresh-track");
    expect(screen.getByRole("status").querySelector(".sr-only")).toHaveTextContent("Memperbarui hasil. Hasil sebelumnya masih ditampilkan…");
  });

  it("keeps cached content visible after a transient error and offers retry", () => {
    const onRetry = vi.fn();
    render(
      <CachedAsyncStateView
        isLoading={false}
        isError
        error={new Error("Temporary outage")}
        data={["cached"]}
        onRetry={onRetry}
      >
        {(items) => <p>{items[0]} report</p>}
      </CachedAsyncStateView>,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Pembaruan gagal. Menampilkan data terakhir pada pilihan ini.");
    expect(screen.getByText("cached report")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("replaces cached data with an access error instead of retaining it", () => {
    render(
      <CachedAsyncStateView
        isLoading={false}
        isError
        error={new ApiError("FORBIDDEN", "Akses ditolak", 403)}
        data={["private"]}
      >
        {(items) => <p>{items[0]} report</p>}
      </CachedAsyncStateView>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Akses ditolak");
    expect(screen.queryByText("private report")).not.toBeInTheDocument();
    expect(screen.queryByText(/Pembaruan gagal/)).not.toBeInTheDocument();
  });
});
