import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { managerContextAreas, managerContextProjects } from "../lib/manager-context-options";
const areas = [
  { id: "a", name: "Area A", project: { id: "one", name: "Project One" } },
  { id: "b", name: "Area B", project: { id: "one", name: "Project One" } },
  { id: "c", name: "Area C", project: { id: "two", name: "Project Two" } },
];
describe("SM urgent project/area options", () => {
  it("deduplicates project choices strictly from the supplied authorized areas", () => {
    assert.deepEqual(managerContextProjects(areas), [{ id: "one", name: "Project One" }, { id: "two", name: "Project Two" }]);
    assert.deepEqual(managerContextProjects([]), []);
  });
  it("never offers an area from another or unselected project", () => {
    assert.deepEqual(managerContextAreas(areas, "one").map(area => area.id), ["a", "b"]);
    assert.deepEqual(managerContextAreas(areas, "two").map(area => area.id), ["c"]);
    assert.deepEqual(managerContextAreas(areas, "unknown"), []);
    assert.deepEqual(managerContextAreas(areas, ""), []);
  });
});
