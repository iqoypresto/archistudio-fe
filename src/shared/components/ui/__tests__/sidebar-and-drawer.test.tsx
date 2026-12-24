// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "../drawer";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroupLabel,
  SidebarProvider,
  SidebarTrigger,
} from "../sidebar";

function setViewportIsMobile(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn().mockImplementation((media: string) => ({
      media,
      matches,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

beforeEach(() => {
  document.cookie = "archistudio-office-sidebar=; max-age=0; path=/";
  setViewportIsMobile(false);
});

describe("SidebarProvider and Sidebar", () => {
  it("persists desktop open state and hides group labels while collapsed", () => {
    render(
      <SidebarProvider defaultOpen={false}>
        <Sidebar>
          <SidebarGroupLabel>Project</SidebarGroupLabel>
          <SidebarContent>Navigation links</SidebarContent>
          <SidebarFooter>Account</SidebarFooter>
        </Sidebar>
        <SidebarTrigger />
      </SidebarProvider>,
    );

    const sidebar = document.querySelector('[data-slot="sidebar"]');
    expect(sidebar).toHaveAttribute("data-state", "collapsed");
    expect(screen.queryByText("Project")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Buka sidebar" }));
    expect(sidebar).toHaveAttribute("data-state", "expanded");
    expect(screen.getByText("Project")).toBeInTheDocument();
    expect(document.cookie).toContain("archistudio-office-sidebar=open");
  });

  it("toggles desktop state with Ctrl+B", () => {
    render(
      <SidebarProvider>
        <Sidebar><SidebarGroupLabel>Menu section</SidebarGroupLabel></Sidebar>
      </SidebarProvider>,
    );

    const sidebar = document.querySelector('[data-slot="sidebar"]');
    expect(sidebar).toHaveAttribute("data-state", "expanded");
    fireEvent.keyDown(window, { key: "b", ctrlKey: true });
    expect(sidebar).toHaveAttribute("data-state", "collapsed");
    expect(document.cookie).toContain("archistudio-office-sidebar=closed");
  });

  it("opens the mobile navigation sheet from the mobile trigger", async () => {
    setViewportIsMobile(true);
    render(
      <SidebarProvider defaultOpen={false}>
        <Sidebar>
          <SidebarContent>Mobile links</SidebarContent>
        </Sidebar>
        <SidebarTrigger />
      </SidebarProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Buka menu navigasi" }));
    const dialog = await screen.findByRole("dialog", { name: "Menu Navigasi Office" });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("Mobile links")).toBeInTheDocument();
    expect(document.querySelector('[data-slot="sidebar"][data-mobile="true"]')).toBeInTheDocument();
  });
});

describe("Drawer", () => {
  it("opens from its trigger and renders the optional footer", async () => {
    render(
      <Drawer>
        <DrawerTrigger>Open project drawer</DrawerTrigger>
        <DrawerContent>
          <DrawerTitle>Project drawer</DrawerTitle>
          <DrawerFooter>Footer actions</DrawerFooter>
        </DrawerContent>
      </Drawer>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open project drawer" }));
    expect(await screen.findByRole("dialog", { name: "Project drawer" })).toBeInTheDocument();
    expect(screen.getByText("Footer actions")).toHaveAttribute("data-slot", "drawer-footer");
  });

  it("renders a snap-point drawer with a swipe handle and closes through its close control", async () => {
    render(
      <Drawer defaultOpen snapPoints={[0.4, 1]} swipeDirection="left" showSwipeHandle>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Detail laporan</DrawerTitle>
            <DrawerDescription>Rincian laporan terpilih.</DrawerDescription>
          </DrawerHeader>
          <DrawerClose>Keluar</DrawerClose>
        </DrawerContent>
      </Drawer>,
    );

    expect(await screen.findByRole("dialog", { name: "Detail laporan" })).toBeInTheDocument();
    const popup = document.querySelector('[data-slot="drawer-popup"]');
    expect(popup).toHaveAttribute("data-swipe-axis", "x");
    expect(popup).toHaveAttribute("data-snap-points", "");
    expect(document.querySelector('[data-slot="drawer-swipe-handle"]')).toHaveAttribute("aria-hidden", "true");

    fireEvent.click(screen.getByRole("button", { name: "Keluar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("omits the overlay for non-modal drawers and supports vertical swipe direction", async () => {
    render(
      <Drawer open modal={false} swipeDirection="up">
        <DrawerContent>
          <DrawerTitle>Preview non-modal</DrawerTitle>
          Isi preview
        </DrawerContent>
      </Drawer>,
    );

    expect(await screen.findByRole("dialog", { name: "Preview non-modal" })).toBeInTheDocument();
    expect(document.querySelector('[data-slot="drawer-viewport"]')).toHaveAttribute("data-modal", "false");
    expect(document.querySelector('[data-slot="drawer-popup"]')).toHaveAttribute("data-swipe-axis", "y");
    expect(document.querySelector('[data-slot="drawer-overlay"]')).not.toBeInTheDocument();
    expect(document.querySelector('[data-slot="drawer-swipe-handle"]')).not.toBeInTheDocument();
  });
});
