// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { AreaListItem } from "@/workspaces/office/features/projects/types/area.types";
import { AreaCard } from "../AreaCard";

const baseArea: AreaListItem = {
  id: "area-1",
  projectId: "project-1",
  code: "A-01",
  name: "Area Barat",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

describe("AreaCard", () => {
  it("shows an unassigned state and hides actions without permissions", () => {
    render(
      <AreaCard
        area={baseArea}
        canEditArea={false}
        canViewHistory={false}
        onEdit={vi.fn()}
        onAssignSupervisor={vi.fn()}
        onAssignSiteManager={vi.fn()}
        onViewHistory={vi.fn()}
      />,
    );

    expect(screen.getByRole("heading", { name: "Area Barat" })).toBeInTheDocument();
    expect(screen.getByText("Belum ditugaskan", { selector: "span" })).toBeInTheDocument();
    expect(screen.getByText("Belum ada supervisor aktif yang ditugaskan.")).toBeInTheDocument();
    expect(screen.getByText("Site Manager")).toBeInTheDocument();
    expect(screen.getByText("Supervisor")).toBeInTheDocument();
    expect(screen.getByText("Belum ada Site Manager yang ditugaskan.")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows inactive supervisor and site manager details and forwards management actions", () => {
    const onEdit = vi.fn();
    const onAssignSupervisor = vi.fn();
    const onAssignSiteManager = vi.fn();
    const onViewHistory = vi.fn();
    const area: AreaListItem = {
      ...baseArea,
      activeAssignment: {
        id: "assignment-1",
        supervisorId: "supervisor-1",
        startDate: "2026-11-20T00:00:00.000Z",
        endDate: null,
        supervisor: {
          id: "supervisor-1",
          name: "Bima",
          username: "bima.spv",
          phone: "081234567890",
          jobTitle: "Site Supervisor",
          role: "SUPERVISOR",
          isActive: false,
        },
      },
      activeSiteManagerAssignment: {
        id: "manager-assignment-1",
        siteManagerId: "manager-1",
        startDate: "2026-11-01T00:00:00.000Z",
        endDate: null,
        siteManager: { id: "manager-1", name: "Rani" },
      },
    };
    render(
      <AreaCard
        area={area}
        canEditArea
        canViewHistory
        onEdit={onEdit}
        onAssignSupervisor={onAssignSupervisor}
        onAssignSiteManager={onAssignSiteManager}
        onViewHistory={onViewHistory}
      />,
    );

    expect(screen.getByText("Pengawas nonaktif")).toBeInTheDocument();
    expect(screen.getByText(/Akun pengawas sedang nonaktif/)).toBeInTheDocument();
    expect(screen.getByText("Rani")).toBeInTheDocument();
    expect(screen.getByText(/Sejak 01 Nov 2026/)).toBeInTheDocument();
    const smLabel = screen.getByText("Site Manager");
    const spvLabel = screen.getByText("Supervisor");
    expect(smLabel.compareDocumentPosition(spvLabel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const buttons = screen.getAllByRole("button");
    expect(buttons[2]).toHaveAccessibleName("Ganti Site Manager area Area Barat");
    expect(buttons[3]).toHaveAccessibleName("Ganti Supervisor area Area Barat");
    fireEvent.click(screen.getByRole("button", { name: "Riwayat penugasan area Area Barat" }));
    fireEvent.click(screen.getByRole("button", { name: "Edit area Area Barat" }));
    fireEvent.click(screen.getByRole("button", { name: "Ganti Supervisor area Area Barat" }));
    fireEvent.click(screen.getByRole("button", { name: "Ganti Site Manager area Area Barat" }));

    expect(onViewHistory).toHaveBeenCalledWith(area);
    expect(onEdit).toHaveBeenCalledWith(area);
    expect(onAssignSupervisor).toHaveBeenCalledWith(area);
    expect(onAssignSiteManager).toHaveBeenCalledWith(area);
  });

  it("shows active assignment labels and the unassigned site manager action", () => {
    const area: AreaListItem = {
      ...baseArea,
      activeAssignment: {
        id: "assignment-2",
        supervisorId: "supervisor-2",
        startDate: "2026-12-01T00:00:00.000Z",
        endDate: null,
        supervisor: {
          id: "supervisor-2",
          name: "Dewi",
          username: "dewi.spv",
          phone: "081111111111",
          jobTitle: "Supervisor",
          role: "SUPERVISOR",
          isActive: true,
        },
      },
    };
    const onAssignSiteManager = vi.fn();
    render(
      <AreaCard
        area={area}
        canEditArea
        canViewHistory={false}
        onEdit={vi.fn()}
        onAssignSupervisor={vi.fn()}
        onAssignSiteManager={onAssignSiteManager}
        onViewHistory={vi.fn()}
      />,
    );

    expect(screen.getByText("Aktif")).toBeInTheDocument();
    expect(screen.getByText("Dewi")).toBeInTheDocument();
    expect(screen.queryByText("@dewi.spv")).not.toBeInTheDocument();
    expect(screen.getByText("Sejak 01 Des 2026")).toBeInTheDocument();
    expect(screen.queryByText(/Supervisor ·/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ganti Supervisor area Area Barat" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tugaskan Site Manager area Area Barat" }));
    expect(onAssignSiteManager).toHaveBeenCalledWith(area);
  });
});
