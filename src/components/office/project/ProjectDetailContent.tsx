"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ErrorState } from "@/components/ui/ErrorState";
import {
  useAssignSiteManagerMutation,
  useAssignSupervisorMutation,
  useCreateAreaMutation,
  useProjectAreasQuery,
  useUpdateAreaMutation,
} from "@/hooks/area.hooks";
import {
  useArchiveProjectMutation,
  useCompleteProjectMutation,
  useProjectDetailQuery,
  useRestoreProjectMutation,
  useUpdateProjectMutation,
} from "@/hooks/project.hooks";
import { resolveAreaPermissions } from "@/lib/validation/area-access";
import { resolveProjectArchiveActions } from "@/lib/validation/project.validation";
import { useAuthStore } from "@/stores/auth.store";
import type { AreaListItem } from "@/types/api/area.types";
import { AreaFormModal } from "./AreaFormModal";
import { AssignSiteManagerModal } from "./AssignSiteManagerModal";
import { AssignSupervisorModal } from "./AssignSupervisorModal";
import { AssignmentHistoryDrawer } from "./AssignmentHistoryDrawer";
import { ProjectAreasSection } from "./ProjectAreasSection";
import { ProjectDetailHeader } from "./ProjectDetailHeader";
import { ProjectFormModal } from "./ProjectFormModal";
import { ProjectLifecycleDialogs } from "./ProjectLifecycleDialogs";

export function ProjectDetailContent({ projectId }: { projectId: string }) {
  const role = useAuthStore((state) => state.user?.role);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isAreaModalOpen, setIsAreaModalOpen] = useState(false);
  const [areaToEdit, setAreaToEdit] = useState<AreaListItem | null>(null);
  const [areaToAssign, setAreaToAssign] = useState<AreaListItem | null>(null);
  const [areaToAssignManager, setAreaToAssignManager] = useState<AreaListItem | null>(null);
  const [areaForHistory, setAreaForHistory] = useState<AreaListItem | null>(null);
  const [lifecycleModal, setLifecycleModal] = useState<"complete" | "archive" | "restore" | null>(null);

  const projectQuery = useProjectDetailQuery(projectId);
  const areasQuery = useProjectAreasQuery(projectId);
  const project = projectQuery.data;
  const { isSupervisorReadOnly, isProjectReadOnly, canViewHistory, canEditArea } =
    resolveAreaPermissions(role, project);
  const archiveActions = resolveProjectArchiveActions(role, project);

  const updateProject = useUpdateProjectMutation(() => setIsProjectModalOpen(false));
  const createArea = useCreateAreaMutation(projectId, () => setIsAreaModalOpen(false));
  const updateArea = useUpdateAreaMutation(projectId, () => {
    setIsAreaModalOpen(false);
    setAreaToEdit(null);
  });
  const assignSupervisor = useAssignSupervisorMutation(projectId, () => setAreaToAssign(null));
  const assignSiteManager = useAssignSiteManagerMutation(() => setAreaToAssignManager(null));
  const completeProject = useCompleteProjectMutation(() => setLifecycleModal(null));
  const archiveProject = useArchiveProjectMutation(() => setLifecycleModal(null));
  const restoreProject = useRestoreProjectMutation(() => setLifecycleModal(null));

  if (projectQuery.isError) {
    const message = projectQuery.error instanceof Error ? projectQuery.error.message : "Gagal memuat detail project.";
    return (
      <div className="space-y-4">
        <Link href="/office/projects" className="inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary">
          <ArrowLeft className="size-3.5" /> Kembali ke Daftar Project
        </Link>
        <ErrorState description={message} onRetry={() => projectQuery.refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <ProjectDetailHeader
        project={project}
        canEditProject={canEditArea && Boolean(project)}
        canCompleteProject={archiveActions.canComplete}
        canArchiveProject={archiveActions.canArchive}
        canRestoreProject={archiveActions.canRestore}
        isSupervisorReadOnly={isSupervisorReadOnly}
        isProjectReadOnly={isProjectReadOnly}
        onEditProject={() => setIsProjectModalOpen(true)}
        onCompleteProject={() => setLifecycleModal("complete")}
        onArchiveProject={() => setLifecycleModal("archive")}
        onRestoreProject={() => setLifecycleModal("restore")}
      />

      <ProjectAreasSection
        areas={areasQuery.data}
        isLoading={areasQuery.isLoading}
        isError={areasQuery.isError}
        error={areasQuery.error}
        canEditArea={canEditArea}
        canViewHistory={canViewHistory}
        onRetry={() => areasQuery.refetch()}
        onAddArea={() => { setAreaToEdit(null); setIsAreaModalOpen(true); }}
        onEditArea={(item) => { setAreaToEdit(item); setIsAreaModalOpen(true); }}
        onAssignSupervisor={setAreaToAssign}
        onAssignSiteManager={setAreaToAssignManager}
        onViewHistory={setAreaForHistory}
      />

      {canEditArea && project && (
        <>
          <ProjectFormModal
            isOpen={isProjectModalOpen}
            onClose={() => setIsProjectModalOpen(false)}
            projectToEdit={project}
            onSubmitCreate={() => undefined}
            onSubmitUpdate={(id, data) => updateProject.mutate({ id, payload: data })}
            isSubmitting={updateProject.isPending}
          />
          <AreaFormModal
            isOpen={isAreaModalOpen}
            onClose={() => { setIsAreaModalOpen(false); setAreaToEdit(null); }}
            areaToEdit={areaToEdit}
            onSubmitCreate={createArea.mutate}
            onSubmitUpdate={(id, data) => updateArea.mutate({ areaId: id, payload: data })}
            isSubmitting={createArea.isPending || updateArea.isPending}
          />
          <AssignSupervisorModal
            isOpen={Boolean(areaToAssign)}
            onClose={() => setAreaToAssign(null)}
            targetArea={areaToAssign}
            onSubmit={(id, data) => assignSupervisor.mutate({ areaId: id, payload: data })}
            isSubmitting={assignSupervisor.isPending}
          />
          <AssignSiteManagerModal
            isOpen={Boolean(areaToAssignManager)}
            onClose={() => setAreaToAssignManager(null)}
            area={areaToAssignManager}
            onSubmit={(id, payload) => assignSiteManager.mutate({ areaId: id, payload })}
            isSubmitting={assignSiteManager.isPending}
          />
        </>
      )}

      {canViewHistory && (
        <AssignmentHistoryDrawer
          isOpen={Boolean(areaForHistory)}
          onClose={() => setAreaForHistory(null)}
          targetArea={areaForHistory}
        />
      )}

      <ProjectLifecycleDialogs
        project={project ?? null}
        canComplete={archiveActions.canComplete}
        canArchive={archiveActions.canArchive}
        canRestore={archiveActions.canRestore}
        isCompleteOpen={lifecycleModal === "complete"}
        isArchiveOpen={lifecycleModal === "archive"}
        isRestoreOpen={lifecycleModal === "restore"}
        onCloseComplete={() => setLifecycleModal(null)}
        onCloseArchive={() => setLifecycleModal(null)}
        onCloseRestore={() => setLifecycleModal(null)}
        onConfirmComplete={completeProject.mutate}
        onConfirmArchive={archiveProject.mutate}
        onConfirmRestore={(id, payload) => restoreProject.mutate({ id, payload })}
        isCompleting={completeProject.isPending}
        isArchiving={archiveProject.isPending}
        isRestoring={restoreProject.isPending}
      />
    </div>
  );
}
