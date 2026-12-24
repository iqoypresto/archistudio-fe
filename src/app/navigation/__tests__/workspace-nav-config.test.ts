import { describe, expect, it } from "vitest";
import { getGlobalNavGroups, getProjectNavGroups } from "../workspace-nav.config";

describe("workspace navigation configuration", () => {
  it("builds field global navigation with optional project links", () => {
    const supervisor = getGlobalNavGroups("SUPERVISOR");
    const manager = getGlobalNavGroups("SITE_MANAGER", false);

    expect(supervisor.map((group) => group.label)).toEqual(["Lapangan", "Project"]);
    expect(supervisor[0].items.map((item) => item.href)).toContain("/fields/supervisor/finance");
    expect(manager.map((group) => group.label)).toEqual(["Lapangan"]);
    expect(manager[0].items.map((item) => item.href)).toContain("/fields/site-manager/supervisor-reports");
  });

  it("builds owner and admin workspace links with role-specific HR items", () => {
    const owner = getGlobalNavGroups("OWNER");
    const admin = getGlobalNavGroups("ADMIN", false);

    expect(owner[0].items.some((item) => item.href === "/office/projects")).toBe(true);
    expect(owner[1].items.map((item) => item.href)).toEqual([
      "/office/hr/freelance/payment", "/office/hr/agent/payment",
    ]);
    expect(admin.map((group) => group.label)).toEqual(["Workspace"]);
    expect(admin[0].items.some((item) => item.href === "/office/projects")).toBe(false);
  });

  it.each(["OWNER", "ADMIN", "SITE_MANAGER", "SUPERVISOR"] as const)("selects the %s project base and permission groups", (role) => {
    const groups = getProjectNavGroups("project-1", role);
    const hrefs = groups.flatMap((group) => group.items.map((item) => item.href));
    const projectBase = role === "SUPERVISOR" ? "/fields/supervisor/projects/project-1"
      : role === "SITE_MANAGER" ? "/fields/site-manager/projects/project-1"
        : "/office/projects/project-1";

    expect(hrefs).toContain(projectBase);
    expect(hrefs).toContain(`${projectBase}/comms/in`);
    expect(hrefs).toContain(`${projectBase}/comms/out`);
    expect(hrefs.some((href) => href.includes("document-out"))).toBe(role === "OWNER");
    expect(hrefs.some((href) => href.includes("document-in"))).toBe(role === "OWNER" || role === "ADMIN");
  });
});
