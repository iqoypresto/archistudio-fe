// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ManagerAsyncStateView } from "../site-manager/shell/ManagerAsyncStateView";
import { SupervisorAsyncStateView } from "../supervisor/components/SupervisorAsyncStateView";

describe("ManagerAsyncStateView", () => {
  it("uses the default manager skeleton when loading without data", () => {
    render(
      <ManagerAsyncStateView isLoading isError={false} data={undefined}>
        {() => <p>Loaded transactions</p>}
      </ManagerAsyncStateView>,
    );

    const skeleton = screen.getByRole("status");
    expect(skeleton).toHaveAttribute("data-manager-skeleton", "cards");
    expect(skeleton).toHaveAttribute("aria-busy", "true");
    expect(document.querySelector(".manager-async-state")).toBeInTheDocument();
  });

  it("uses the caller skeleton variant for initial loading", () => {
    render(
      <ManagerAsyncStateView isLoading isError={false} data={undefined} skeleton="finance">
        {() => <p>Loaded finance</p>}
      </ManagerAsyncStateView>,
    );

    expect(screen.getByRole("status")).toHaveAttribute("data-manager-skeleton", "finance");
  });

  it("bypasses the cached wrapper when skeleton is false", () => {
    render(
      <ManagerAsyncStateView isLoading isError={false} data={undefined} skeleton={false} loadingFallback={<p>Preparing view</p>}>
        {() => <p>Loaded page</p>}
      </ManagerAsyncStateView>,
    );

    expect(screen.getByText("Preparing view")).toBeInTheDocument();
    expect(document.querySelector(".manager-async-state")).not.toBeInTheDocument();
    expect(document.querySelector("[data-manager-skeleton]")).not.toBeInTheDocument();
  });

  it("keeps data visible with a quiet refresh notice", () => {
    render(
      <ManagerAsyncStateView isLoading={false} isError={false} data={["cached"]} isFetching>
        {(rows) => <p>{rows[0]} data</p>}
      </ManagerAsyncStateView>,
    );

    expect(screen.getByText("cached data")).toBeInTheDocument();
    const notice = screen.getByRole("status");
    expect(notice).toHaveClass("manager-refresh-notice", "manager-refresh-progress");
    expect(notice.querySelector(".sr-only")).toHaveTextContent("Memperbarui data…");
  });
});

describe("SupervisorAsyncStateView", () => {
  it("uses the history skeleton by default and applies supervisor wrapper classes", () => {
    render(
      <SupervisorAsyncStateView isLoading isError={false} data={undefined}>
        {() => <p>Loaded reports</p>}
      </SupervisorAsyncStateView>,
    );

    expect(screen.getByRole("status")).toHaveAttribute("data-supervisor-skeleton", "history");
    expect(screen.getByRole("status")).toHaveAttribute("aria-label", "Memuat konten halaman");
    expect(document.querySelector(".supervisor-async-state")).toBeInTheDocument();
  });

  it("announces a quiet refresh while retaining current content", () => {
    render(
      <SupervisorAsyncStateView isLoading={false} isError={false} data={{ total: 4 }} isFetching skeleton="summary">
        {({ total }) => <p>{total} reports cached</p>}
      </SupervisorAsyncStateView>,
    );

    expect(screen.getByText("4 reports cached")).toBeInTheDocument();
    const notice = screen.getByRole("status");
    expect(notice).toHaveClass("supervisor-refresh-notice", "supervisor-refresh-progress");
    expect(notice.querySelector(".sr-only")).toHaveTextContent("Memperbarui data…");
  });
});
