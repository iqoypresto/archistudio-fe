import { setup, button, textWait, pause, out, path, fs, assert, puppeteer } from "./spv-navigation-fixture.mjs";
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--disable-gpu"] });
const test = await setup(browser), page = test.page, results = [];
const dialogs = '[data-slot="dialog-content"]:not([data-closed])';
async function until(check) { const end = Date.now() + 15000; while (!check()) { if (Date.now() > end) throw Error("Missing fixture request"); await new Promise(resolve => setTimeout(resolve, 30)); } }
async function noDialog() { await page.waitForFunction(selector => ![...document.querySelectorAll(selector)].some(e => e.getClientRects().length), {}, dialogs); await pause(); }
try {
  await page.goto("http://localhost:3000/fields/supervisor/finance", { waitUntil: "networkidle2", timeout: 90000 });
  await page.goto("http://localhost:3000/fields/supervisor/finance/new", { waitUntil: "networkidle2", timeout: 90000 });
  await page.waitForSelector("#expense-amount"); await page.type("#expense-amount", "50000"); await page.type("#expense-description", "Uji biaya lapangan");
  const input = await page.waitForSelector("input[type=file]"); const file = path.join(out, "finance-proof.png"); await page.screenshot({ path: file }); await input.uploadFile(file);
  await textWait(page, "Siap diunggah");
  const length = await page.evaluate(() => history.length);
  await page.click("#expense-date"); await page.waitForSelector(dialogs); await page.goBack(); await noDialog();
  await button(page, "Periksa Foto"); await page.waitForSelector(dialogs); await page.goBack(); await noDialog();
  results.push("Date picker and proof viewer close on Back without an exit loop");
  for (let index = 0; index < 3; index++) {
    await button(page, "Tinjau & Simpan"); await textWait(page, "Simpan pengeluaran ini?");
    if (index === 0) await page.goBack(); else await button(page, "Batal"); await noDialog();
    assert.equal(await page.evaluate(() => history.length), length);
    assert.equal(await page.$eval("#expense-description", e => e.value), "Uji biaya lapangan");
  }
  results.push("Review cancel/Back can repeat without reopening dialogs or losing input");
  for (let index = 0; index < 3; index++) {
    await page.goBack(); await textWait(page, "Tinggalkan catatan pengeluaran?"); await button(page, "Lanjut mengisi"); await noDialog();
    assert.equal(await page.evaluate(() => history.length), length);
  }
  results.push("Dirty-form Back and Stay remain stable across three attempts");
  await button(page, "Tinjau & Simpan"); await textWait(page, "Simpan pengeluaran ini?"); await button(page, "Unggah & Simpan"); await until(test.hasChunk);
  await page.goBack(); await pause(); await textWait(page, "Mengunggah Bukti Foto");
  assert.equal(await page.evaluate(() => document.body.innerText.includes("Tinggalkan catatan pengeluaran?")), false);
  test.releaseChunk(); await until(test.hasSave); await textWait(page, "Menyimpan Pengeluaran"); await page.goBack(); await pause();
  assert.equal(await page.evaluate(() => document.body.innerText.includes("Tinggalkan catatan pengeluaran?")), false);
  assert.equal(test.calls.filter(call => call.method === "DELETE").length, 0);
  test.releaseSave(); await page.waitForFunction(() => location.pathname === "/fields/supervisor/finance");
  await textWait(page, "Belum ada pengeluaran pada minggu ini."); await page.goBack({ waitUntil: "networkidle2" });
  assert.equal(new URL(page.url()).pathname, "/fields/supervisor/finance");
  assert.equal(test.calls.filter(call => call.method === "POST" && call.path.endsWith("/expenses")).length, 1);
  assert.deepEqual(test.errors, []); results.push("Upload/save cannot be cancelled by Back; success replaces form with finance history");
  await page.screenshot({ path: path.join(out, "finance-complete.png") });
  fs.writeFileSync(path.join(out, "finance-results.json"), JSON.stringify({ fixtureOnly: true, results }, null, 2)); console.log(JSON.stringify({ results }));
} catch (error) { console.log("DEBUG", test.calls, test.errors, await page.evaluate(() => ({ text: document.body.innerText, state: history.state }))); await page.screenshot({ path: path.join(out, "finance-debug.png") }); throw error; }
finally { await browser.close(); }
