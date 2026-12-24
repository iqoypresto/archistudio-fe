// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProjectMobileCard } from "../ProjectMobileCard";
import { ProjectChildBackLink } from "../ProjectChildBackLink";
import type { ProjectListItem } from "../../types/project.types";
const row: ProjectListItem = { id: "p", code: "P", name: "Tower", clientName: "Client", location: "Jakarta", startDate: "2026-01-01", endDate: null, status: "BERJALAN", timezone: "Asia/Jakarta", routineHolidays: [], createdAt: "2026-01-01", updatedAt: "2026-01-01" };
describe("Mobile project summary", () => {
  it("shows fallback area count, flexible schedule and a project link", () => {
    render(<ProjectMobileCard row={row} canEdit={false} onEdit={() => {}} />);
    expect(screen.getByText("Berjalan")).toBeVisible(); expect(screen.getByText("0 area")).toBeVisible();
    expect(screen.getByText(/Fleksibel.*Libur: -/)).toBeVisible();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/office/projects/p"); expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
  it.each(["SELESAI", "PERSIAPAN"] as const)("shows %s status, end date, holidays and edit action", (status) => {
    const item = { ...row, status, endDate: "2026-12-31", routineHolidays: [0, 6, 9], _count: { areas: 3 } }; const edit = vi.fn();
    render(<ProjectMobileCard row={item} canEdit onEdit={edit} />);
    expect(screen.getByText(status === "SELESAI" ? "Selesai" : "Persiapan")).toBeVisible();
    expect(screen.getByText("3 area")).toBeVisible(); expect(screen.getByText(/Libur: Min, Sab, 9/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Ubah Proyek" })); expect(edit).toHaveBeenCalledWith(item);
  });
  it("links a child screen back to its project overview", () => {
    render(<ProjectChildBackLink projectId="p" className="custom" />);
    expect(screen.getByRole("link", { name: "Kembali ke Overview & Area" })).toHaveAttribute("href", "/office/projects/p"); expect(screen.getByRole("link")).toHaveClass("custom");
  });
});
