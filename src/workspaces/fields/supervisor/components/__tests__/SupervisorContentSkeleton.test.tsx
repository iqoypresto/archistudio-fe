// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { SupervisorSkeletonVariant } from "../SupervisorContentSkeleton";
import { SupervisorContentSkeleton } from "../SupervisorContentSkeleton";

const renderedVariants: SupervisorSkeletonVariant[] = [
  "recent",
  "home-summary",
  "home",
  "reports",
  "history",
  "detail",
  "project",
  "project-detail",
  "files",
  "form",
  "expense-form",
  "expense-detail",
  "expenses",
  "periods",
  "profile",
  "assignment",
  "finance",
  "summary",
];

describe("SupervisorContentSkeleton", () => {
  it.each(renderedVariants)("renders the %s variant with loading semantics and skeleton content", (variant) => {
    const view = render(<SupervisorContentSkeleton variant={variant} />);

    const status = screen.getByRole("status", { name: "Memuat konten halaman" });
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(status).toHaveAttribute("data-supervisor-skeleton", variant);
    expect(view.container.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
  });

  it("returns null for the static variant", () => {
    const view = render(<SupervisorContentSkeleton variant="static" />);

    expect(view.container.firstChild).toBeNull();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("renders multiple report/history cards and rich form/detail skeletons", () => {
    const reports = render(<SupervisorContentSkeleton variant="reports" />);
    expect(reports.container.querySelectorAll(".rounded-2xl")).toHaveLength(3);
    expect(reports.container.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(12);
    reports.unmount();

    const history = render(<SupervisorContentSkeleton variant="history" />);
    expect(history.container.querySelectorAll(".rounded-2xl")).toHaveLength(3);
    history.unmount();

    const expenseDetail = render(<SupervisorContentSkeleton variant="expense-detail" />);
    expect(expenseDetail.container.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(15);
    expenseDetail.unmount();
  });

  it("uses the default card-list fallback for the project variant", () => {
    const view = render(<SupervisorContentSkeleton variant="project" />);

    expect(screen.getByRole("status", { name: "Memuat konten halaman" })).toHaveAttribute("data-supervisor-skeleton", "project");
    expect(view.container.querySelectorAll(".rounded-2xl")).toHaveLength(3);
    expect(view.container.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(12);
  });
});
