import { setup, reportUrl, button, textWait, pause, out, path, fs, assert, puppeteer } from "./spv-navigation-fixture.mjs";
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--disable-gpu"] });
let current; const results = [];
async function until(check) { const end = Date.now() + 15000; while (!check()) { if (Date.now() > end) throw Error("Missing fixture request"); await new Promise(resolve => setTimeout(resolve, 30)); } }
async function start(test) {
  const page = test.page; await page.goto(reportUrl, { waitUntil: "networkidle2", timeout: 90000 });
  await page.waitForFunction(() => [...document.querySelectorAll("button")].filter(e => e.textContent.trim() === "Ubah").length === 2);
  await page.evaluate(() => [...document.querySelectorAll("button")].filter(e => e.textContent.trim() === "Ubah")[1].click());
  const input = await page.waitForSelector("input[type=file]"); const file = path.join(out, "presentation-photo.png"); await page.screenshot({ path: file }); await input.uploadFile(file);
  await textWait(page, "Siap dikirim"); await button(page, "Lanjut"); await button(page, "Kirim Laporan"); await textWait(page, "Kirim laporan ini sekarang?"); await button(page, "Kirim laporan"); await until(test.hasChunk);
}
try {
  for (const mode of ["held", "denied", "unsupported", "late", "fallback", "reduced", "failed", "cancelled"]) {
    current = await setup(browser, "WORK", { wakeMode: ["fallback", "reduced", "failed", "cancelled"].includes(mode) ? "held" : mode, failAnimation: mode === "fallback" });
    const page = current.page;
    if (mode !== "reduced") await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
    await start(current); await textWait(page, "Tetap di halaman ini sampai laporan terkirim.");
    await textWait(page, "Jangan tekan Kembali, tutup aplikasi, atau kunci layar.");
    assert.ok(await page.$('[role="progressbar"][aria-label="Progres pengiriman laporan"]'));
    assert.ok(Number(await page.$eval('[role="progressbar"]', e => e.getAttribute("aria-valuenow"))) <= 99);
    if (mode === "cancelled") {
      await page.goBack(); await page.waitForSelector("#upload-exit-title"); await button(page, "Batalkan upload & keluar"); current.releaseChunk();
      await page.waitForFunction(() => location.pathname === "/fields/supervisor/reports"); await page.waitForFunction(() => window.__spvWake.active === 0);
      assert.equal(current.submissions.length, 0); assert.deepEqual(current.errors, []); results.push({ mode, passed: true }); console.log("PASS", mode); await page.close(); continue;
    }
    if (mode === "held") {
      await textWait(page, "Layar dijaga tetap menyala"); await page.waitForSelector('[data-report-upload-visual] div:not([hidden]) svg');
      for (const width of [360, 390, 1440]) {
        await page.setViewport({ width, height: 844 }); await pause();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        await page.screenshot({ path: path.join(out, `upload-info-${width}.png`) });
      }
      await page.evaluate(async () => { await window.__spvWake.drop(); document.dispatchEvent(new Event("visibilitychange")); });
      await page.waitForFunction(() => window.__spvWake.requests === 2 && window.__spvWake.active === 1);
      const count = current.assets.length; current.releaseChunk(); await until(current.hasSave); await textWait(page, "Menyimpan laporan");
      assert.equal(current.assets.length, count); assert.equal(await page.evaluate(() => window.__spvWake.requests), 2);
    } else {
      if (mode === "fallback") await page.waitForSelector('[data-report-upload-visual] > svg');
      if (mode === "reduced") { await pause(); assert.equal(current.assets.length, 0); }
      if (["denied", "unsupported", "late"].includes(mode)) await textWait(page, "Usahakan layar tetap menyala");
      current.releaseChunk(); await until(current.hasSave);
    }
    if (mode === "failed") {
      current.releaseSave("fail"); await textWait(page, "Laporan belum berhasil dikirim"); await page.waitForFunction(() => window.__spvWake.active === 0);
      assert.equal(await page.$("[data-report-upload-visual]"), null); assert.deepEqual(current.errors, []);
      results.push({ mode, passed: true }); console.log("PASS", mode); await page.close(); continue;
    }
    current.releaseSave(); await page.waitForSelector("#report-success-title");
    if (mode === "late") { await page.evaluate(() => window.__spvWake.resolve()); await page.waitForFunction(() => window.__spvWake.releases === 1 && window.__spvWake.active === 0); }
    if (mode !== "unsupported") await page.waitForFunction(() => window.__spvWake.active === 0);
    assert.deepEqual(current.errors, []); assert.equal(current.submissions.length, 1);
    results.push({ mode, passed: true }); console.log("PASS", mode); await page.close();
  }
  fs.writeFileSync(path.join(out, "presentation-results.json"), JSON.stringify({ fixtureOnly: true, results }, null, 2)); console.log(JSON.stringify({ results }));
} catch (error) {
  if (current && !current.page.isClosed()) { console.log("DEBUG", current.errors, await current.page.evaluate(() => ({ text: document.body.innerText, lock: window.__spvWake }))); await current.page.screenshot({ path: path.join(out, "presentation-debug.png") }); }
  throw error;
} finally { await browser.close(); }
