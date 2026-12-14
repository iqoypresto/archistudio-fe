import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { managerIdentity, managerProjectSupervisors } from "../lib/manager-home-display";
import type { SiteManagerBootstrap } from "../types/site-manager-bootstrap.types";

function area(projectId: string, supervisor: { id: string; name: string } | null): SiteManagerBootstrap["areas"][number] {
  return { assignmentId: "assignment", startsOn: "2026-12-01", endsOn: null,
    area: { id: "area", code: "A", name: "Area", project: { id: projectId, code: "P", name: "Project", status: "BERJALAN", timezone: "Asia/Jakarta" } }, supervisor };
}

describe("SM Home presentation uses authorized real data", () => {
  it("deduplicates the same Supervisor across areas and excludes other projects", () => {
    const rows = [area("own", { id: "b", name: "Budi" }), area("own", { id: "b", name: "Budi" }),
      area("other", { id: "x", name: "Outside" }), area("own", null), area("own", { id: "a", name: "Agus" })];
    assert.equal(managerProjectSupervisors(rows, "own"), "Budi, Agus");
    assert.equal(managerProjectSupervisors(rows, "unknown"), "");
    assert.equal(managerProjectSupervisors([], "own"), "");
  });
  it("does not conflate different people with the same name", () => {
    assert.equal(managerProjectSupervisors([area("own", { id: "1", name: "Budi" }), area("own", { id: "2", name: "Budi" })], "own"), "Budi, Budi");
  });
  it("uses the signed-in name and safe fallbacks without inventing an identity", () => {
    assert.deepEqual(managerIdentity("  Andi   Pratama "), { greeting: "Andi", initials: "AP" });
    assert.deepEqual(managerIdentity(""), { greeting: "Site Manager", initials: "SM" });
    assert.deepEqual(managerIdentity(undefined), { greeting: "Site Manager", initials: "SM" });
  });
});
