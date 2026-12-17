"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FolderPlus } from "lucide-react";
import { getOfficeProjectDetailHref } from "@/workspaces/office/shell/floating-add-project.helpers";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { PageInfoDialog } from "@/shared/components/ui/PageInfoDialog";
import { UnderlineTabsBar } from "@/shared/components/ui/UnderlineTabsNav";
import {
  useCreateProjectMutation,
  useProjectsQuery,
  useUpdateProjectMutation,
} from "@/workspaces/office/features/projects/hooks/project.hooks";
import { useAuthStore } from "@/core/auth/auth.store";
import { officeCapabilities } from "@/workspaces/office/policies/office-access.policy";
import type {
  ProjectFilterParams,
  ProjectListItem,
  ProjectStatus,
} from "@/workspaces/office/features/projects/types/project.types";
import { ProjectFilters } from "./ProjectFilters";
import { ProjectFormModal } from "./ProjectFormModal";
import { ProjectTable } from "./ProjectTable";

type ProjectStatusTab = "ALL" | ProjectStatus;

const STATUS_TABS: readonly { value: ProjectStatusTab; label: string }[] = [
  { value: "ALL", label: "Semua" },
  { value: "BERJALAN", label: "Berjalan" },
  { value: "PERSIAPAN", label: "Persiapan" },
  { value: "SELESAI", label: "Selesai" },
];

export function ProjectListContent() {
  const router = useRouter();
  const role = useAuthStore((state) => state.user?.role);
  const capabilities = officeCapabilities(role);
  const canManage = capabilities.canManageProjects;
  const [filters, setFilters] = useState<ProjectFilterParams>({
    page: 1,
    pageSize: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState<ProjectListItem | null>(null);

  const projectsQuery = useProjectsQuery(filters, { keepPreviousData: true });
  const createMutation = useCreateProjectMutation((createdProject) => {
    setIsFormModalOpen(false);
    router.push(getOfficeProjectDetailHref(createdProject.id));
  });
  const updateMutation = useUpdateProjectMutation(() => {
    setIsFormModalOpen(false);
    setProjectToEdit(null);
  });

  const handleFilterChange = (updates: Partial<ProjectFilterParams>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  };

  const activeTab: ProjectStatusTab = filters.status ?? "ALL";
  const statusCounts = projectsQuery.data?.statusCounts;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Semua Project"
        titleSuffix={
          <PageInfoDialog
            title="Tentang Semua Project"
            description="Kelola seluruh proyek (Persiapan, Berjalan, dan Selesai), jadwal pelaksanaan, zona waktu, serta area lapangan."
          />
        }
        action={
          canManage ? (
            <Button
              type="button"
              onClick={() => {
                setProjectToEdit(null);
                setIsFormModalOpen(true);
              }}
              className="h-11 gap-1.5 text-xs sm:h-9"
            >
              <FolderPlus className="size-3.5" aria-hidden="true" />
              Tambah Project
            </Button>
          ) : undefined
        }
      />

      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <UnderlineTabsBar
          ariaLabel="Filter status proyek"
          activeValue={activeTab}
          onChange={(tab) =>
            handleFilterChange({
              status: tab === "ALL" ? undefined : tab,
              page: 1,
            })
          }
          items={STATUS_TABS.map((t) => ({
            ...t,
            count: statusCounts
              ? t.value === "ALL"
                ? statusCounts.all
                : statusCounts[t.value]
              : t.value === activeTab
                ? projectsQuery.data?.meta.totalItems
                : undefined,
          }))}
        />

        <div className="p-4 sm:px-5">
          <ProjectFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={() =>
              setFilters({ page: 1, pageSize: 10, sortBy: "createdAt", sortOrder: "desc" })
            }
          />
        </div>

        <AsyncStateView
          isLoading={projectsQuery.isLoading}
          isError={projectsQuery.isError}
          error={projectsQuery.error}
          data={projectsQuery.data}
          isEmpty={(res) => res.data.length === 0}
          onRetry={() => projectsQuery.refetch()}
          emptyTitle="Belum ada proyek"
          emptyDescription="Tidak ada data proyek yang sesuai dengan kriteria pencarian atau status terpilih."
        >
          {(result) => (
            <ProjectTable
              projects={result.data}
              meta={result.meta}
              userRole={role}
              onPageChange={(page) => handleFilterChange({ page })}
              onPageSizeChange={(pageSize) => handleFilterChange({ pageSize, page: 1 })}
              isUpdating={projectsQuery.isPlaceholderData}
              onEdit={(project) => {
                setProjectToEdit(project);
                setIsFormModalOpen(true);
              }}
            />
          )}
        </AsyncStateView>
      </section>

      {canManage && (
        <ProjectFormModal
          isOpen={isFormModalOpen}
          onClose={() => {
            setIsFormModalOpen(false);
            setProjectToEdit(null);
          }}
          projectToEdit={projectToEdit}
          onSubmitCreate={(data) => createMutation.mutate(data)}
          onSubmitUpdate={(id, data) => updateMutation.mutate({ id, payload: data })}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
        />
      )}
    </div>
  );
}
