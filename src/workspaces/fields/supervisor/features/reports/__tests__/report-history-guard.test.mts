import assert from "node:assert/strict";
import { describe, it } from "vitest";
import { createReportHistoryGuard, type ReportHistoryHost } from "../lib/report-history-guard";
function browser(previous = false) {
  const target = new EventTarget(); const url = "https://app.test/fields/supervisor/reports/new?date=2026-12-03";
  const entries = [{ url, state: { nextState: "preserved" } as Record<string, unknown> }]; if (previous) entries.unshift({ url: "https://app.test/fields/supervisor/reports", state: { nextState: "list" } }); let index = entries.length - 1;
  const move = (delta: number) => {
    if (index + delta < 0 || index + delta >= entries.length) return;
    index += delta;
    const state = entries[index]!.state;
    queueMicrotask(() => target.dispatchEvent(Object.assign(new Event("popstate"), { state })));
  };
  const host: ReportHistoryHost = { location: { get href() { return entries[index]!.url; } },
    history: { get state() { return entries[index]!.state; }, back: () => move(-1), forward: () => move(1),
      pushState: (state, _unused, url) => { entries.splice(index + 1); entries.push({ state, url: String(url) }); index++; } },
    addEventListener: (type, fn, capture) => target.addEventListener(type, fn as EventListener, capture),
    removeEventListener: (type, fn, capture) => target.removeEventListener(type, fn as EventListener, capture) };
  return { host, entries, index: () => index };
}
const tick = () => new Promise<void>(resolve => setImmediate(resolve));
describe("SPV report history ownership", () => {
  it("restores real Back once without adding repeated history entries", async () => {
    const page = browser(); let requests = 0;
    const guard = createReportHistoryGuard(page.host, "form", () => requests++);
    for (let attempt = 1; attempt <= 5; attempt++) {
      page.host.history.back(); await tick();
      assert.equal(requests, attempt); assert.equal(page.entries.length, 2); assert.equal(page.index(), 1);
      assert.equal(page.host.history.state.nextState, "preserved");
    }
    guard.dispose();
  });
  it("restores two rapid Back presses even when the second reaches a different route", async () => {
    const page = browser(true); let requests = 0;
    const guard = createReportHistoryGuard(page.host, "form", () => requests++);
    page.host.history.back(); page.host.history.back(); await tick();
    assert.equal(page.index(), 2); assert.equal(requests, 1); assert.equal(page.entries.length, 3); guard.dispose();
  });
  it("releases the sentinel without requesting exit, and repeated release returns the same promise", async () => {
    const page = browser(); let requests = 0;
    const guard = createReportHistoryGuard(page.host, "form", () => requests++);
    const first = guard.release(); assert.equal(guard.release(), first); await first;
    assert.equal(requests, 0); assert.equal(page.index(), 0); guard.dispose();
  });
  it("does not push a duplicate sentinel when the token is already current", () => {
    const page = browser();
    page.entries[0]!.state.supervisorReportGuard = "form";
    const guard = createReportHistoryGuard(page.host, "form", () => {});

    assert.equal(page.entries.length, 1);
    guard.dispose();
  });
  it("resolves release immediately when the form no longer owns the current history entry", async () => {
    const page = browser();
    const guard = createReportHistoryGuard(page.host, "form", () => {});
    const back = page.host.history.back;
    page.entries[page.index()]!.state = { nextState: "navigated" };

    await guard.release();

    assert.equal(page.host.history.back, back);
    assert.equal(page.index(), 1);
    guard.dispose();
  });
  it("settles a pending release when the guard is disposed", async () => {
    const page = browser();
    const guard = createReportHistoryGuard(page.host, "form", () => {});
    let settled = false;
    const releasing = guard.release().then(() => { settled = true; });
    guard.dispose();

    await releasing;
    assert.equal(settled, true);
  });
  it("Strict Mode teardown/setup does not traverse history or duplicate the sentinel", async () => {
    const page = browser(); let requests = 0;
    const first = createReportHistoryGuard(page.host, "form", () => requests++); first.dispose();
    const second = createReportHistoryGuard(page.host, "form", () => requests++);
    await tick(); assert.equal(page.entries.length, 2); assert.equal(requests, 0);
    page.host.history.back(); await tick(); assert.equal(requests, 1); second.dispose();
  });
});
