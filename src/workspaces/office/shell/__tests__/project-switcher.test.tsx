// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProjectSwitcher } from "../ProjectSwitcher";
import type { ProjectListItem } from "@/workspaces/office/features/projects/types/project.types";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  useProjectsQuery: vi.fn(),
  refetch: vi.fn(),
  query: { data: undefined, isLoading: false, isError: false, refetch: vi.fn() },
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("@/workspaces/office/features/projects/hooks/project.hooks", () => ({ useProjectsQuery: mocks.useProjectsQuery }));
vi.mock("@/shared/hooks/use-debounced-value", () => ({ useDebouncedValue: (value: string) => value }));

const project: ProjectListItem = {
  id: "p-1",
  code: "AS-01",
  name: "Renovasi Kantor",
  location: "Jakarta",
  clientName: "ArchiStudio",
  startDate: "2026-01-01",
  endDate: null,
  status: "BERJALAN",
  timezone: "Asia/Jakarta",
  routineHolidays: [],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("ProjectSwitcher", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, "scrollTo", { configurable: true, value: vi.fn() });
    Object.assign(mocks.query, { data: undefined, isLoading: false, isError: false, refetch: mocks.refetch });
    mocks.useProjectsQuery.mockReturnValue(mocks.query);
  });

  function openProjectOptions(input: HTMLElement) {
    const trigger = input.closest("[data-slot='input-group']")?.querySelector<HTMLButtonElement>("button[aria-haspopup='listbox']");
    if (!trigger) throw new Error("Project combobox trigger was not rendered.");
    fireEvent.click(trigger);
  }

  it("shows the active project even when it is absent from the current query and navigates after selection", async () => {
    const onNavigate = vi.fn();
    render(<ProjectSwitcher activeProject={project} onNavigate={onNavigate} compact />);
    const input = screen.getByRole("combobox", { name: "Cari dan pilih project" });
    openProjectOptions(input);

    const option = await screen.findByRole("option", { name: "AS-01 · Renovasi Kantor" });
    fireEvent.click(option);

    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/office/projects/p-1"));
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("shows loading and empty feedback inside the combobox popup", async () => {
    Object.assign(mocks.query, { isLoading: true });
    const { rerender } = render(<ProjectSwitcher compact />);
    openProjectOptions(screen.getByRole("combobox", { name: "Cari dan pilih project" }));
    expect(await screen.findByText("Memuat project...")).toBeInTheDocument();

    Object.assign(mocks.query, { isLoading: false, data: { data: [] } });
    rerender(<ProjectSwitcher compact />);
    openProjectOptions(screen.getByRole("combobox", { name: "Cari dan pilih project" }));
    expect(await screen.findByText("Project tidak ditemukan.")).toBeInTheDocument();
  });

  it("offers retry after a query error and sends typed search text to the query hook", async () => {
    Object.assign(mocks.query, { isError: true, data: { data: [project] } });
    render(<ProjectSwitcher activeProject={project} />);
    const retry = screen.getByRole("button", { name: /Gagal memuat/ });
    fireEvent.click(retry);
    expect(mocks.refetch).toHaveBeenCalledTimes(1);

    const input = screen.getByRole("combobox", { name: "Cari dan pilih project" });
    fireEvent.change(input, { target: { value: "renovasi" } });
    await waitFor(() => expect(mocks.useProjectsQuery).toHaveBeenLastCalledWith(
      { page: 1, pageSize: 100, search: "renovasi" },
      { staleTime: 60_000, surface: "office" },
    ));
    expect(within(screen.getByRole("region", { name: "Project Switcher" })).getByText("Project Switcher")).toBeInTheDocument();
  });
});
