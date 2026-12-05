"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { FolderPlus } from "lucide-react";
import { ProjectFormModal } from "@/components/office/project/ProjectFormModal";
import { useCreateProjectMutation } from "@/hooks/project.hooks";
import type { UserRole } from "@/types/api/auth.types";
import {
  canShowFloatingAddProject,
  getOfficeProjectDetailHref,
} from "./floating-add-project.helpers";

export function FloatingAddProjectButton({ role }: { role?: UserRole | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const createMutation = useCreateProjectMutation((createdProject) => {
    setIsModalOpen(false);
    router.push(getOfficeProjectDetailHref(createdProject.id));
  });

  if (!canShowFloatingAddProject(role) || pathname === "/office/projects") {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsModalOpen(true)}
        aria-label="Tambah Project Baru"
        title="Tambah Project Baru"
        className="group fixed right-5 bottom-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.75rem))] z-40 inline-flex h-12 min-w-12 cursor-pointer items-center justify-center rounded-full border border-border bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-lg transition-[color,background-color,border-color,transform] duration-200 ease-out hover:-translate-y-0.5 hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas active:translate-y-0 motion-reduce:transition-none sm:right-6 sm:bottom-6 sm:px-4 lg:hidden"
      >
        <FolderPlus className="size-5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:ml-2 sm:inline">
          Tambah Project
        </span>
      </button>

      <ProjectFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        projectToEdit={null}
        onSubmitCreate={(data) => createMutation.mutate(data)}
        onSubmitUpdate={() => {}}
        isSubmitting={createMutation.isPending}
      />
    </>
  );
}
