import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const base = process.env.SPV_CSS_BASE_URL ?? "http://localhost:3000";
const out = path.resolve("../output/spv-development-css"); fs.mkdirSync(out, { recursive: true });
const phase = process.env.SPV_CSS_PHASE ?? "before";
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const area = { id: "11111111-1111-4111-8111-111111111111", code: "A", name: "Kamar Mandi Dalam" };
const project = { id: "22222222-2222-4222-8222-222222222222", name: "Project Renovasi Kantor", code: "UJI", timezone: "Asia/Jakarta" };
const date = "2026-12-10";
const meta = { page: 1, pageSize: 10, totalItems: 2, totalPages: 1, hasNextPage: false, hasPreviousPage: false };
const user = { id: "css-fixture", name: "Supervisor CSS Uji", username: "css.fixture", phone: "089000000000", jobTitle: "Supervisor", role: "SUPERVISOR", isActive: true };
const reports = [0, 1].map(i => ({ id: `33333333-3333-4333-8333-33333333333${i}`, reportNumber: `CSS-${i}`, reportDate: `2026-12-0${9-i}`, submittedAt: "2026-12-09T07:15:00Z", isLate: Boolean(i), reportType: "WORK", status: "SUBMITTED", photoCount: 0, area, project, supervisor: user }));
const pending = [0, 1].map(i => ({ id: `pending-${i}`, reportId: null, projectId: project.id, projectName: project.name, areaId: area.id, areaCode: area.code, areaName: area.name, reportDate: `2026-12-${10+i}`, action: "CREATE_REPORT", status: "MISSING", canCreate: !i, requiredReportDate: i ? date : null, wouldBeLate: true }));
const results = [];
try {
  const page = await browser.newPage(); await page.setViewport({ width: 360, height: 800 });
  await page.setRequestInterception(true);
  page.on("request", async req => {
    const url = new URL(req.url());
    if (!url.pathname.includes("/api/")) return req.continue();
    let data;
    if (url.pathname.endsWith("/auth/me")) data = { success: true, data: user };
    else if (url.pathname.endsWith("/my-obligations")) data = { success: true, data: pending, meta };
    else if (url.pathname.endsWith("/reports")) data = { success: true, data: reports, meta };
    else data = { success: false, error: { code: "FIXTURE_BLOCKED", message: "No real API calls allowed" } };
    await req.respond({ status: data.success ? 200 : 404, headers: { "content-type": "application/json", "access-control-allow-origin": new URL(base).origin, "access-control-allow-credentials": "true" }, body: JSON.stringify(data) });
  });
  for (const route of ["reports", "history"]) {
    await page.goto(`${base}/fields/supervisor/${route}`, { waitUntil: "networkidle0", timeout: 90000 });
    await page.waitForSelector(route === "reports" ? ".spv-obligation-badge" : ".spv-history-card");
    const state = await page.evaluate(() => {
      const css = e => e && ({ display: getComputedStyle(e).display, background: getComputedStyle(e).backgroundColor, width: getComputedStyle(e).width });
      function rules(sheet) { try { return [...sheet.cssRules].flatMap(r => [r.cssText, ...(r.styleSheet ? rules(r.styleSheet) : [])]); } catch { return []; } }
      const all = [...document.styleSheets].flatMap(rules);
      return { stylesheets: [...document.styleSheets].map(s => s.href), listRule: all.some(r => r.includes(".spv-obligation-toolbar")), accountRule: all.some(r => r.includes(".spv-account-trigger")),
        badge: css(document.querySelector(".spv-obligation-badge")), heading: css(document.querySelector(".spv-history-card-heading")), profile: css(document.querySelector(".spv-account-trigger")) };
    });
    results.push({ route, ...state });
    assert.equal(state.listRule, true, `${route}: report list stylesheet is loaded`);
    assert.equal(state.accountRule, true, `${route}: account stylesheet is loaded`);
    assert.equal(state.profile.width, "48px", `${route}: profile button retains SPV styling`);
    assert.equal(state.profile.background, "rgb(242, 223, 209)");
    if (route === "reports") {
      assert.equal(state.badge.display, "flex"); assert.equal(state.badge.background, "rgb(251, 239, 213)");
    } else { assert.equal(state.heading.display, "flex"); assert.equal(state.heading.background, "rgb(244, 236, 229)"); }
    await page.screenshot({ path: path.join(out, `${phase}-${route}.png`), fullPage: true });
  }
  if (process.env.SPV_CSS_HMR === "1") {
    for (const name of ["report-lists", "account"]) {
      const file = path.resolve(`src/workspaces/fields/supervisor/${name}.css`);
      const original = fs.readFileSync(file, "utf8");
      const patched = `${original}\n.supervisor-ui { --spv-hmr-probe: ${name}; }\n`;
      try {
        fs.writeFileSync(file, patched);
        await page.waitForFunction(name => getComputedStyle(document.querySelector(".supervisor-ui")).getPropertyValue("--spv-hmr-probe").trim() === name, { timeout: 30000 }, name);
        const retained = await page.evaluate(() => ({ heading: getComputedStyle(document.querySelector(".spv-history-card-heading")).display,
          button: getComputedStyle(document.querySelector(".spv-account-trigger")).width }));
        assert.equal(retained.heading, "flex"); assert.equal(retained.button, "48px");
        results.push({ hotReload: name, passed: true });
      } finally {
        if (fs.readFileSync(file, "utf8") === patched) fs.writeFileSync(file, original);
        else throw new Error(`Concurrent edit detected in ${file}; preserved latest content.`);
      }
      await page.waitForFunction(() => !getComputedStyle(document.querySelector(".supervisor-ui")).getPropertyValue("--spv-hmr-probe").trim());
    }
    await page.reload({ waitUntil: "networkidle0" });
    assert.equal(await page.$eval(".spv-history-card-heading", el => getComputedStyle(el).display), "flex");
    results.push({ reloadAfterHmr: true, passed: true });
  }
  fs.writeFileSync(path.join(out, `${phase}.json`), JSON.stringify(results, null, 2));
  process.stdout.write(JSON.stringify(results, null, 2));
} finally { await browser.close(); }
