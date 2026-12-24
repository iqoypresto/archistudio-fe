// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ProjectListItem } from "@/workspaces/office/features/projects/types/project.types";
import { ProjectTable } from "../ProjectTable";

const project = (id: string, status: ProjectListItem["status"]): ProjectListItem => ({
  id,
  code: `PRJ-${id}`,
  name: `Proyek ${id}`,
  clientName: "PT Contoh",
  location: "Jakarta",
  startDate: "2026-01-05T00:00:00.000Z",
  endDate: null,
  status,
  timezone: "Asia/Jakarta",
  routineHolidays: [0, 8],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  _count: { areas: 3 },
});

describe("ProjectTable", () => {
  it("renders project details and status variants, and limits edit actions by role and status", () => {
    const onEdit = vi.fn();
    render(
      <ProjectTable
        projects={[
          project("running", "BERJALAN"),
          project("prep", "PERSIAPAN"),
          project("done", "SELESAI"),
        ]}
        userRole="ADMIN"
        onEdit={onEdit}
        onPageChange={vi.fn()}
      />,
    );

    expect(screen.getAllByText("PRJ-running")).toHaveLength(2);
    expect(screen.getAllByText("Proyek running")).toHaveLength(2);
    expect(screen.getAllByText("Berjalan")).toHaveLength(2);
    expect(screen.getAllByText("Persiapan")).toHaveLength(2);
    expect(screen.getAllByText("Selesai")).toHaveLength(2);
    expect(screen.getAllByText("3 area")).toHaveLength(6);
    expect(screen.getAllByRole("link", { name: "Detail" })[0]).toHaveAttribute("href", "/office/projects/running");
    expect(screen.getAllByRole("button", { name: "Ubah" })).toHaveLength(2);

    fireEvent.click(screen.getAllByRole("button", { name: "Ubah" })[0]);
    expect(onEdit).toHaveBeenCalledWith(expect.objectContaining({ id: "running" }));
  });

  it("forwards pagination, page-size, and updating state to the shared table", () => {
    const onPageChange = vi.fn();
    const onPageSizeChange = vi.fn();
    render(
      <ProjectTable
        projects={[project("one", "BERJALAN")]}
        meta={{ page: 1, pageSize: 10, totalItems: 21, totalPages: 3, hasNextPage: true, hasPreviousPage: false }}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        isUpdating
        onEdit={vi.fn()}
      />,
    );

    expect(screen.getByRole("navigation", { name: "Navigasi halaman" }).closest("[aria-busy]")).toHaveAttribute("aria-busy", "true");
    fireEvent.click(screen.getByRole("button", { name: "Halaman berikutnya" }));
    expect(onPageChange).not.toHaveBeenCalled();
    expect(screen.getByRole("combobox", { name: "Jumlah baris per halaman" })).toBeDisabled();
  });
});
