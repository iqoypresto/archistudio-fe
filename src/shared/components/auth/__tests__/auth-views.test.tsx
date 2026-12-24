// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AuthBrand } from "../AuthBrand";
import { AuthCardShell } from "../AuthCardShell";
import { SessionCheckView } from "../SessionCheckView";
describe("Authentication views", () => {
  it.each(["login", "entry", "session"] as const)("renders the %s brand", (variant) => {
    const { container } = render(<AuthBrand variant={variant} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("a r c h i s t u d i o");
    expect(screen.getByText("architecture studio & construction")).toBeVisible();
    expect(container.querySelector("img")).toHaveAttribute("width", String(variant === "entry" ? 112 : variant === "session" ? 80 : 56));
  });
  it("renders login content in the branded shell", () => {
    render(<AuthCardShell><p>Sign in here</p></AuthCardShell>);
    expect(screen.getByText("Sign in here")).toBeVisible();
    expect(screen.getByRole("heading")).toBeVisible();
  });
  it("announces a pending session and allows retry after failure", () => {
    const retry = vi.fn();
    const { rerender } = render(<SessionCheckView />);
    expect(screen.getByRole("status")).toHaveTextContent("Memeriksa sesi ArchiStudio");
    expect(screen.getByRole("main")).toHaveAttribute("data-session-check", "pending");
    rerender(<SessionCheckView failed onRetry={retry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Tidak dapat memeriksa sesi");
    expect(screen.getByRole("main")).toHaveAttribute("data-session-check", "error");
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(retry).toHaveBeenCalledOnce();
  });
});
