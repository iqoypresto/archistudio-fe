import type { SiteManagerBootstrap } from "../types/site-manager-bootstrap.types";

export function managerIdentity(name: string | undefined) {
  const words = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  return { greeting: words[0] ?? "Site Manager", initials: words.slice(0, 2).map(word => word[0]).join("").toUpperCase() || "SM" };
}

/** Names come exclusively from the authorized areas returned by the SM Home endpoint. */
export function managerProjectSupervisors(areas: SiteManagerBootstrap["areas"], projectId: string) {
  return [...new Map(areas.filter(row => row.area.project.id === projectId && row.supervisor)
    .map(row => [row.supervisor!.id, row.supervisor!.name])).values()].join(", ");
}
