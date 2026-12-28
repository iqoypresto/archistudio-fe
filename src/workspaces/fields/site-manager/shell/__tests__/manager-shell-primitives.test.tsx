// @vitest-environment jsdom
import type { ReactElement, ReactNode } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ManagerBackButton } from "../ManagerBackButton";
import { ManagerFilterReset } from "../ManagerFilterReset";
import { ManagerHeader } from "../ManagerHeader";
import { ManagerHomeDate } from "../ManagerHomeDate";
import { ManagerWorkspaceFrame } from "../ManagerWorkspaceFrame";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ManagerSelect";

const state = vi.hoisted(() => ({ user: { name: "Dina Putri" } as { name?: string } | undefined, today: "2026-12-23" }));
vi.mock("next/link", () => ({ default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a> }));
vi.mock("@/core/auth/auth.store", () => ({ useAuthStore: (selector: (value: { user: typeof state.user }) => unknown) => selector({ user: state.user }) }));
vi.mock("../ManagerAccountDrawer", () => ({ ManagerAccountDrawer: () => <button type="button">Account drawer</button> }));
vi.mock("@/shared/lib/formatters", () => ({ getTodayInJakarta: () => state.today }));
vi.mock("@/shared/components/ui/button", () => ({
  Button: ({ render, children, nativeButton: _nativeButton, variant: _variant, size: _size, ...props }: { render?: ReactElement<{ href?: string }>; children?: ReactNode; nativeButton?: boolean; variant?: string; size?: string; [key: string]: unknown }) => {
    void _nativeButton; void _variant; void _size;
    return render ? <a href={render.props.href} {...props}>{children}</a> : <button {...props}>{children}</button>;
  },
}));
vi.mock("@/shared/components/ui/select", () => ({
  Select: ({ children, value }: { children: ReactNode; value?: string }) => <div data-testid="primitive-select" data-value={value}>{children}</div>,
  SelectTrigger: ({ children, ...props }: { children?: ReactNode; [key: string]: unknown }) => <button type="button" {...props}>{children}</button>,
  SelectItem: ({ children, value }: { children: ReactNode; value: string }) => <button type="button" data-value={value}>{children}</button>,
  SelectValue: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  SelectContent: ({ children, className, ...props }: { children: ReactNode; className?: string; [key: string]: unknown }) => <div data-testid="primitive-select-content" className={className} {...props}>{children}</div>,
}));

describe("manager shell primitives", () => {
  beforeEach(() => { state.user = { name: "Dina Putri" }; state.today = "2026-12-23"; });

  it("renders an accessible back button as a link or a click action", () => {
    const onClick = vi.fn();
    const { rerender } = render(<ManagerBackButton onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Kembali" }));
    expect(onClick).toHaveBeenCalledOnce();
    rerender(<ManagerBackButton href="/home" label="Kembali ke Beranda" />);
    expect(screen.getByRole("link", { name: "Kembali ke Beranda" })).toHaveAttribute("href", "/home");
  });

  it("exposes filter reset disabled and custom label states", () => {
    const onClick = vi.fn();
    const { rerender } = render(<ManagerFilterReset disabled onClick={onClick} />);
    expect(screen.getByRole("button", { name: "Reset Filter" })).toBeDisabled();
    rerender(<ManagerFilterReset disabled={false} label="Bersihkan" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Bersihkan" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("renders home, regular, reports, and centered header variants", () => {
    const home = render(<ManagerHeader home title="Beranda Site Manager" />);
    expect(screen.getByRole("heading", { name: "Halo, Dina" })).toBeInTheDocument();
    expect(screen.getByText("DP")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Account drawer" })).toBeInTheDocument();
    home.rerender(<ManagerHeader home={false} title="Laporan Area" action={<button>Export</button>} footer={<footer>Footer</footer>}><button>Back</button></ManagerHeader>);
    expect(screen.getByRole("heading", { name: "Laporan Area" })).toBeInTheDocument();
    expect(screen.queryByText("Kewajiban rutin mingguan & arsip laporan SM")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Export" })).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toHaveTextContent("Footer");
    home.rerender(<ManagerHeader home={false} title="Custom" subtitle="Custom subtitle" centered action={<button>Ignored action</button>}><button>Back centered</button></ManagerHeader>);
    expect(screen.getByRole("heading", { name: "Custom" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Back centered" })).toBeInTheDocument();
    expect(screen.queryByText("Custom subtitle")).not.toBeInTheDocument();
    home.rerender(<ManagerHeader home={false} title="Detail" subtitle="Custom subtitle" footer={<footer>Detail footer</footer>} />);
    expect(screen.getByText("Custom subtitle")).toBeInTheDocument();
    expect(screen.getByText("Detail footer")).toBeInTheDocument();
  });

  it("refreshes the Jakarta home date on focus and interval then clears both listeners", () => {
    vi.useFakeTimers();
    const addSpy = vi.spyOn(window, "addEventListener"); const removeSpy = vi.spyOn(window, "removeEventListener");
    const view = render(<ManagerHomeDate />);
    expect(document.querySelector("time")).toHaveAttribute("datetime", "2026-12-23");
    state.today = "2026-12-24";
    fireEvent(window, new Event("focus"));
    expect(document.querySelector("time")).toHaveAttribute("datetime", "2026-12-24");
    state.today = "2026-12-25";
    act(() => vi.advanceTimersByTime(60_000));
    expect(document.querySelector("time")).toHaveAttribute("datetime", "2026-12-25");
    view.unmount();
    expect(removeSpy).toHaveBeenCalledWith("focus", expect.any(Function));
    addSpy.mockRestore(); removeSpy.mockRestore(); vi.useRealTimers();
  });

  it("applies workspace frame header, navigation, and page-header layouts", () => {
    const { rerender } = render(<ManagerWorkspaceFrame pageHeader={false} header={<header>Header</header>}><p>Main</p></ManagerWorkspaceFrame>);
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveClass("manager-content-sheet");
    expect(screen.getByRole("main").className).toContain("pb-[calc(1.5rem");
    rerender(<ManagerWorkspaceFrame pageHeader header={<header>Header</header>} navigation={<nav>Navigation</nav>}><p>Main</p></ManagerWorkspaceFrame>);
    expect(screen.getByRole("main")).not.toHaveClass("manager-content-sheet");
    expect(screen.getByRole("main").className).toContain("pb-[calc(7rem");
    expect(screen.getByRole("navigation")).toHaveTextContent("Navigation");
  });

  it("forwards select primitives and portal content classes", () => {
    render(<Select value="one"><SelectTrigger aria-label="Select value"><SelectValue>One</SelectValue></SelectTrigger><SelectContent className="custom-menu"><SelectItem value="one">One</SelectItem></SelectContent></Select>);
    expect(screen.getByTestId("primitive-select")).toHaveAttribute("data-value", "one");
    expect(screen.getByRole("button", { name: "Select value" })).toBeInTheDocument();
    expect(screen.getByTestId("primitive-select-content")).toHaveClass("site-manager-portal", "custom-menu");
  });
});
