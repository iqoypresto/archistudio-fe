// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AreaListItem, AssignmentHistoryItem } from "@/workspaces/office/features/projects/types/area.types";
import { AssignmentHistoryDrawer } from "../AssignmentHistoryDrawer";

const mocks = vi.hoisted(() => ({ useAreaAssignmentsQuery: vi.fn() }));

vi.mock("@/workspaces/office/features/projects/hooks/area.hooks", () => ({
  useAreaAssignmentsQuery: mocks.useAreaAssignmentsQuery,
}));

const area: AreaListItem = {
  id: "area-1",
  projectId: "project-1",
  code: "A-01",
  name: "Area Barat",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

const history: AssignmentHistoryItem[] = [
  {
    id: "history-1",
    areaId: area.id,
    supervisorId: "supervisor-1",
    startDate: "2026-11-01T00:00:00.000Z",
    endDate: "2026-11-30T00:00:00.000Z",
    createdAt: "2026-11-01T00:00:00.000Z",
    supervisor: {
      id: "supervisor-1",
      name: "Bima",
      username: "bima.spv",
      phone: "081234567890",
      jobTitle: "Site Supervisor",
    },
    assignedBy: { id: "owner-1", name: "Ayu Owner" },
  },
  {
    id: "history-2",
    areaId: area.id,
    supervisorId: "supervisor-2",
    startDate: "2026-12-01T00:00:00.000Z",
    endDate: null,
    createdAt: "2026-12-01T00:00:00.000Z",
    supervisor: {
      id: "supervisor-2",
      name: "Dewi",
      username: "dewi.spv",
      phone: "081111111111",
      jobTitle: "Supervisor",
    },
    assignedBy: { id: "admin-1", name: "Raka Admin" },
  },
];

describe("AssignmentHistoryDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useAreaAssignmentsQuery.mockReturnValue({ data: [], isLoading: false, isError: false, refetch: vi.fn() });
  });

  it("does not render without a target area and disables the query while closed", () => {
    const { rerender } = render(<AssignmentHistoryDrawer isOpen onClose={vi.fn()} targetArea={null} />);
    expect(screen.queryByRole("heading", { name: /Riwayat Penugasan/ })).not.toBeInTheDocument();
    expect(mocks.useAreaAssignmentsQuery).toHaveBeenLastCalledWith(null);

    rerender(<AssignmentHistoryDrawer isOpen={false} onClose={vi.fn()} targetArea={area} />);
    expect(screen.queryByRole("heading", { name: /Riwayat Penugasan/ })).not.toBeInTheDocument();
    expect(mocks.useAreaAssignmentsQuery).toHaveBeenLastCalledWith(null);
  });

  it("shows active and completed history rows and closes through the dialog close action", () => {
    mocks.useAreaAssignmentsQuery.mockReturnValue({ data: history, isLoading: false, isError: false, refetch: vi.fn() });
    const onClose = vi.fn();
    render(<AssignmentHistoryDrawer isOpen onClose={onClose} targetArea={area} />);

    expect(mocks.useAreaAssignmentsQuery).toHaveBeenCalledWith(area.id);
    expect(screen.getByRole("heading", { name: "Riwayat Penugasan Area A-01" })).toBeInTheDocument();
    expect(screen.getByText("Dewi")).toBeInTheDocument();
    expect(screen.getByText("@dewi.spv")).toBeInTheDocument();
    expect(screen.getByText("Aktif")).toBeInTheDocument();
    expect(screen.getByText("Selesai")).toBeInTheDocument();
    expect(screen.getByText(/Ditetapkan oleh Ayu Owner/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tutup" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("shows the empty history state", () => {
    render(<AssignmentHistoryDrawer isOpen onClose={vi.fn()} targetArea={area} />);

    expect(screen.getByText("Belum ada riwayat penugasan")).toBeInTheDocument();
    expect(screen.getByText("Area ini belum memiliki catatan penugasan supervisor.")).toBeInTheDocument();
  });

  it("surfaces history errors and retries the query", () => {
    const refetch = vi.fn();
    mocks.useAreaAssignmentsQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error("History service failed"),
      refetch,
    });
    render(<AssignmentHistoryDrawer isOpen onClose={vi.fn()} targetArea={area} />);

    expect(screen.getByRole("alert")).toHaveTextContent("History service failed");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(refetch).toHaveBeenCalledOnce();
  });
});
