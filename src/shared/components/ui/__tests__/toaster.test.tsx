// @vitest-environment jsdom
import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Toaster } from "../sonner";
vi.mock("sonner", () => ({ Toaster: ({ theme, icons, position }: { theme: string; icons: Record<string, ReactNode>; position?: string }) => <div data-testid="toaster" data-theme={theme} data-position={position}>{Object.entries(icons).map(([key, icon]) => <span aria-label={key} key={key}>{icon}</span>)}</div> }));
describe("Application toast host", () => {
  it("provides feedback icons and allows theme and placement overrides", () => {
    const { rerender } = render(<Toaster />);
    expect(screen.getByTestId("toaster")).toHaveAttribute("data-theme", "light");
    for (const label of ["success", "info", "warning", "error", "loading"]) expect(screen.getByLabelText(label).querySelector("svg")).not.toBeNull();
    rerender(<Toaster theme="dark" position="top-center" />);
    expect(screen.getByTestId("toaster")).toHaveAttribute("data-theme", "dark");
    expect(screen.getByTestId("toaster")).toHaveAttribute("data-position", "top-center");
  });
});
