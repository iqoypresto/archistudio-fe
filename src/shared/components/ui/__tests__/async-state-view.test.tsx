// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AsyncStateView } from "../AsyncStateView";

describe("AsyncStateView", () => {
  it("shows the default loading skeleton and does not render data content", () => {
    const renderContent = vi.fn(() => <p>Loaded rows</p>);
    render(
      <AsyncStateView
        isLoading
        isError={false}
        data={["row"]}
        isEmpty={(rows) => rows.length === 0}
      >
        {renderContent}
      </AsyncStateView>,
    );

    expect(screen.getByLabelText("Memuat data")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("Loaded rows")).not.toBeInTheDocument();
    expect(renderContent).not.toHaveBeenCalled();
  });

  it("uses a caller-provided loading fallback", () => {
    render(
      <AsyncStateView isLoading isError={false} data={undefined} loadingFallback={<p>Loading reports</p>}>
        {() => <p>Loaded rows</p>}
      </AsyncStateView>,
    );

    expect(screen.getByText("Loading reports")).toBeInTheDocument();
  });

  it("shows an error message and retries when requested", () => {
    const onRetry = vi.fn();
    render(
      <AsyncStateView isLoading={false} isError error={new Error("Service unavailable")} data={undefined} onRetry={onRetry}>
        {() => <p>Loaded rows</p>}
      </AsyncStateView>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Service unavailable");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("uses the generic error message when the error is not an Error", () => {
    render(
      <AsyncStateView isLoading={false} isError error={{ message: "hidden detail" }} data={undefined}>
        {() => <p>Loaded rows</p>}
      </AsyncStateView>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Terjadi gangguan jaringan atau server. Silakan coba lagi.");
    expect(screen.queryByRole("button", { name: "Coba Lagi" })).not.toBeInTheDocument();
  });

  it("renders the empty state and its optional action when data is missing", () => {
    render(
      <AsyncStateView
        isLoading={false}
        isError={false}
        data={undefined}
        emptyTitle="Belum ada laporan"
        emptyDescription="Coba lagi setelah laporan dikirim."
        emptyAction={<button type="button">Buat laporan</button>}
      >
        {() => <p>Loaded rows</p>}
      </AsyncStateView>,
    );

    expect(screen.getByRole("heading", { name: "Belum ada laporan" })).toBeInTheDocument();
    expect(screen.getByText("Coba lagi setelah laporan dikirim.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Buat laporan" })).toBeInTheDocument();
  });

  it("uses the empty predicate and renders children for non-empty data", () => {
    const renderRows = (rows: string[]) => <p>{rows.join(", ") || "No rows"}</p>;
    const { rerender } = render(
      <AsyncStateView isLoading={false} isError={false} data={[]} isEmpty={(rows) => rows.length === 0}>
        {renderRows}
      </AsyncStateView>,
    );

    expect(screen.getByRole("heading", { name: "Belum ada data" })).toBeInTheDocument();

    rerender(
      <AsyncStateView isLoading={false} isError={false} data={["A", "B"]} isEmpty={(rows) => rows.length === 0}>
        {renderRows}
      </AsyncStateView>,
    );

    expect(screen.getByText("A, B")).toBeInTheDocument();
  });
});
