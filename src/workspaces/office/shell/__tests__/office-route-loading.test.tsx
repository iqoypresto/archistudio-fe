// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { OfficeRouteLoading } from "../OfficeRouteLoading";

describe("OfficeRouteLoading", () => {
  it("announces a busy loading state and renders the route skeleton structure", () => {
    const { container } = render(<OfficeRouteLoading />);

    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Memuat halaman kantor...")).toHaveClass("sr-only");
    expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(5);
  });
});
