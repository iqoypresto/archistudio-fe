"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { ProjectFormModal } from "@/components/office/project/ProjectFormModal";
import { Button } from "@/components/ui/button";
import { useCreateProjectMutation } from "@/hooks/project.hooks";
import type { UserRole } from "@/types/api/auth.types";
import {
  canShowFloatingAddProject,
  getOfficeProjectDetailHref,
} from "./floating-add-project.helpers";
import { WorkspaceBreadcrumbs } from "./WorkspaceBreadcrumbs";
import type { WorkspaceNavGroup } from "./workspace-nav.config";

interface OfficeDesktopTopbarProps {
  role?: UserRole | null;
  breadcrumbGroups: WorkspaceNavGroup[];
  projectTitle?: string;
  projectHref?: string;
}

export function OfficeDesktopTopbar({
  role,
  breadcrumbGroups,
  projectTitle,
  projectHref,
}: OfficeDesktopTopbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const createMutation = useCreateProjectMutation((createdProject) => {
    setIsModalOpen(false);
    router.push(getOfficeProjectDetailHref(createdProject.id));
  });

  const showAddProject =
    canShowFloatingAddProject(role) && pathname !== "/office/projects";

  return (
    <>
      <header className="sticky top-0 z-20 hidden border-b border-border bg-canvas/95 backdrop-blur-sm lg:block">
        <div className="mx-auto flex h-12 w-full max-w-7xl items-center justify-between gap-4 px-6">
          <WorkspaceBreadcrumbs
            groups={breadcrumbGroups}
            projectTitle={projectTitle}
            projectHref={projectHref}
            className="min-w-0"
          />
          {showAddProject && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(true)}
              className="h-8 shrink-0 gap-1.5 text-xs"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              <span>Proyek Baru</span>
            </Button>
          )}
        </div>
      </header>

      {showAddProject && (
        <ProjectFormModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          projectToEdit={null}
          onSubmitCreate={(data) => createMutation.mutate(data)}
          onSubmitUpdate={() => {}}
          isSubmitting={createMutation.isPending}
        />
      )}
    </>
  );
}
