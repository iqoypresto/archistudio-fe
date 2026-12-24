// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EmptyState } from "../EmptyState";
import { ErrorState } from "../ErrorState";
import { UnderlineTabsBar } from "../UnderlineTabsNav";

describe("EmptyState and ErrorState", () => {
  it("renders optional description, custom icon, and action for an empty state", () => {
    render(<EmptyState title="Belum ada data" description="Data akan muncul di sini" icon={<span>Ikon khusus</span>} action={<button>Tambah data</button>} />);

    expect(screen.getByRole("heading", { name: "Belum ada data" })).toBeInTheDocument();
    expect(screen.getByText("Data akan muncul di sini")).toBeInTheDocument();
    expect(screen.getByText("Ikon khusus")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tambah data" })).toBeInTheDocument();
  });

  it("omits optional empty-state sections and supplies the default icon", () => {
    const { container } = render(<EmptyState title="Kosong" />);

    expect(screen.getByRole("heading", { name: "Kosong" })).toBeInTheDocument();
    expect(container.querySelector("svg")).toBeInTheDocument();
    expect(container.querySelector("p")).toBeNull();
    expect(container.querySelector("button")).toBeNull();
  });

  it("renders default error copy and calls retry when provided", () => {
    const onRetry = vi.fn();
    render(<ErrorState onRetry={onRetry} />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Gagal memuat data" })).toBeInTheDocument();
    expect(screen.getByText("Terjadi kendala saat mengambil data dari server.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("accepts custom error copy and hides retry without a handler", () => {
    render(<ErrorState title="Tidak tersedia" description="Coba nanti" retryLabel="Muat ulang" />);

    expect(screen.getByRole("heading", { name: "Tidak tersedia" })).toBeInTheDocument();
    expect(screen.getByText("Coba nanti")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Muat ulang" })).not.toBeInTheDocument();
  });
});

describe("UnderlineTabsBar", () => {
  const items = [{ value: "overview", label: "Ringkasan", count: 3 }, { value: "files", label: "Berkas" }] as const;

  it("marks the active tab and reports clicked tab values", () => {
    const onChange = vi.fn();
    render(<UnderlineTabsBar items={items} activeValue="overview" onChange={onChange} ariaLabel="Bagian proyek" rightSlot={<span>Aktif</span>} />);

    expect(screen.getByRole("tab", { name: /Ringkasan\s*\(3\)/ })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("tab", { name: "Berkas" }));
    expect(onChange).toHaveBeenCalledWith("files");
    expect(screen.getByText("Aktif")).toBeInTheDocument();
  });

  it("renders link navigation when any item has a destination", () => {
    render(<UnderlineTabsBar items={[{ value: "one", label: "Satu", href: "/one" }, { value: "two", label: "Dua", href: "/two" }]} activeValue="one" ariaLabel="Navigasi" />);

    expect(screen.getByRole("navigation", { name: "Navigasi" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Satu" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Dua" })).not.toHaveAttribute("aria-current");
  });

  it("omits count and right slot when not supplied", () => {
    render(<UnderlineTabsBar items={[{ value: "one", label: "Satu" }]} activeValue="one" />);

    expect(screen.queryByText("(undefined)")).not.toBeInTheDocument();
    expect(screen.queryByText("Aktif")).not.toBeInTheDocument();
  });
});
