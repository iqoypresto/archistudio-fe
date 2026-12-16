import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";
import { verifyAccountDrawer } from "./spv-account-report-check.mjs";
const out = path.resolve("../output/spv-design-e2e");
const f = JSON.parse(fs.readFileSync(path.join(out, "fixture.json"), "utf8"));
const base = "http://127.0.0.1:3000";
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--disable-gpu"] });
const results = [], errors = [];
const page = await browser.newPage();
page.on("pageerror", error => errors.push(error.message));
page.on("request", request => {
  const url = new URL(request.url());
  if (!["127.0.0.1", "localhost"].includes(url.hostname) && !["blob:", "data:"].includes(url.protocol)) errors.push(`Unexpected external request: ${url.hostname}`);
});
async function text(value) { await page.waitForFunction(value => document.body.innerText.includes(value), { timeout: 20000 }, value); }
async function click(value) {
  await page.waitForFunction(value => [...document.querySelectorAll("button,a")].some(e => e.textContent.trim() === value && !e.disabled && e.getClientRects().length), {}, value);
  await page.evaluate(value => [...document.querySelectorAll("button,a")].find(e => e.textContent.trim() === value && !e.disabled && e.getClientRects().length).click(), value);
}
async function goto(suffix) {
  await page.goto(`${base}/fields/supervisor${suffix}`, { waitUntil: "networkidle0", timeout: 60000 });
  await page.waitForSelector(".supervisor-mobile.supervisor-ui");
}
async function login(identifier = "spv.design") {
  await page.goto(`${base}/login`, { waitUntil: "networkidle0" });
  const status = await page.evaluate(async identifier => {
    const csrf = await (await fetch("/api/v1/auth/csrf")).json();
    const res = await fetch("/api/v1/auth/login", { method: "POST", headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf.data.csrfToken }, body: JSON.stringify({ identifier, password: "SpvLocalAudit123!" }) });
    return res.status;
  }, identifier);
  assert.equal(status, 200);
}
async function visual(label) {
  // Measure the settled UI, not the transient scale of the modal entrance animation.
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.allSettled(document.getAnimations().filter(animation => animation.effect?.getTiming().iterations !== Infinity).map(animation => animation.finished));
  });
  const state = await page.evaluate(() => {
    const scope = document.querySelector(".supervisor-mobile.supervisor-ui");
    const small = [], tiny = [];
    const elements = new Set([...document.querySelectorAll(".supervisor-ui")].flatMap(root => [root, ...root.querySelectorAll("*")]));
    for (const el of elements) {
      if (!el.getClientRects().length || el.closest('[aria-hidden="true"], .sr-only, svg')) continue;
      const css = getComputedStyle(el), rect = el.getBoundingClientRect();
      if (css.visibility === "hidden" || css.display === "none") continue;
      const ownText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      if (ownText && parseFloat(css.fontSize) < 14) small.push({ tag: el.tagName, text: el.textContent.slice(0, 50), font: css.fontSize });
      if (el.matches("button,a,input:not([type=hidden]):not([type=file]),textarea,[role=combobox]") && !el.classList.contains("hidden") && (rect.width < 47.9 || rect.height < 47.9)) tiny.push({ tag: el.tagName, text: el.textContent.slice(0, 35), width: rect.width, height: rect.height });
    }
    const h = scope.querySelector("h1");
    const portalOverflow = [...document.querySelectorAll('[data-slot="dialog-content"], [data-slot="sheet-content"]')].filter(e => e.getClientRects().length).some(e => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1; });
    return { overflow: document.documentElement.scrollWidth > innerWidth || portalOverflow, small, tiny, headingFont: h && getComputedStyle(h).fontFamily,
      bodyFont: getComputedStyle(scope).fontFamily, primary: getComputedStyle(scope).getPropertyValue("--primary").trim() };
  });
  results.push({ label, ...state });
  await page.screenshot({ path: path.join(out, `${label}.png`), fullPage: true });
  assert.equal(state.overflow, false, `${label} page overflow`);
  assert.deepEqual(state.small, [], `${label} text below 14px`);
  assert.deepEqual(state.tiny, [], `${label} target below 48px`);
  assert.match(state.bodyFont, /Inter/);
  if (state.headingFont) assert.match(state.headingFont, /Jakarta/);
}
try {
  await page.setViewport({ width: 360, height: 800 });
  await login();
  const routes = ["/account", "/help", "/home", "/reports", "/history", "/projects", `/projects/${f.project.id}`, `/projects/${f.project.id}/drawings`, `/projects/${f.project.id}/comms`, "/finance", "/finance/new", `/reports/${f.late.id}`];
  for (const width of [360, 390, 448, 1440]) {
    await page.setViewport({ width, height: 850 });
    for (const route of routes) {
      await goto(route);
      await visual(`${width}-${route.replaceAll("/", "-").replaceAll(f.project.id, "project").replaceAll(f.late.id, "detail")}`);
    }
  }
  await page.setViewport({ width: 360, height: 800 });
  await goto("/finance/new"); await page.click("#expense-date"); await page.waitForSelector('[role="region"][aria-label="Kalender tanggal"]');
  await visual("360-date-picker");
  const calendar = await page.$eval(".spv-calendar-scroll", el => ({ width: el.clientWidth, scroll: el.scrollWidth }));
  assert.ok(calendar.scroll > calendar.width, "Narrow calendar scrolls locally instead of shrinking touch targets");
  await page.keyboard.press("Escape");
  await goto("/history"); await click("Filter"); await text("Filter laporan"); await visual("360-history-filter"); await page.keyboard.press("Escape");
  await goto("/reports");
  assert.equal(await page.$$eval('a[href*="/reports/new?"]', els => els.length), 1);
  assert.equal(await page.$$eval('a[href*="/reports/"]:not([href*="new"])', els => els.length), 0);
  assert.equal(await page.evaluate(async () => (await (await fetch("/api/v1/fields/supervisor/reports/my-obligations")).json()).meta.totalItems), 13);
  await page.click('a[aria-label="Halaman 2"]');
  await page.waitForFunction(() => document.querySelectorAll('[data-slot="card"]').length === 3);
  assert.equal(await page.$$eval('a[href*="/reports/"]:not([href*="new"])', els => els.length), 0);
  await goto("/history"); await page.waitForSelector('a[aria-label*="LATE-OWN"]'); await page.waitForSelector('a[aria-label*="ONTIME-OWN"]');
  assert.equal(await page.evaluate(() => document.body.innerText.includes("PRIVATE OTHER")), false);
  // Prepared READY metadata simulates a completed upload; finalization uses the real API/DB.
  await page.evaluate(f => sessionStorage.setItem(`archistudio:supervisor-report:v1:${f.spv.id}:${f.area.id}:${f.oldestDate}`, JSON.stringify({ version: 1, userId: f.spv.id, values: { reportType: "NO_WORK", noWorkReason: "LAPORAN BARU UJI E2E" }, step: 3,
    uploadSession: { sessionId: f.session.id, expiresAt: f.session.expiresAt }, photos: [{ id: "fixture-photo", fileName: "fixture.jpg", contentType: "image/jpeg", caption: "", storedFileId: f.file.id, uploadSessionId: null, takenAt: null }] })), f);
  await goto(`/reports/new?areaId=${f.area.id}&date=${f.oldestDate}`); await text("LAPORAN BARU UJI E2E");
  await visual("360-report-review");
  await click("Kirim Laporan"); await text("Kirim laporan ini sekarang?");
  const response = page.waitForResponse(r => r.url().endsWith("/reports/submit") && r.request().method() === "POST");
  await click("Kirim laporan"); assert.equal((await response).status(), 201); await text("Laporan Terkirim");
  await page.waitForFunction(() => location.pathname === "/fields/supervisor/reports", { timeout: 15000 });
  await text("Laporan Tertunda");
  assert.equal(await page.$$eval('a[href*="/reports/"]:not([href*="new"])', els => els.length), 0);
  await goto("/history");
  const sentId = await page.evaluate(async date => (await (await fetch(`/api/v1/fields/supervisor/reports?scope=own&reportDate=${date}`)).json()).data[0].id, f.oldestDate);
  await page.waitForSelector(`a[href="/fields/supervisor/reports/${sentId}"]`);
  await goto(`/reports/${sentId}`); await text("LAPORAN BARU UJI E2E");
  results.push({ label: "real-submit-pending-to-history", passed: true });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await goto("/reports"); await visual("360-reduced-motion-reports");
  // Representative SM/Office regression: their primary tokens remain distinct from SPV.
  for (const [identifier, route, selector, expected] of [["sm.design", "/fields/site-manager/home", ".site-manager-shell", "#6f4e37"], ["owner.design", "/office/dashboard", "body", null]]) {
    const p = await browser.newPage(); await p.goto(`${base}/login`, { waitUntil: "networkidle0" });
    const cookies = await p.cookies(); await p.deleteCookie(...cookies);
    await p.evaluate(async identifier => { const csrf = await (await fetch("/api/v1/auth/csrf")).json(); await fetch("/api/v1/auth/login", { method: "POST", headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf.data.csrfToken }, body: JSON.stringify({ identifier, password: "SpvLocalAudit123!" }) }); }, identifier);
    await p.goto(`${base}${route}`, { waitUntil: "networkidle0" }); await p.waitForSelector(selector);
    const primary = await p.$eval(selector, e => getComputedStyle(e).getPropertyValue("--primary").trim());
    if (expected) assert.equal(primary, expected); else assert.notEqual(primary, "#9c471d");
    results.push({ label: identifier, primary, passed: true }); await p.close();
  }
  results.push(...await verifyAccountDrawer(browser, f, out));
  assert.deepEqual(errors, []);
  fs.writeFileSync(path.join(out, "browser-results.json"), JSON.stringify({ passed: true, results, errors }, null, 2));
  process.stdout.write(`SPV browser: ${results.length} scenarios passed.\n`);
} catch (error) {
  await page.screenshot({ path: path.join(out, "failure.png"), fullPage: true }).catch(() => {});
  fs.writeFileSync(path.join(out, "browser-results.json"), JSON.stringify({ passed: false, results, errors, error: error.stack }, null, 2));
  throw error;
} finally { await browser.close(); }
