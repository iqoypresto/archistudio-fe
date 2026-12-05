"use client";

import Image from "next/image";
import Link from "next/link";
import { LogOut, PanelLeftOpen, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { getRoleLabel, isFieldRole } from "@/lib/utils/role";
import type { AuthUserProfile, UserRole } from "@/types/api/auth.types";
import type { ProjectListItem } from "@/types/api/project.types";
import { ProjectNavigation } from "./ProjectNavigation";
import { ProjectNavList } from "./ProjectNavList";
import { getGlobalNavGroups } from "./workspace-nav.config";

export function OfficeSidebar({
  role,
  projectId,
  project,
  projectTitle,
  user,
  onLogout,
  isLoggingOut,
}: {
  role: UserRole;
  projectId?: string;
  project?: ProjectListItem;
  projectTitle: string;
  user: AuthUserProfile | null;
  onLogout: () => Promise<void>;
  isLoggingOut: boolean;
}) {
  const { isMobile, setOpenMobile } = useSidebar();
  const closeOnNavigate = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <Sidebar>
      <SidebarHeader className="flex items-center border-b border-sidebar-border px-3 py-2 lg:h-12 lg:py-0">
        <SidebarBrandHeader
          role={role}
          projectTitle={projectTitle}
          onNavigate={closeOnNavigate}
        />
      </SidebarHeader>

      <SidebarContent>
        <ProjectNavList
          groups={getGlobalNavGroups(role, false)}
          onNavigate={closeOnNavigate}
          largeTouchTarget={isFieldRole(role)}
          layoutGroupId="office-global-navigation"
        />
        <ProjectNavigation
          projectId={projectId}
          activeProject={project}
          role={role}
          onNavigate={closeOnNavigate}
          largeTouchTarget={isFieldRole(role)}
          layoutGroupId="office-project-navigation"
        />
      </SidebarContent>

      {user && (
        <SidebarFooter className="border-t border-sidebar-border px-3 py-3">
          <AccountFooter user={user} onLogout={onLogout} isLoggingOut={isLoggingOut} />
        </SidebarFooter>
      )}
    </Sidebar>
  );
}

function SidebarBrandHeader({
  role,
  projectTitle,
  onNavigate,
}: {
  role: UserRole;
  projectTitle: string;
  onNavigate: () => void;
}) {
  const { open, isMobile, setOpen, setOpenMobile } = useSidebar();
  const isCollapsed = !open && !isMobile;

  if (isCollapsed) {
    return (
      <div className="flex w-full justify-center">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Buka sidebar"
          title="Buka sidebar (⌘B / Ctrl+B)"
          className="group/expand relative flex size-9 items-center justify-center rounded-lg bg-transparent transition-colors hover:bg-surface-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Image
            src="/brand/archistudio-logo.webp"
            alt=""
            width={28}
            height={28}
            className="size-7 shrink-0 object-contain transition-opacity duration-150 group-hover/expand:opacity-0 group-focus-visible/expand:opacity-0"
          />
          <PanelLeftOpen
            aria-hidden="true"
            className="pointer-events-none absolute size-4 text-text-primary opacity-0 transition-opacity duration-150 group-hover/expand:opacity-100 group-focus-visible/expand:opacity-100"
          />
        </button>
      </div>
    );
  }

  return (
    <div className="flex w-full min-w-0 items-center gap-1.5">
      <Link
        href={isFieldRole(role) ? "/field/home" : "/office/dashboard"}
        onClick={onNavigate}
        aria-label="ArchiStudio beranda"
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1.5 py-1 transition-colors hover:bg-surface-active/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Image src="/brand/archistudio-logo.webp" alt="" width={28} height={28} className="size-7 shrink-0 object-contain" />
        <div className="min-w-0">
          <p className="text-[13px] font-semibold leading-tight tracking-tight text-text-primary">ArchiStudio</p>
          <p className="truncate text-xs leading-tight text-text-muted">{projectTitle}</p>
        </div>
      </Link>
      {isMobile ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Tutup menu navigasi"
          title="Tutup menu navigasi"
          onClick={() => setOpenMobile(false)}
          className="size-11 shrink-0 rounded-lg text-text-secondary hover:bg-surface-active hover:text-text-primary"
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      ) : (
        <SidebarTrigger className="size-8 rounded-lg hover:bg-surface-active" />
      )}
    </div>
  );
}

function AccountFooter({
  user,
  onLogout,
  isLoggingOut,
}: {
  user: AuthUserProfile;
  onLogout: () => Promise<void>;
  isLoggingOut: boolean;
}) {
  const { open, isMobile } = useSidebar();
  const isCollapsed = !open && !isMobile;

  return (
    <div className={isCollapsed
      ? "flex flex-col items-center gap-2"
      : "flex items-center justify-between gap-2"}
    >
      {isCollapsed ? (
        <span title={user.name} className="flex size-8 items-center justify-center text-text-secondary">
          <UserRound className="size-4" aria-hidden="true" />
        </span>
      ) : (
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-text-primary">{user.name}</p>
          <p className="mt-0.5 truncate text-xs text-text-muted">{getRoleLabel(user.role)}</p>
        </div>
      )}
      <Button
        type="button"
        variant="outline"
        size={isCollapsed ? "icon" : "sm"}
        onClick={onLogout}
        disabled={isLoggingOut}
        aria-label="Keluar"
        title="Keluar"
        className="h-11 shrink-0 gap-1.5 px-3 text-xs text-text-secondary hover:text-text-primary md:h-8 md:px-2.5"
      >
        <LogOut className="size-3.5" />
        {!isCollapsed && <span>Keluar</span>}
      </Button>
    </div>
  );
}
