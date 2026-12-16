import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
try {
  const page = await browser.newPage(); await page.setViewport({ width: 360, height: 800 });
  await page.goto("http://127.0.0.1:3000/login", { waitUntil: "networkidle0" });
  const status = await page.evaluate(async () => {
    const csrf = await (await fetch("/api/v1/auth/csrf")).json();
    return (await fetch("/api/v1/auth/login", { method: "POST", headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf.data.csrfToken }, body: JSON.stringify({ identifier: "spv.design", password: "SpvLocalAudit123!" }) })).status;
  });
  assert.equal(status, 200);
  await page.goto("http://127.0.0.1:3000/fields/supervisor/reports", { waitUntil: "networkidle0" });
  await page.waitForFunction(() => document.body.innerText.includes("Semua kewajiban telah dipenuhi"));
  assert.equal(await page.$$eval('a[href*="/reports/new?"]', els => els.length), 0);
  assert.equal(await page.$$eval('a[href*="/reports/"]', els => els.length), 0);
  await page.screenshot({ path: path.resolve("../output/spv-design-e2e/360-reports-all-complete.png"), fullPage: true });
  await page.goto("http://127.0.0.1:3000/fields/supervisor/history", { waitUntil: "networkidle0" });
  await page.waitForSelector('a[aria-label="Halaman 2"]'); await page.click('a[aria-label="Halaman 2"]');
  await page.waitForFunction(() => document.querySelectorAll('[data-history-report]').length === 5);
  assert.equal(await page.$('.spv-history-late'), null);
  assert.ok((await page.$$eval('.spv-history-group-title', els => els.map(el => el.textContent))).every(label => !/Laporan|\d+ Laporan/.test(label)));
  assert.equal(await page.$('a[aria-label*="OTHER-PRIVATE"]'), null);
  await page.screenshot({ path: path.resolve("../output/spv-design-e2e/360-history-page-two.png"), fullPage: true });
  fs.writeFileSync(path.resolve("../output/spv-design-e2e/empty-results.json"), JSON.stringify({ passed: true, noObligationCards: true, historyUnaffected: true }, null, 2));
  process.stdout.write("SPV all-complete empty state passed.\n");
} finally { await browser.close(); }
