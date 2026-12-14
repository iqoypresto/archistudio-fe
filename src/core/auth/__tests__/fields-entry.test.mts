import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { readFileSync } from "node:fs";
import { armFieldsEntry, finishFieldsEntry, fieldsEntryMatches, useFieldsEntryStore } from "../fields-entry.store";
import { useAuthStore } from "../auth.store";
afterEach(() => finishFieldsEntry());
describe("Fields manual-login entry", () => {
  it("starts unarmed and only arms for Fields roles", () => {
    assert.equal(useFieldsEntryStore.getState().pending, null);
    for (const role of ["OWNER", "ADMIN"]) { armFieldsEntry(role, "u"); assert.equal(useFieldsEntryStore.getState().pending, null); }
    for (const role of ["SITE_MANAGER", "SUPERVISOR"]) { armFieldsEntry(role, "field-user"); assert.equal(useFieldsEntryStore.getState().pending?.userId, "field-user"); assert.equal(useFieldsEntryStore.getState().pending?.role, role); }
  });
  it("only plays for the matching authenticated account and role", () => {
    for (const role of ["SITE_MANAGER", "SUPERVISOR"]) {
      armFieldsEntry(role, "field-user"); const pending = useFieldsEntryStore.getState().pending;
      assert.equal(fieldsEntryMatches(pending, role, "field-user"), true);
      assert.equal(fieldsEntryMatches(pending, role, "other"), false);
      assert.equal(fieldsEntryMatches(pending, role === "SITE_MANAGER" ? "SUPERVISOR" : "SITE_MANAGER", "field-user"), false);
      assert.equal(fieldsEntryMatches(pending, undefined, undefined), false);
    }
  });
  it("consumes an entry once and does not let an old completion erase a newer login", () => {
    armFieldsEntry("SITE_MANAGER", "sm"); const old = useFieldsEntryStore.getState().pending!;
    armFieldsEntry("SITE_MANAGER", "sm"); const current = useFieldsEntryStore.getState().pending!;
    assert.notEqual(old.id, current.id); finishFieldsEntry(old.id); assert.equal(useFieldsEntryStore.getState().pending?.id, current.id);
    finishFieldsEntry(current.id); assert.equal(useFieldsEntryStore.getState().pending, null);
  });
  it("clears a pending entry when the session is cleared", () => {
    armFieldsEntry("SITE_MANAGER", "sm"); useAuthStore.getState().clearSession(false); assert.equal(useFieldsEntryStore.getState().pending, null);
  });
});
describe("Fields adapted construction animation", () => {
  it("keeps the 3 second vector intro and removes the reference brand and embedded font outlines", () => {
    const raw = readFileSync(new URL("../../../../public/animations/fields-construction.json", import.meta.url), "utf8");
    const data = JSON.parse(raw);
    assert.equal((data.op - data.ip) / data.fr, 3); assert.equal(data.w, data.h);
    assert.deepEqual(data.layers.map((layer: { nm: string }) => layer.nm), ["divider", "structural_blocks", "crane_right", "crane_left", "girders", "blueprint_lines"]);
    assert.equal(data.chars, undefined); assert.equal(data.fonts, undefined); assert.equal(data.slots.text_company_name, undefined);
    assert.ok(!raw.includes("Archi Studio")); assert.equal(data.assets.length, 0);
  });
});
