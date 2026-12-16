import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const base = process.env.SPV_CSS_BASE_URL ?? "http://localhost:3000";
const out = path.resolve("../output/spv-history-detail-revision");
fs.mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const user = { id: "fixture-user", name: "Supervisor Uji", username: "fixture", role: "SUPERVISOR", jobTitle: "Supervisor", isActive: true };
const project = { id: "22222222-2222-4222-8222-222222222222", name: "Project Renovasi Kantor", code: "UJI", timezone: "Asia/Jakarta" };
const area = { id: "11111111-1111-4111-8111-111111111111", code: "A", name: "Kamar Mandi Dalam" };
const ids = [3, 15, 20].map(n => `33333333-3333-4333-8333-${String(n).padStart(12, "0")}`);
const details = Object.fromEntries(ids.map((id, i) => [id, {
  id, reportNumber: `UJI-${i}`, archivedAt: null, reportDate: `2026-12-0${9-i}`, reportType: i ? "WORK" : "NO_WORK", status: "SUBMITTED", isLate: true, lateLabel: "Terlambat", submittedAt: "2026-12-14T17:03:00Z", signedByName: user.name, signedByTitle: "Supervisor", supervisor: user, project, area,
  weather: i ? "CERAH" : null, workerCount: i ? 8 : null, progressText: i ? "Pemasangan dan pemeriksaan pekerjaan diselesaikan sesuai gambar kerja." : null, obstaclesText: i ? "Jalur material dibatasi selama bongkar muat." : null, tomorrowPlanText: i ? "Melanjutkan pekerjaan dan pemeriksaan mutu bersama Site Manager." : null, noWorkReason: i ? null : "Material Terlambat",
  photoCount: [3, 15, 20][i], photos: Array.from({ length: [3, 15, 20][i] }, (_, p) => ({ id: `${id}-${p}`, storedFileId: `fixture-${i}-${p}`, contentPath: `/api/v1/files/fixture-${i}-${p}/content`, caption: null, sortOrder: p, takenAt: null, uploadedAt: "2026-12-14T17:02:00Z" })),
}]));
const meta = { page: 1, pageSize: 10, totalItems: 3, totalPages: 1, hasNextPage: false, hasPreviousPage: false };
const records = [];
try {
  const page = await browser.newPage();
  const errors = []; page.on("pageerror", e => errors.push(e.message));
  const requests = []; await page.setRequestInterception(true);
  page.on("request", async req => {
    const url = new URL(req.url());
    if (!url.pathname.includes("/api/")) {
      assert.ok([new URL(base).origin, "null"].includes(url.origin), `No external request: ${url}`);
      return req.continue();
    }
    requests.push(url.pathname + url.search);
    if (url.pathname.includes("/files/fixture-")) return req.respond({ status: 200, contentType: "image/png", body: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII=", "base64") });
    let data;
    if (url.pathname.endsWith("/auth/me")) data = user;
    else if (url.pathname.endsWith("/reports")) data = Object.values(details);
    else data = details[url.pathname.split("/").at(-1)];
    await req.respond({ status: data ? 200 : 404, contentType: "application/json", body: JSON.stringify(data ? { success: true, data, meta } : { success: false, error: { code: "FIXTURE_BLOCKED", message: "No real API calls allowed" } }) });
  });
  for (const width of [360, 430]) {
    await page.setViewport({ width, height: 850 });
    await page.goto(`${base}/fields/supervisor/history`, { waitUntil: "networkidle0", timeout: 90000 });
    await page.waitForSelector(".spv-history-card");
    assert.equal(await page.$(".spv-history-late"), null);
    assert.equal(await page.$eval(".spv-account-trigger", el => Boolean(el.querySelector('[data-slot="avatar"] svg.lucide-circle-user-round'))), true);
    assert.equal(await page.$(".spv-account-trigger img"), null);
    assert.ok(await page.$('nav[aria-label="Navigasi lapangan"]'));
    const groups = await page.$$eval(".spv-history-group-title", els => els.map(el => ({ text: el.textContent, size: getComputedStyle(el).fontSize, weight: getComputedStyle(el).fontWeight, space: getComputedStyle(el).paddingBottom })));
    assert.ok(groups.every(g => !g.text.includes("Laporan") && g.size === "14px" && Number(g.weight) <= 500 && parseFloat(g.space) >= 16));
    await page.screenshot({ path: path.join(out, `${width}-history.png`), fullPage: true });
    for (const [i, id] of ids.entries()) {
      requests.length = 0;
      await page.goto(`${base}/fields/supervisor/reports/${id}`, { waitUntil: "networkidle0", timeout: 90000 });
      await page.waitForSelector(".spv-report-detail");
      assert.equal(await page.$('nav[aria-label="Navigasi lapangan"]'), null);
      assert.equal(await page.$(".spv-account-trigger"), null);
      assert.ok(await page.$('.spv-detail-submission[data-late="true"]'));
      assert.equal(await page.$$eval(".spv-detail-photo-grid > *", els => els.length), 3);
      assert.equal(await page.$eval(".spv-detail-card-header", el => getComputedStyle(el).backgroundColor), "rgb(244, 236, 229)");
      assert.equal(await page.$eval(".spv-report-detail", () => document.documentElement.scrollWidth <= window.innerWidth), true);
      if (!i) { assert.ok(await page.$(".spv-no-work-summary")); assert.equal(await page.$(".spv-work-summary"), null); }
      else { assert.ok(await page.$(".spv-work-summary")); assert.equal(await page.$$eval(".spv-detail-card", els => els.length), 5); }
      await page.screenshot({ path: path.join(out, `${width}-${i ? `work-${details[id].photos.length}` : "no-work"}.png`), fullPage: true });
      assert.equal(requests.filter(r => r.includes("/files/") && !r.includes("variant=thumb")).length, 0, "Full photos remain private and deferred until preview");
      await page.click(i ? ".spv-detail-photo-more" : ".spv-detail-photo-button");
      await page.waitForSelector('[role="dialog"]');
      await page.waitForFunction(() => window.history.state?.supervisorOverlay === true);
      const expected = i ? 3 : 1;
      assert.ok(await page.$eval('[role="dialog"]', (el, text) => el.textContent.includes(text), `${expected} dari ${details[id].photos.length} foto`));
      await page.waitForSelector('[role="dialog"] button');
      await page.evaluate(() => [...document.querySelectorAll('[role="dialog"] button')].find(el => el.textContent.includes('Berikutnya')).click());
      await page.waitForFunction(text => document.querySelector('[role="dialog"]')?.textContent.includes(text), {}, `${expected % details[id].photos.length + 1} dari ${details[id].photos.length} foto`);
      await page.click('[aria-label="Tutup pratinjau foto"]');
      await page.waitForFunction(() => !window.history.state?.supervisorOverlay && !document.querySelector('[role="dialog"]:not([data-closed])'));
      records.push({ width, type: details[id].reportType, photos: details[id].photos.length, passed: true });
    }
  }
  assert.deepEqual(errors, []);
  fs.writeFileSync(path.join(out, "results.json"), JSON.stringify(records, null, 2));
  console.log(JSON.stringify(records, null, 2));
} finally { await browser.close(); }
