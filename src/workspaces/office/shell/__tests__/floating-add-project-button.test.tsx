// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FloatingAddProjectButton } from "../FloatingAddProjectButton";

const mocks = vi.hoisted(() => ({
  pathname: "/office/dashboard",
  push: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
  useRouter: () => ({ push: mocks.push }),
}));
vi.mock("@/workspaces/office/features/projects/hooks/project.hooks", () => ({
  useCreateProjectMutation: (onSuccess: (project: { id: string }) => void) => ({
    isPending: false,
    mutate: () => onSuccess({ id: "new-project" }),
  }),
}));
vi.mock("@/workspaces/office/features/projects/components/ProjectFormModal", () => ({
  ProjectFormModal: ({ isOpen, isSubmitting, onClose, onSubmitCreate }: {
    isOpen: boolean;
    isSubmitting: boolean;
    onClose: () => void;
    onSubmitCreate: (data: object) => void;
  }) => isOpen ? (
    <div role="dialog" aria-label="Tambah project">
      <span>{isSubmitting ? "Menyimpan" : "Siap"}</span>
      <button onClick={() => onSubmitCreate({ name: "Project Baru" })}>Simpan project</button>
      <button onClick={onClose}>Tutup modal</button>
    </div>
  ) : null,
}));

beforeEach(() => {
  mocks.pathname = "/office/dashboard";
  mocks.push.mockReset();
});

describe("FloatingAddProjectButton", () => {
  it("hides when project management is unavailable", () => {
    render(<FloatingAddProjectButton canManageProjects={false} />);
    expect(screen.queryByRole("button", { name: "Tambah Project Baru" })).not.toBeInTheDocument();
  });

  it("appears on the dashboard and project detail routes but not on the project index or unrelated routes", () => {
    const { rerender } = render(<FloatingAddProjectButton canManageProjects />);
    expect(screen.getByRole("button", { name: "Tambah Project Baru" })).toBeInTheDocument();

    mocks.pathname = "/office/projects";
    rerender(<FloatingAddProjectButton canManageProjects />);
    expect(screen.queryByRole("button", { name: "Tambah Project Baru" })).not.toBeInTheDocument();

    mocks.pathname = "/office/projects/project-42/reports";
    rerender(<FloatingAddProjectButton canManageProjects />);
    expect(screen.getByRole("button", { name: "Tambah Project Baru" })).toBeInTheDocument();

    mocks.pathname = "/office/finance";
    rerender(<FloatingAddProjectButton canManageProjects />);
    expect(screen.queryByRole("button", { name: "Tambah Project Baru" })).not.toBeInTheDocument();
  });

  it("opens and closes the create modal, then navigates to the new project after success", () => {
    render(<FloatingAddProjectButton canManageProjects />);
    fireEvent.click(screen.getByRole("button", { name: "Tambah Project Baru" }));
    expect(screen.getByRole("dialog", { name: "Tambah project" })).toBeInTheDocument();
    expect(screen.getByText("Siap")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tutup modal" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tambah Project Baru" }));
    fireEvent.click(screen.getByRole("button", { name: "Simpan project" }));
    expect(mocks.push).toHaveBeenCalledExactlyOnceWith("/office/projects/new-project");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
