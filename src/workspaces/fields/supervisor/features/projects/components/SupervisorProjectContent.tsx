"use client";

import { useState } from "react";
import { SupervisorPageLayout, SupervisorPageTitle } from "@/workspaces/fields/supervisor/shell/SupervisorPageLayout";
import { SupervisorAsyncStateView as AsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { useProjectsQuery } from "@/workspaces/fields/supervisor/features/projects/hooks/project.hooks";
import type { ProjectFilterParams } from "@/workspaces/fields/supervisor/features/projects/types/project.types";
import { SupervisorProjectList, SupervisorProjectListSkeleton } from "./SupervisorProjectList";

export function SupervisorProjectContent() {
  const [filters, setFilters] = useState<ProjectFilterParams>({
    page: 1,
    pageSize: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const projectsQuery = useProjectsQuery(filters, {
    surface: "fields/supervisor",
    keepPreviousData: true,
  });

  return (
    <SupervisorPageLayout
      headerContent={<SupervisorPageTitle>Project</SupervisorPageTitle>}
      overlap="raised"
    >
      <AsyncStateView
        isPlaceholderData={projectsQuery.isPlaceholderData} isFetching={projectsQuery.isFetching} isLoading={projectsQuery.isLoading}
        isError={projectsQuery.isError}
        error={projectsQuery.error}
        data={projectsQuery.data}
        onRetry={() => projectsQuery.refetch()}
        loadingFallback={<SupervisorProjectListSkeleton />}
        emptyTitle="Belum ada project ditugaskan"
        emptyDescription="Project yang ditugaskan kepadamu akan tampil di sini."
      >
        {(result) => (
          <SupervisorProjectList
            projects={result.data}
            meta={result.meta}
            onPageChange={(page) => setFilters((current) => ({ ...current, page }))}
            isPageChanging={projectsQuery.isPlaceholderData}
          />
        )}
      </AsyncStateView>
    </SupervisorPageLayout>
  );
}
