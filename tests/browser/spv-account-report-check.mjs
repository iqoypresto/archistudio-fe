import assert from "node:assert/strict";
import path from "node:path";
export async function verifyAccountDrawer(browser, f, out) {
  const context = await browser.createBrowserContext(); const page = await context.newPage(); const checks = [];
  const calls = []; page.on("request", r => { const u = new URL(r.url()); if (u.pathname.includes("/api/")) calls.push(u.pathname); });
  const base = "http://127.0.0.1:3000";
  async function settled() { await page.evaluate(async () => { await Promise.allSettled(document.getAnimations().filter(a => a.effect?.getTiming().iterations !== Infinity).map(a => a.finished)); }); }
  async function button(label) {
    await page.waitForFunction(label => [...document.querySelectorAll("button")].some(e => e.textContent.includes(label) && e.getClientRects().length && !e.disabled), {}, label);
    await page.evaluate(label => [...document.querySelectorAll("button")].find(e => e.textContent.includes(label) && e.getClientRects().length && !e.disabled).click(), label);
  }
  async function login(identifier) {
    await page.goto(`${base}/login`, { waitUntil: "networkidle0" });
    const status = await page.evaluate(async identifier => { const csrf = await (await fetch("/api/v1/auth/csrf")).json();
      return (await fetch("/api/v1/auth/login", { method: "POST", headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf.data.csrfToken }, body: JSON.stringify({ identifier, password: "SpvLocalAudit123!" }) })).status;
    }, identifier); assert.equal(status, 200);
  }
  async function open() {
    await page.waitForSelector('button[aria-label="Buka akun Supervisor"]', { visible: true });
    await page.click('button[aria-label="Buka akun Supervisor"]');
    await page.waitForSelector('[data-slot="drawer-popup"][data-open]'); await settled();
    const r = await page.$eval('[data-slot="drawer-popup"]', e => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, width: r.width, height: innerHeight }; });
    assert.ok(r.top > 0 && Math.abs(r.bottom - r.height) < 3 && r.width <= 448);
  }
  try {
    await page.setViewport({ width: 360, height: 800 }); await login("spv.design");
    for (const route of ["home", "reports", "history", "projects", "finance"]) {
      await page.goto(`${base}/fields/supervisor/${route}`, { waitUntil: "networkidle0" });
      const before = calls.length; await open(); assert.equal(calls.length, before, "Opening account drawer must not fetch member/assignment/report data");
      const content = await page.$eval('[data-slot="drawer-popup"]', e => e.innerText);
      assert.ok(content.includes(f.spv.name)); assert.ok(!content.includes(f.other.name));
      await page.goBack(); await page.waitForFunction(() => !document.querySelector('[data-slot="drawer-popup"][data-open]'));
      assert.equal(new URL(page.url()).pathname, `/fields/supervisor/${route}`);
      checks.push({ route, accountDrawer: true, backDismisses: true, extraRequests: 0 });
    }
    await open(); await page.screenshot({ path: path.join(out, "360-account-drawer.png"), fullPage: false });
    await button("Profil Saya"); await page.waitForFunction(() => location.pathname.endsWith("/account"));
    await page.waitForFunction(name => document.body.innerText.includes(name), {}, f.area.name); await settled();
    assert.ok((await page.evaluate(() => document.body.innerText)).includes(f.spv.username));
    assert.ok(!(await page.evaluate(() => document.body.innerText)).includes(f.excluded.name));
    await page.screenshot({ path: path.join(out, "360-profile.png"), fullPage: true });
    await page.goBack(); await page.waitForFunction(() => location.pathname.endsWith("/finance"));
    assert.equal(await page.$('[data-slot="drawer-popup"][data-open]'), null);
    await open(); await button("Pusat Bantuan"); await page.waitForFunction(() => location.pathname.endsWith("/help"));
    await button("Mengapa laporan berikutnya terkunci?"); await page.waitForFunction(() => document.body.innerText.includes("tanggal yang diizinkan"));
    await page.screenshot({ path: path.join(out, "360-help.png"), fullPage: true });
    checks.push({ profile: "own identity and assignment", help: "Supervisor daily reporting", navigationHistory: "drawer entry released" });
    await page.goto(`${base}/fields/supervisor/history`, { waitUntil: "networkidle0" });
    await page.evaluate(() => sessionStorage.setItem("archistudio:supervisor-report:v1:fixture-sensitive", "private-fixture"));
    await open(); const logoutResponse = page.waitForResponse(r => r.url().endsWith("/auth/logout") && r.request().method() === "POST");
    await button("Keluar dari Akun"); assert.equal((await logoutResponse).status(), 200);
    await page.waitForFunction(() => location.pathname === "/login");
    assert.equal(await page.evaluate(() => sessionStorage.getItem("archistudio:supervisor-report:v1:fixture-sensitive")), null);
    await login("other.design"); await page.goto(`${base}/fields/supervisor/history`, { waitUntil: "networkidle0" });
    await page.waitForSelector('a[aria-label*="OTHER-PRIVATE"]');
    assert.equal(await page.$(`a[href="/fields/supervisor/reports/${f.late.id}"]`), null);
    await page.goto(`${base}/fields/supervisor/account`, { waitUntil: "networkidle0" });
    await page.waitForFunction(name => document.body.innerText.includes(name), {}, f.other.name);
    const switched = await page.evaluate(() => document.body.innerText);
    assert.ok(!switched.includes(f.spv.name)); assert.ok(!switched.includes(f.area.name));
    assert.ok(!calls.some(p => p.includes("/office/") || p.includes("/site-manager/") || p.includes("/members")));
    checks.push({ logoutRevokes: true, draftCleared: true, accountSwitch: "no old actor identity/reports/assignment", unrelatedEndpoints: 0 });
    return checks;
  } finally { await context.close(); }
}
