// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectStorageStatus } from "../../types/project-storage.types";
import { ProjectStorageGate } from "../ProjectStorageGate";

const mocks = vi.hoisted(() => ({ query: {} as Record<string, unknown> }));
vi.mock("../../hooks/project-storage.hooks", () => ({ useProjectStorageStatus: () => mocks.query }));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}));

const status: ProjectStorageStatus = {
  state: "PREPARING", readyCount: 0, totalCount: 7, startedAt: "2026-12-28T05:45:36Z",
  retrying: false, projectName: "Project Tes Manual", takingLonger: false,
};
function setStatus(overrides: Partial<ProjectStorageStatus> = {}, query: Record<string, unknown> = {}) {
  mocks.query = { enabled: true, data: { ...status, ...overrides }, isFetching: false, isError: false, refetch: vi.fn(), ...query };
}
const gate = () => <ProjectStorageGate projectId="project-1"><p>Project siap digunakan</p></ProjectStorageGate>;

describe("ProjectStorageGate job status", () => {
  beforeEach(() => { setStatus(); });

  it("distinguishes queued work from running work and opens the project only when ready", () => {
    setStatus({ jobStatus: "PENDING", attemptCount: 0, takingLonger: true });
    const view = render(gate());
    expect(screen.getByRole("heading", { name: "Penyiapan folder masih dalam antrean" })).toBeInTheDocument();
    expect(screen.getByText(/Pekerjaan penyiapan belum mulai diproses/)).toBeInTheDocument();
    expect(screen.getByText(/Biarkan halaman ini terbuka atau coba cek lagi beberapa saat/)).toBeInTheDocument();
    expect(screen.queryByText(/Percobaan penyiapan:/)).not.toBeInTheDocument();
    expect(screen.queryByText("Project siap digunakan")).not.toBeInTheDocument();
    expect(screen.queryByText(/worker.*mati/i)).not.toBeInTheDocument();

    setStatus({ jobStatus: "RUNNING", attemptCount: 1, readyCount: 3 });
    view.rerender(gate());
    expect(screen.getByText(/Proses penyiapan folder sedang berjalan/)).toBeInTheDocument();
    expect(screen.getByText("3/7 folder siap")).toBeInTheDocument();
    expect(screen.getByText("Percobaan penyiapan: 1.")).toBeInTheDocument();
    expect(screen.queryByText(/Minta pengelola/)).not.toBeInTheDocument();

    setStatus({ state: "READY", jobStatus: "DONE", readyCount: 7 });
    view.rerender(gate());
    expect(screen.getByText("Project siap digunakan")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows a scheduled retry without claiming that the worker is currently creating folders", () => {
    const nextRetryAt = "2026-12-28T06:15:30.000Z";
    setStatus({ jobStatus: "RETRY_WAIT", retrying: true, attemptCount: 2, nextRetryAt, problem: "DRIVE_TEMPORARY" });
    const view = render(gate());
    expect(screen.getByRole("heading", { name: "Menunggu percobaan ulang" })).toBeInTheDocument();
    expect(screen.getByText(/Penyiapan akan dicoba ulang sesuai jadwal/)).toBeInTheDocument();
    expect(screen.getByText("Layanan penyimpanan sedang mengalami gangguan sementara.")).toBeInTheDocument();
    expect(screen.getByText("Percobaan penyiapan: 2.")).toBeInTheDocument();
    expect(view.container.querySelector("time")).toHaveAttribute("dateTime", nextRetryAt);
    expect(view.container.querySelector("svg.animate-spin")).not.toBeInTheDocument();
  });

  it.each([
    ["FOLDER_UNAVAILABLE", "Folder penyimpanan tidak tersedia atau perlu dipulihkan. Hubungi pengelola."],
    ["DRIVE_AUTH", "Akses akun penyimpanan perlu diperiksa pengelola."],
    ["DRIVE_ACCESS", "Izin akses folder penyimpanan perlu diperiksa pengelola."],
    ["STORAGE_CHECK_REQUIRED", "Konfigurasi penyimpanan perlu diperiksa pengelola."],
  ] as const)("explains the safe %s category without showing provider internals", (problem, message) => {
    setStatus({ state: "ATTENTION", jobStatus: "BLOCKED", problem, takingLonger: true });
    render(gate());
    expect(screen.getByRole("heading", { name: "Penyiapan folder perlu diperiksa" })).toBeInTheDocument();
    expect(screen.getByText(message)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cek lagi" })).toBeEnabled();
    expect(screen.queryByText(problem)).not.toBeInTheDocument();
    expect(screen.queryByText(/Antrean belum mulai diproses/)).not.toBeInTheDocument();
  });

  it("omits an invalid retry date and retains a useful waiting state", () => {
    setStatus({ jobStatus: "RETRY_WAIT", nextRetryAt: "invalid-date" });
    const view = render(gate());
    expect(screen.getByRole("heading", { name: "Menunggu percobaan ulang" })).toBeInTheDocument();
    expect(view.container.querySelector("time")).not.toBeInTheDocument();
  });

  it("prioritizes a failed status check over stale operational hints", () => {
    setStatus({ jobStatus: "RETRY_WAIT", nextRetryAt: "2026-12-28T06:15:30Z", attemptCount: 2, problem: "DRIVE_AUTH" }, { isError: true });
    const view = render(gate());
    expect(screen.getByRole("heading", { name: "Status penyimpanan belum terbaca" })).toBeInTheDocument();
    expect(screen.queryByText("Akses akun penyimpanan perlu diperiksa pengelola.")).not.toBeInTheDocument();
    expect(screen.queryByText(/Percobaan penyiapan:/)).not.toBeInTheDocument();
    expect(view.container.querySelector("time")).not.toBeInTheDocument();
  });
});
