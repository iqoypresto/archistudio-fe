import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const base = process.env.SPV_CSS_BASE_URL ?? "http://localhost:3000";
const out = path.resolve("../output/spv-finance-loading-pagination"); fs.mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const user = { id: "fixture-spv", name: "Budi Uji", username: "fixture", role: "SUPERVISOR", jobTitle: "Supervisor", isActive: true };
const project = { id: "22222222-2222-4222-8222-222222222222", name: "Project Renovasi Kantor", code: "UJI", timezone: "Asia/Jakarta", location: "Jakarta", clientName: "Klien Uji", status: "BERJALAN", createdAt: "2026-12-01T00:00:00Z", startDate: "2026-12-01", routineHolidays: [] };
const area = { id: "11111111-1111-4111-8111-111111111111", code: "A", name: "Kamar Mandi Dalam" };
const current = "2026-12-14", previous = "2026-12-07", expenseId = "44444444-4444-4444-8444-444444444444";
const context = { active: { area, project, startsOn: "2026-10-01", endsOn: null }, history: [] };
const expense = { id: expenseId, projectId: project.id, areaId: area.id, supervisorId: user.id, category: "MEAL", expenseDate: "2026-12-13", createdAt: "2026-12-13T05:30:00Z", amount: "350000", description: "Konsumsi makan siang tim lapangan (8 orang).", project, area, supervisor: user, proofStoredFileId: "fixture-proof", proofContentPath: "/files/fixture-proof/content", proofPhotos: [{ storedFileId: "fixture-proof", contentPath: "/files/fixture-proof/content", sortOrder: 0, fileName: "Struk_Makan_13Des.jpg", sizeBytes: 840000, uploadedAt: "2026-12-13T05:32:00Z" }] };
const categories = ["MEAL", "TRANSPORT_FUEL", "LODGING", "MATERIAL_SUPPLIES", "OTHER"];
let count = 0; const requests = [], errors = [], results = [], uploadedNames = [];
function meta(total, page = 1, pageSize = 10) { return { page, pageSize, totalItems: total, totalPages: Math.ceil(total/pageSize), hasNextPage: page*pageSize < total, hasPreviousPage: page > 1 }; }
try {
  const page = await browser.newPage(); page.on("pageerror", error => errors.push(error.message));
  await page.setRequestInterception(true);
  page.on("request", async req => {
    const url = new URL(req.url());
    if (!url.pathname.includes("/api/")) { assert.ok([new URL(base).origin, "null"].includes(url.origin)); return req.continue(); }
    requests.push(url.pathname + url.search);
    if (url.pathname.includes("/files/fixture-proof/")) return req.respond({ contentType: "image/png", body: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII=", "base64") });
    const p = Number(url.searchParams.get("page") || 1); const dataCount = count;
    let data, extra = {}, status = 200;
    if (url.pathname.endsWith("/auth/me")) data = user;
    else if (url.pathname.endsWith("/auth/csrf")) data = { csrfToken: "fixture-csrf" };
    else if (url.pathname.endsWith("/uploads/sessions")) { const body=JSON.parse(req.postData()); uploadedNames.push(body.file.fileName); status=422; }
    else if (url.pathname.endsWith("/expenses/context")) data = context;
    else if (url.pathname.endsWith("/expenses/periods")) {
      const weeks = [current, previous, "2026-11-30", "2026-11-23"];
      data = weeks.map(weekStart => ({ weekStart, weekEnd: new Date(Date.parse(weekStart)+6*86400000).toISOString().slice(0,10), totalAmount: weekStart === previous ? "570000" : "0" }));
      extra = { meta: meta(4, 1, 12), earliestWeek: "2026-10-05" };
    } else if (url.pathname.endsWith("/expenses/weekly-summary")) data = { projectId: project.id, weekStart: url.searchParams.get("weekStart"), weekEnd: "2026-12-20", totalAmount: dataCount ? "570000" : "0", categories: categories.map((category,i) => ({ category, amount: dataCount && i < 2 ? String([350000,220000][i]) : "0", count: dataCount && i < 2 ? 1 : 0, percentage: dataCount && i < 2 ? [61.4,38.6][i] : 0 })) };
    else if (url.pathname.endsWith(`/expenses/${expenseId}`)) data = expense;
    else if (/\/expenses\/[^/]+$/.test(url.pathname)) { status = 404; }
    else if (url.pathname.endsWith("/expenses")) { data = Array.from({ length: Math.min(10, Math.max(0,dataCount-(p-1)*10)) }, (_,i) => ({ ...expense, id: i === 0 && p === 1 ? expenseId : `expense-${p}-${i}`, category: i % 2 ? "TRANSPORT_FUEL" : "MEAL", amount: i % 2 ? "220000" : "350000" })); extra = { meta: meta(dataCount,p) }; }
    else if (url.pathname.endsWith("/my-obligations")) { data = Array.from({ length: Math.min(10,Math.max(0,dataCount-(p-1)*10)) }, (_,i) => ({ id: `pending-${p}-${i}`, reportId: null, projectId: project.id, projectName: project.name, areaId: area.id, areaCode: area.code, areaName: area.name, reportDate: `2026-12-${String(i+1).padStart(2,"0")}`, action: "CREATE_REPORT", status: "MISSING", canCreate: i === 0 && p === 1, requiredReportDate: "2026-12-01", wouldBeLate: true })); extra = { meta: meta(dataCount,p) }; }
    else if (url.pathname.endsWith("/reports")) { data = Array.from({ length: Math.min(10,Math.max(0,dataCount-(p-1)*10)) }, (_,i) => ({ id: `report-${p}-${i}`, reportNumber: `UJI-${p}-${i}`, reportDate: "2026-12-09", submittedAt: "2026-12-14T17:03:00Z", reportType: "WORK", isLate: true, status: "SUBMITTED", project, area, supervisor: user })); extra = { meta: meta(dataCount,p) }; }
    else if (url.pathname.endsWith("/projects")) { data = Array.from({ length: Math.min(10,Math.max(0,dataCount-(p-1)*10)) }, (_,i) => ({ ...project, id: `project-${p}-${i}`, name: `${project.name} ${i+1}` })); extra = { meta: meta(dataCount,p) }; }
    else status = 404;
    await new Promise(resolve => setTimeout(resolve, url.pathname.endsWith("/auth/me") ? 50 : 700));
    await req.respond({ status, contentType: "application/json", body: JSON.stringify(status === 200 ? { success: true, data, ...extra } : { success: false, error: { code: "RESOURCE_NOT_FOUND", message: "Fixture blocked unknown API" } }) });
  });
  async function goto(suffix) { await page.goto(`${base}/fields/supervisor/${suffix}`, { waitUntil: "networkidle0", timeout: 90000 }); await page.waitForSelector(".supervisor-ui"); }
  async function visual(name) {
    await page.evaluate(async () => { await document.fonts.ready; await Promise.allSettled(document.getAnimations().filter(a => a.effect?.getTiming().iterations !== Infinity).map(a => a.finished)); });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: no horizontal overflow`);
    await page.screenshot({ path: path.join(out, `${name}.png`), fullPage: true });
  }
  await page.setViewport({ width: 360, height: 850 });
  for (const [route,variant] of [["reports","reports"],["history","history"],["projects","project"],["finance","finance"],["finance/new","expense-form"],[`finance/${expenseId}`,"expense-detail"]]) {
    count=2; await page.goto(`${base}/fields/supervisor/${route}`,{waitUntil:"domcontentloaded",timeout:90000});
    await page.waitForSelector(`[data-supervisor-skeleton="${variant}"]`);
    await page.screenshot({path:path.join(out,`360-loading-${variant}.png`),fullPage:true});
  }
  for (const route of ["reports", "history", "projects", "finance"]) for (const total of [0,10,11]) {
    count = total; await goto(route);
    assert.equal(Boolean(await page.$('nav[aria-label="Navigasi halaman"]')), total > 10, `${route} ${total}: conditional pagination`);
    assert.equal(await page.evaluate(() => /Menampilkan\s+\d+[–-]\d+\s+dari/.test(document.body.innerText)), false);
    if (total > 10) {
      const center = await page.$eval('[data-slot="pagination-content"]', el => { const r=el.getBoundingClientRect(); return (r.left+r.right)/2; });
      assert.ok(Math.abs(center-180) < 2, `${route}: centered pagination`);
      await page.click('a[aria-label="Halaman 2"]');
      await page.waitForFunction(() => document.querySelector('a[aria-label="Halaman 2"]')?.getAttribute("aria-current") === "page");
    }
    results.push({ route, total, passed: true });
  }
  count = 2; await goto("reports");
  const before = await page.$eval(".spv-obligation-card", el => el.getBoundingClientRect().top);
  await page.evaluate(() => [...document.querySelectorAll("button")].find(el => el.textContent.includes("Segarkan")).click());
  await page.waitForSelector(".supervisor-refresh-progress");
  assert.equal(await page.$eval(".spv-obligation-card", el => el.getBoundingClientRect().top), before);
  assert.equal(await page.$eval(".supervisor-refresh-progress", el => el.getBoundingClientRect().height), 1);
  await page.waitForFunction(() => !document.querySelector(".supervisor-refresh-progress")); results.push({ refreshNoShift: true });
  for (const width of [360,430]) {
    await page.setViewport({ width, height: 850 });
    count=0; await goto(`finance?week=${current}`); assert.ok(await page.$(".spv-finance-empty")); await visual(`${width}-finance-empty`);
    count=2; await goto(`finance?week=${previous}`); assert.ok(await page.$(".spv-finance-donut")); await visual(`${width}-finance-donut`);
    const beforePeriods=requests.filter(r=>r.includes("/periods")).length;
    await page.click('[aria-label="Pilih periode minggu"]'); await page.waitForSelector(".spv-finance-period-option");
    assert.equal(requests.filter(r=>r.includes("/periods")).length, beforePeriods+1); await visual(`${width}-period-picker`);
    await page.evaluate(() => [...document.querySelectorAll(".spv-finance-period-option")].find(el=>el.textContent.includes("Minggu Ini")).click());
    await page.waitForFunction(current => new URL(location.href).searchParams.get("week")===current && !history.state?.supervisorAccount, {}, current);
    await page.waitForSelector(".spv-finance-current", { hidden: true });
    await goto(`finance/${expenseId}`); await page.waitForSelector(".spv-expense-detail");
    assert.equal(await page.$('.field-bottom-navigation'),null); assert.equal(await page.$('.spv-account-trigger'),null);
    assert.ok((await page.$eval(".spv-expense-detail",el=>el.textContent)).includes("Struk_Makan_13Des.jpg")); await visual(`${width}-expense-detail`);
    await page.click(".spv-expense-open-proof"); await page.waitForSelector(".spv-expense-viewer"); await visual(`${width}-proof-preview`);
    await page.waitForFunction(()=>history.state?.supervisorOverlay); await page.$eval('[aria-label="Tutup pratinjau foto"]', el => el.click());
    await page.waitForFunction(()=>!history.state?.supervisorOverlay && !document.querySelector('[role="dialog"]:not([data-closed])'));
    await goto("finance/new"); await page.waitForSelector(".spv-expense-proof-select");
    assert.ok(await page.$eval('.spv-expense-proof-select',el=>el.getBoundingClientRect().height>=148)); await visual(`${width}-expense-form`);
  }
  await goto("finance/55555555-5555-4555-8555-555555555555"); await page.waitForFunction(()=>document.body.innerText.includes("Pengeluaran tidak ditemukan"));
  await goto("finance/new"); await page.type('#expense-amount', '60000'); await page.type('#expense-description', 'Bukti pengeluaran dummy');
  await page.$eval('#expense-proof', async input => {
    const canvas=document.createElement('canvas'); canvas.width=640; canvas.height=480;
    const ctx=canvas.getContext('2d'); ctx.fillStyle='#eee'; ctx.fillRect(0,0,640,480); ctx.fillStyle='#333'; ctx.font='32px sans-serif'; ctx.fillText('BUKTI DUMMY',50,80);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    const transfer=new DataTransfer(); transfer.items.add(new File([blob],'Nama-Asli-Rumit-xyz.png',{ type:'image/png' })); input.files=transfer.files; input.dispatchEvent(new Event('change',{bubbles:true}));
  });
  await page.waitForFunction(()=>document.body.innerText.includes('Siap diunggah'));
  assert.ok(await page.evaluate(()=>document.body.innerText.includes('Bukti-Pengeluaran-')));
  await page.$eval('button[type="submit"]', el=>el.click());
  await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(el=>el.textContent.includes('Unggah & Simpan')));
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(el=>el.textContent.includes('Unggah & Simpan')).click());
  await page.waitForFunction(()=>document.body.innerText.includes('Fixture blocked unknown API'));
  assert.equal(uploadedNames.length,1); assert.match(uploadedNames[0],/^Bukti-Pengeluaran-\d{4}-\d{2}-\d{2}-01\.png$/);
  results.push({ uploadFileName: uploadedNames[0], uploadBlockedByFixture: true });
  assert.deepEqual(errors,[]); fs.writeFileSync(path.join(out,"results.json"),JSON.stringify({ passed:true, checks:results, api:"All requests isolated to fixtures; no real app records" },null,2)); console.log(JSON.stringify({ passed:true, checks:results },null,2));
} finally { await browser.close(); }
