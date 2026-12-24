// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ProjectDetail } from "@/workspaces/office/features/projects/types/project.types";
import { ProjectDetailHeader } from "../ProjectDetailHeader";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.ComponentProps<"a"> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

const project: ProjectDetail = {
  id: "project-1",
  code: "PRJ-01",
  name: "Gedung Utama",
  location: "Bandung",
  clientName: "PT Contoh",
  startDate: "2026-12-01T00:00:00.000Z",
  endDate: null,
  status: "BERJALAN",
  timezone: "Asia/Jakarta",
  routineHolidays: [0, 8],
  createdAt: "2026-11-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
  areas: [],
  _count: { areas: 2, drawings: 3, commsEntries: 4, documents: 5 },
};

describe("ProjectDetailHeader", () => {
  it("renders project information and available quick links", () => {
    render(
      <ProjectDetailHeader
        project={project}
        canEditProject={false}
        canViewDocuments
        isSupervisorReadOnly={false}
        isProjectReadOnly={false}
        onEditProject={vi.fn()}
      />,
    );

    expect(screen.getByRole("link", { name: "Kembali ke Semua Project" })).toHaveAttribute("href", "/office/projects");
    expect(screen.getByRole("heading", { name: "Gedung Utama" })).toBeInTheDocument();
    expect(screen.getByText("Berjalan")).toBeInTheDocument();
    expect(screen.getByText("PT Contoh")).toBeInTheDocument();
    expect(screen.getByText("Libur: Min, 8")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Drawing aktif: 3/ })).toHaveAttribute("href", "/office/projects/project-1/drawings");
    expect(screen.getByRole("link", { name: /Catatan Comms: 4/ })).toHaveAttribute("href", "/office/projects/project-1/comms/in");
    expect(screen.getByRole("link", { name: /Document Out: 5/ })).toHaveAttribute("href", "/office/projects/project-1/document-out");
  });

  it("hides owner-only document link and calls the edit action when enabled", () => {
    const onEditProject = vi.fn();
    render(
      <ProjectDetailHeader
        project={project}
        canEditProject
        canViewDocuments={false}
        isSupervisorReadOnly={false}
        isProjectReadOnly
        onEditProject={onEditProject}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Edit Project" }));
    expect(onEditProject).toHaveBeenCalledOnce();
    expect(screen.queryByRole("link", { name: /Document Out/ })).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Proyek ini berstatus Selesai");
  });

  it("shows a loading title and gives supervisor read-only messaging precedence", () => {
    render(
      <ProjectDetailHeader
        canEditProject={false}
        isSupervisorReadOnly
        isProjectReadOnly
        onEditProject={vi.fn()}
      />,
    );

    expect(screen.getByRole("heading", { name: "Memuat Project..." })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("hanya area yang sedang ditugaskan");
    expect(screen.queryByRole("button", { name: "Edit Project" })).not.toBeInTheDocument();
  });
});
