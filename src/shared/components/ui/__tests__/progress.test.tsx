// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Progress } from "../progress";

describe("Progress", () => {
  it.each([
    [0, "scaleX(0)"],
    [50, "scaleX(0.5)"],
    [100, "scaleX(1)"],
    [-20, "scaleX(0)"],
    [120, "scaleX(1)"],
  ])("clamps value %s to the supported range", (value, transform) => {
    render(<Progress aria-label="Upload" value={value} className="custom-progress" />);

    expect(screen.getByRole("progressbar", { name: "Upload" })).toHaveAttribute("data-slot", "progress");
    expect(screen.getByRole("progressbar")).toHaveClass("custom-progress");
    expect(screen.getByRole("progressbar").querySelector("[style]")).toHaveStyle({ transform });
  });

  it("supports indeterminate progress", () => {
    render(<Progress aria-label="Menunggu" value={null} />);

    expect(screen.getByRole("progressbar", { name: "Menunggu" })).not.toHaveAttribute("aria-valuenow");
    expect(screen.getByRole("progressbar").querySelector("[style]")).toHaveStyle({ transform: "scaleX(0)" });
  });
});
