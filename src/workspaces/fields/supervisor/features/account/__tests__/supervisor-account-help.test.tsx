// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SupervisorAccountPage } from "../SupervisorAccountPage";
import { SupervisorHelpPage } from "../SupervisorHelpPage";
const state = vi.hoisted(() => ({ user: null as unknown, home: { data: undefined as unknown, isLoading: false, isError: false, error: null as unknown, refetch: vi.fn() } }));
vi.mock("@/core/auth/auth.store", () => ({ useAuthStore: (select: (value: unknown) => unknown) => select({ user: state.user }) }));
vi.mock("../../home/hooks/use-supervisor-home", () => ({ useSupervisorHomeQuery: () => state.home }));
describe("Supervisor account and help", () => {
  beforeEach(() => { state.user = null; Object.assign(state.home, { data: { reportTasks: [] }, isLoading: false, isError: false, error: null }); });
  it("shows fallback account fields and empty assignments", () => {
    render(<SupervisorAccountPage />);
    expect(screen.getAllByText("Supervisor")).toHaveLength(2);
    expect(screen.getAllByText("Belum tersedia")).toHaveLength(4);
    expect(screen.getByText(/Belum ada penugasan aktif/)).toBeVisible();
  });
  it("renders account details, assigned areas and retryable errors", () => {
    state.user = { name: "Budi", username: "budi", phone: "081234567890", jobTitle: "Mandor" };
    state.home.data = { reportTasks: [{ areaId: "a", projectName: "Tower", areaCode: "A", areaName: "Lobby", assignmentStartDate: "2026-01-01" }] };
    const view = render(<SupervisorAccountPage />);
    expect(screen.getByText("Tower")).toBeVisible(); expect(screen.getByText("A · Lobby")).toBeVisible();
    Object.assign(state.home, { data: undefined, isError: true, error: new Error("Offline") });
    view.rerender(<SupervisorAccountPage />);
    fireEvent.click(screen.getByRole("button", { name: /coba/i })); expect(state.home.refetch).toHaveBeenCalledOnce();
  });
  it("expands reporting guidance and contact instructions", () => {
    render(<SupervisorHelpPage />);
    fireEvent.click(screen.getByRole("button", { name: "Mengapa laporan berikutnya terkunci?" }));
    expect(screen.getByText(/Laporan harian dibuat sesuai urutan tanggal/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Bagaimana mencatat pengeluaran?" }));
    expect(screen.getByText(/Pengeluaran baru mengikuti penugasan aktif/)).toBeVisible();
    expect(screen.getByRole("heading", { name: "Hubungi Admin Office" })).toBeVisible();
  });
});
