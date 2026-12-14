export interface ManagerContextArea { id: string; name: string; project: { id: string; name: string } }
/** UI options are restricted to the authorized areas returned by the bootstrap endpoint. */
export function managerContextProjects(areas: ManagerContextArea[]) {
  return [...new Map(areas.map(area => [area.project.id, area.project])).values()];
}
export function managerContextAreas(areas: ManagerContextArea[], projectId: string) {
  return projectId ? areas.filter(area => area.project.id === projectId) : [];
}
