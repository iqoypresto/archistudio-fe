"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { SidebarInset, SidebarProvider, SidebarTrigger, useSidebar } from "@/shared/components/ui/sidebar";
import { useLogoutMutation } from "@/core/auth/auth.hooks";
import { useProjectDetailQuery } from "@/workspaces/office/features/projects/hooks/project.hooks";
import { getRoleLabel } from "@/core/auth/role";
import { useAuthStore } from "@/core/auth/auth.store";
import { useSidebarNavStore } from "./sidebar-nav.store";
import type { AuthUserProfile } from "@/core/types/auth.types";
import { FloatingAddProjectButton } from "./FloatingAddProjectButton";
import { OfficeSidebar } from "./OfficeSidebar";
import { WorkspaceBreadcrumbs } from "./WorkspaceBreadcrumbs";
import { OfficeRouteGuard } from "./OfficeRouteGuard";
import { getOfficeGlobalNavGroups, getOfficeProjectNavGroups } from "./office-nav.config";
import { officeCapabilities } from "../policies/office-access.policy";

export function OfficeAppShell({ children, projectId: propProjectId }: { children: ReactNode; projectId?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ projectId?: string }>();
  const activeProjectId = propProjectId ?? (typeof params?.projectId === "string" ? params.projectId : undefined);
  const user = useAuthStore((state) => state.user);
  const role = user?.role ?? "ADMIN";
  const capabilities = officeCapabilities(user?.role);
  const projectQuery = useProjectDetailQuery(activeProjectId ?? "");
  const project = activeProjectId ? projectQuery.data : undefined;
  const projectTitle = project ? `${project.code} · ${project.name}` : activeProjectId ? "Project" : "Internal Office";
  const logoutMutation = useLogoutMutation();
  const breadcrumbGroups = activeProjectId
    ? getOfficeProjectNavGroups(activeProjectId, role)
    : getOfficeGlobalNavGroups(role, true);
  const showBreadcrumbs = pathname !== "/office/dashboard";

  async function handleLogout(): Promise<void> {
    await logoutMutation.mutateAsync();
    useSidebarNavStore.getState().reset();
    router.replace("/login");
  }

  const content = activeProjectId ? (
    <AsyncStateView
      isLoading={projectQuery.isLoading}
      isError={projectQuery.isError}
      error={projectQuery.error}
      data={project}
      onRetry={() => projectQuery.refetch()}
      emptyTitle="Project tidak ditemukan"
      emptyDescription="Project tidak tersedia atau Anda tidak memiliki akses."
    >
      {() => children}
    </AsyncStateView>
  ) : (
    children
  );

  return (
    <OfficeRouteGuard role={user?.role}>
      <SidebarProvider defaultOpen>
        <a
          href="#office-main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:border focus:border-border focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-text-primary focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-ring"
        >
          Langsung ke konten utama
        </a>
        <div className="flex min-h-dvh bg-canvas lg:items-start lg:gap-4 lg:p-4">
          <OfficeSidebar
            role={role}
            projectId={activeProjectId}
            project={project}
            projectTitle={projectTitle}
            user={user}
            onLogout={handleLogout}
            isLoggingOut={logoutMutation.isPending}
          />
          <SidebarInset>
            <OfficeMobileTopbar projectTitle={projectTitle} user={user} />
            <main
              id="office-main-content"
              className="mx-auto w-full max-w-7xl flex-1 p-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:p-6 sm:pb-24 lg:px-6 lg:pt-3 lg:pb-24"
            >
              {showBreadcrumbs && (
                <WorkspaceBreadcrumbs
                  groups={breadcrumbGroups}
                  projectTitle={activeProjectId ? projectTitle : undefined}
                  projectHref={activeProjectId ? `/office/projects/${activeProjectId}` : undefined}
                  isArchivedProject={Boolean(project?.archivedAt)}
                  className="mb-3"
                />
              )}
              {content}
            </main>
          </SidebarInset>
        </div>
        <FloatingAddProjectButton canManageProjects={capabilities.canManageProjects} />
      </SidebarProvider>
    </OfficeRouteGuard>
  );
}

function OfficeMobileTopbar({
  projectTitle,
  user,
}: {
  projectTitle: string;
  user: AuthUserProfile | null;
}) {
  const { setOpenMobile } = useSidebar();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-sidebar/95 pt-[env(safe-area-inset-top)] backdrop-blur-md lg:hidden">
      <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <SidebarTrigger className="size-11 rounded-xl border border-border bg-surface-input/90 hover:bg-surface-active/70" />
          <Link
            href="/office/dashboard"
            aria-label="ArchiStudio beranda"
            className="flex min-w-0 items-center gap-2 rounded-lg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Image
              src="/brand/archistudio-logo.webp"
              alt=""
              width={28}
              height={28}
              className="size-7 shrink-0 object-contain"
            />
            <div className="min-w-0">
              <p className="text-[13px] font-semibold leading-tight tracking-tight text-text-primary">
                ArchiStudio
              </p>
              <p className="truncate text-[11px] leading-tight text-text-muted">
                {projectTitle}
              </p>
            </div>
          </Link>
        </div>
        {user && (
          <button
            type="button"
            onClick={() => setOpenMobile(true)}
            title={`${user.name} · ${getRoleLabel(user.role)}`}
            aria-label={`Buka menu akun dan navigasi (${user.name})`}
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface-input text-xs font-semibold text-text-primary transition-colors hover:bg-surface-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {getUserInitials(user.name)}
          </button>
        )}
      </div>
    </header>
  );
}

function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}
