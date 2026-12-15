import { setup, reportUrl, button, textWait, pause, out, path, fs, assert, puppeteer } from "./spv-navigation-fixture.mjs";
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--disable-gpu"] });
const results = []; let current;
const exitSelector = '[data-slot="dialog-content"]:not([data-closed]) #upload-exit-title';
async function until(test) { const deadline = Date.now() + 15000; while (!test()) { if (Date.now() > deadline) throw Error("Fixture request was not reached"); await new Promise(resolve => setTimeout(resolve, 30)); } }
async function closed(page, id) { await page.waitForFunction(id => !document.querySelector(`[data-slot="dialog-content"]:not([data-closed]) #${id}`), {}, id); await pause(); }
async function prepare(test) {
  const page = test.page;
  await page.goto("http://localhost:3000/fields/supervisor/reports", { waitUntil: "networkidle2", timeout: 90000 });
  await page.goto(reportUrl, { waitUntil: "networkidle2", timeout: 90000 });
  await page.waitForFunction(() => [...document.querySelectorAll("button")].filter(e => e.textContent.trim() === "Ubah").length === 2);
  await page.evaluate(() => [...document.querySelectorAll("button")].filter(e => e.textContent.trim() === "Ubah")[1].click());
  const input = await page.waitForSelector("input[type=file]");
  const fixtureImage = path.join(out, "fixture-photo.png"); await page.screenshot({ path: fixtureImage }); await input.uploadFile(fixtureImage);
  await textWait(page, "Siap dikirim");
  await button(page, "Tambah keterangan"); await page.waitForSelector('[data-slot="dialog-content"]:not([data-closed])');
  await page.goBack(); await page.waitForFunction(() => !document.querySelector('[data-slot="dialog-content"]:not([data-closed])')); await pause();
  await button(page, "Lanjut");
}
async function confirm(page) { await button(page, "Kirim Laporan"); await textWait(page, "Kirim laporan ini sekarang?"); await button(page, "Kirim laporan"); }
try {
  for (const type of ["WORK", "NO_WORK"]) {
    current = await setup(browser, type); const page = current.page; await prepare(current);
    const length = await page.evaluate(() => history.length);
    await button(page, "Kirim Laporan"); await textWait(page, "Kirim laporan ini sekarang?"); await button(page, "Batal"); await closed(page, "final-submit-title");
    assert.equal(await page.$(exitSelector), null); assert.equal(current.submissions.length, 0);
    await button(page, "Kirim Laporan"); await textWait(page, "Kirim laporan ini sekarang?"); await page.goBack(); await closed(page, "final-submit-title");
    assert.equal(new URL(page.url()).pathname, "/fields/supervisor/reports/new");
    await confirm(page); await until(current.hasChunk); await pause(); assert.equal(await page.$(exitSelector), null);
    for (let attempt = 0; attempt < 3; attempt++) {
      await page.goBack(); await page.waitForSelector(exitSelector); await button(page, "Tetap di sini"); await closed(page, "upload-exit-title");
      assert.equal(await page.$(exitSelector), null); assert.equal(await page.evaluate(() => history.length), length);
      assert.equal(current.calls.filter(call => call.method === "DELETE").length, 0);
    }
    current.releaseChunk(); await until(current.hasSave); await textWait(page, "Menyimpan laporan");
    await page.goBack(); await page.waitForSelector(exitSelector); await textWait(page, "Laporan sedang disimpan");
    assert.equal(await page.evaluate(() => [...document.querySelectorAll("button")].some(e => e.textContent.includes("Batalkan upload & keluar") && e.getClientRects().length)), false);
    current.releaseSave(); await page.waitForSelector("#report-success-title"); await closed(page, "upload-exit-title");
    await page.screenshot({ path: path.join(out, `${type.toLowerCase()}-success.png`) }); await button(page, "Kembali ke Daftar Laporan");
    await page.waitForFunction(() => location.pathname === "/fields/supervisor/reports");
    await page.goBack({ waitUntil: "networkidle2" }); assert.equal(new URL(page.url()).pathname, "/fields/supervisor/reports");
    assert.equal(current.submissions.length, 1); assert.equal(current.submissions[0].reportType, type);
    assert.equal(current.calls.filter(call => call.method === "DELETE").length, 0); assert.deepEqual(current.errors, []);
    results.push(`${type}: confirm/cancel/Back, repeated Stay, saving lock, success/replace`); console.log("PASS", results.at(-1)); await page.close();
  }
  current = await setup(browser); await prepare(current); await confirm(current.page); await until(current.hasChunk);
  await current.page.goBack(); await current.page.waitForSelector(exitSelector); await button(current.page, "Batalkan upload & keluar"); current.releaseChunk();
  await current.page.waitForFunction(() => location.pathname === "/fields/supervisor/reports");
  assert.equal(current.submissions.length, 0); assert.ok(current.calls.some(call => call.method === "DELETE" && call.path.includes("/reports/upload-sessions/")));
  assert.deepEqual(current.errors, []); results.push("Confirmed cancellation cleans session and replaces route without submit"); await current.page.close();
  current = await setup(browser, "WORK", { unknownRecovery: true }); await prepare(current); await confirm(current.page); await until(current.hasChunk);
  current.releaseChunk(); await until(current.hasSave); current.releaseSave("fail"); await textWait(current.page, "Status pengiriman belum dapat dipastikan");
  for (let attempt = 0; attempt < 2; attempt++) {
    await current.page.goBack(); await current.page.waitForSelector(exitSelector); await textWait(current.page, "Laporan sedang disimpan");
    await button(current.page, "Tetap di sini"); await closed(current.page, "upload-exit-title"); assert.equal(await current.page.$(exitSelector), null);
  }
  current.recover(); await button(current.page, "Periksa status laporan"); await current.page.waitForSelector("#report-success-title");
  assert.equal(current.submissions.length, 1); assert.equal(current.calls.filter(call => call.method === "DELETE").length, 0);
  await button(current.page, "Kembali ke Daftar Laporan"); await current.page.waitForFunction(() => location.pathname === "/fields/supervisor/reports");
  assert.deepEqual(current.errors, []); results.push("Unknown result protects Back/Stay and recovers success without another submission"); await current.page.close();
  fs.writeFileSync(path.join(out, "report-results.json"), JSON.stringify({ fixtureOnly: true, results }, null, 2));
  console.log(JSON.stringify({ results }));
} catch (error) {
  if (current && !current.page.isClosed()) { console.log("DEBUG", current.calls, current.errors, await current.page.evaluate(() => ({ text: document.body.innerText, state: history.state }))); await current.page.screenshot({ path: path.join(out, "debug.png") }); }
  throw error;
} finally { await browser.close(); }
