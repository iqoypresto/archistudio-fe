// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectStorageStatus } from "@/workspaces/office/features/projects/types/project-storage.types";
import { ProjectStorageGate } from "../ProjectStorageGate";

const mocks = vi.hoisted(() => ({
  queryResult: {} as Record<string, unknown>,
}));

vi.mock("@/workspaces/office/features/projects/hooks/project-storage.hooks", () => ({
  useProjectStorageStatus: () => mocks.queryResult,
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.ComponentProps<"a"> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

const preparingStatus: ProjectStorageStatus = {
  state: "PREPARING",
  readyCount: 2,
  totalCount: 5,
  startedAt: "2026-12-20T00:00:00.000Z",
  retrying: false,
  projectName: "Villa Melati",
  takingLonger: false,
};

function setQuery(overrides: Partial<{
  enabled: boolean;
  isFetching: boolean;
  isError: boolean;
  data: ProjectStorageStatus | undefined;
  refetch: () => void;
}> = {}) {
  mocks.queryResult = {
    enabled: true,
    isFetching: false,
    isError: false,
    data: preparingStatus,
    refetch: vi.fn(),
    ...overrides,
  };
}

describe("ProjectStorageGate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setQuery();
  });

  it("shows its children when storage checks are bypassed or storage is ready", () => {
    setQuery({ enabled: false });
    const view = render(
      <ProjectStorageGate projectId="project-1"><p>Isi detail project</p></ProjectStorageGate>,
    );
    expect(screen.getByText("Isi detail project")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    setQuery({ data: { ...preparingStatus, state: "READY", readyCount: 5 } });
    view.rerender(
      <ProjectStorageGate projectId="project-1"><p>Isi detail project</p></ProjectStorageGate>,
    );
    expect(screen.getByText("Isi detail project")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows preparing progress and an automatic retry notice", () => {
    setQuery({ data: { ...preparingStatus, retrying: true }, isFetching: true });
    const view = render(<ProjectStorageGate projectId="project-1"><p>Isi detail project</p></ProjectStorageGate>);

    expect(screen.getByRole("heading", { name: "Menyiapkan folder project" })).toBeInTheDocument();
    expect(screen.getByText("Villa Melati sudah tersimpan. Tunggu sampai seluruh folder siap.")).toBeInTheDocument();
    expect(screen.getByText("2/5 folder siap")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Folder project siap" })).toHaveAttribute("value", "2");
    expect(screen.getByText("Penyiapan sedang dicoba ulang secara otomatis.")).toBeInTheDocument();
    expect(view.container.querySelector("section")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("link", { name: "Kembali ke daftar project" })).toHaveAttribute("href", "/office/projects");
    expect(screen.queryByText("Isi detail project")).not.toBeInTheDocument();
  });

  it("explains when preparation is taking longer than usual", () => {
    setQuery({ data: { ...preparingStatus, takingLonger: true } });
    render(<ProjectStorageGate projectId="project-1"><p>Isi detail project</p></ProjectStorageGate>);

    expect(screen.getByText(/Penyiapan lebih lama dari biasanya/)).toBeInTheDocument();
  });

  it("shows a fetch error, disables retry while fetching, and retries when available", () => {
    const refetch = vi.fn();
    setQuery({ isError: true, isFetching: true, data: undefined, refetch });
    const view = render(<ProjectStorageGate projectId="project-1"><p>Isi detail project</p></ProjectStorageGate>);

    expect(screen.getByRole("heading", { name: "Status penyimpanan belum terbaca" })).toBeInTheDocument();
    expect(screen.getByText("Koneksi pemeriksaan terputus. Cek lagi untuk melanjutkan pada project yang sama.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cek lagi" })).toBeDisabled();

    setQuery({ isError: true, isFetching: false, data: undefined, refetch });
    view.rerender(<ProjectStorageGate projectId="project-1"><p>Isi detail project</p></ProjectStorageGate>);
    fireEvent.click(screen.getByRole("button", { name: "Cek lagi" }));
    expect(refetch).toHaveBeenCalledOnce();
  });

  it("offers a manual check for attention state without showing the loading spinner", () => {
    const refetch = vi.fn();
    setQuery({
      data: { ...preparingStatus, state: "ATTENTION", retrying: true, takingLonger: true },
      refetch,
    });
    const view = render(<ProjectStorageGate projectId="project-1"><p>Isi detail project</p></ProjectStorageGate>);

    expect(screen.getByRole("heading", { name: "Penyiapan folder perlu diperiksa" })).toBeInTheDocument();
    expect(screen.getByText("Project sudah tersimpan. Hubungi pengelola untuk memeriksa penyiapan folder, lalu cek lagi.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cek lagi" })).toBeEnabled();
    expect(screen.queryByText(/Penyiapan lebih lama dari biasanya/)).not.toBeInTheDocument();
    expect(view.container.querySelector("svg.animate-spin")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cek lagi" }));
    expect(refetch).toHaveBeenCalledOnce();
  });
});
