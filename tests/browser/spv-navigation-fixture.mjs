import path from "node:path";
import fs from "node:fs";
import assert from "node:assert/strict";
import puppeteer from "puppeteer-core";
export { path, fs, assert, puppeteer };
export const out = path.resolve("../output/spv-report-navigation"); fs.mkdirSync(out, { recursive: true });
export const areaId = "11111111-1111-4111-8111-111111111111", sessionId = "22222222-2222-4222-8222-222222222222";
export const userId = "spv-navigation", reportDate = "2026-12-03";
export const reportUrl = `http://localhost:3000/fields/supervisor/reports/new?areaId=${areaId}&date=${reportDate}`;
const project = { id: "33333333-3333-4333-8333-333333333333", code: "UJI", name: "Project Uji", timezone: "Asia/Jakarta", status: "BERJALAN" };
const area = { id: areaId, code: "A", name: "Area Uji" };
const task = { areaId, areaCode: "A", areaName: area.name, projectId: project.id, projectCode: project.code, projectName: project.name,
  projectLocation: "", timezone: "Asia/Jakarta", routineHolidays: [], assignmentStartDate: "2026-01-01", assignmentEndDate: null,
  nextAllowedReportDate: reportDate, wouldBeLate: true, pendingDates: [reportDate], overdueDates: [reportDate], todayDate: "2026-12-14", isTodayRestDay: false, isTodaySubmitted: false };
const meta = { page: 1, pageSize: 20, totalItems: 0, totalPages: 0, hasNextPage: false, hasPreviousPage: false };
export async function setup(browser, type = "WORK", options = {}) {
  const page = await browser.newPage(); await page.setViewport({ width: 390, height: 844 });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  const errors = [], calls = [], submissions = [], assets = []; let releaseSave, releaseChunk, saveMode = options.saveMode ?? "hold", chunkMode = "hold", recovered = false;
  page.on("pageerror", error => errors.push(error.message));
  await page.evaluateOnNewDocument(({ areaId, sessionId, userId, reportDate, type }) => {
    if (sessionStorage.getItem("spv-navigation-fixture")) return; sessionStorage.setItem("spv-navigation-fixture", "1");
    sessionStorage.setItem(`archistudio:supervisor-report:v1:${userId}:${areaId}:${reportDate}`, JSON.stringify({ version: 1, userId,
      values: type === "WORK" ? { reportType: type, weather: "BERAWAN", workerCount: 39, progressText: "Pekerjaan uji lapangan", obstaclesText: "Tidak ada", tomorrowPlanText: "Lanjut pekerjaan" } : { reportType: type, noWorkReason: "Hujan Lebat" }, step: 3,
      uploadSession: { sessionId, expiresAt: new Date(Date.now() + 3600000).toISOString() },
      photos: [{ id: "photo-one", fileName: "bukti.jpg", contentType: "image/jpeg", caption: "", storedFileId: "44444444-4444-4444-8444-444444444444", uploadSessionId: null, takenAt: null }] }));
  }, { areaId, sessionId, userId, reportDate, type });
  if (options.wakeMode) await page.evaluateOnNewDocument(mode => {
    if (mode === "unsupported") { Object.defineProperty(navigator, "wakeLock", { value: undefined, configurable: true }); return; }
    const stats = { requests: 0, releases: 0, active: 0, resolve: null, drop: null }; window.__spvWake = stats;
    class Sentinel extends EventTarget {
      released = false;
      constructor() { super(); stats.active++; stats.drop = () => this.release(); }
      async release() { if (this.released) return; this.released = true; stats.releases++; stats.active--; this.dispatchEvent(new Event("release")); }
    }
    Object.defineProperty(navigator, "wakeLock", { configurable: true, value: { request: async () => {
      stats.requests++; if (mode === "denied") throw new DOMException("Fixture denied", "NotAllowedError");
      if (mode === "late") return new Promise(resolve => { stats.resolve = () => resolve(new Sentinel()); });
      return new Sentinel();
    } } });
  }, options.wakeMode);
  await page.setRequestInterception(true);
  page.on("request", async req => {
    try {
      const url = new URL(req.url());
      if (url.pathname.endsWith("/spv-report-upload.json")) { assets.push(url.pathname); if (options.failAnimation) return req.abort(); }
      if (!url.pathname.includes("/api/")) return ["localhost", "127.0.0.1"].includes(url.hostname) || ["blob:", "data:"].includes(url.protocol) ? req.continue() : req.abort();
      calls.push({ method: req.method(), path: url.pathname });
      let body, status = 200;
      if (url.pathname.endsWith("/auth/me")) body = { id: userId, name: "SPV Uji", username: "uji", role: "SUPERVISOR", jobTitle: "Supervisor", isActive: true };
      else if (url.pathname.endsWith("/auth/csrf")) body = { csrfToken: "fixture" };
      else if (req.method() === "DELETE") body = { cancelled: true, photosDeleted: 1, cleanupPending: false };
      else if (url.pathname.endsWith("/my-areas-status")) body = [task];
      else if (url.pathname.endsWith("/my-obligations")) return reply(req, { success: true, data: [], meta });
      else if (url.pathname.endsWith("/reports/upload-sessions")) body = { sessionId, expiresAt: new Date(Date.now() + 3600000).toISOString() };
      else if (url.pathname.endsWith("/reports/submit")) {
        const payload = JSON.parse(req.postData()); submissions.push(payload);
        if (saveMode === "hold") await new Promise(resolve => { releaseSave = resolve; });
        if (saveMode === "fail") { status = 503; body = null; }
        else body = report(payload);
      } else if (url.pathname.endsWith("/uploads/sessions")) body = { storedFileId: "55555555-5555-4555-8555-555555555555", uploadSessionId: "upload-fixture", chunkSizeBytes: 1048576, fileSizeBytes: JSON.parse(req.postData()).file.fileSizeBytes };
      else if (url.pathname.endsWith("/chunks")) { if (chunkMode === "hold") await new Promise(resolve => { releaseChunk = resolve; }); body = { nextOffsetBytes: Number(req.headers()["content-range"].split("/")[1]) }; }
      else if (url.pathname.endsWith("/complete")) body = { storedFileId: "55555555-5555-4555-8555-555555555555", uploadSessionId: "upload-fixture" };
      else if (url.pathname.endsWith("/expenses/context")) body = { active: { area, project, startsOn: "2026-01-01", endsOn: null }, history: [] };
      else if (url.pathname.endsWith("/expenses") && req.method() === "POST") { if (saveMode === "hold") await new Promise(resolve => { releaseSave = resolve; }); body = { ...JSON.parse(req.postData()), id: "expense", area, project, supervisor: { id: userId, name: "SPV Uji" }, createdAt: new Date().toISOString() }; }
      else if (url.pathname.endsWith("/weekly-summary")) body = { totalAmount: 0, total: 0, categories: [], byCategory: [], weekStart: "2026-12-14", weekEnd: "2026-12-20", projectId: project.id };
      else if (options.unknownRecovery && url.pathname.endsWith("/reports") && url.searchParams.has("reportDate")) {
        return reply(req, recovered ? { success: true, data: [report(submissions.at(-1))], meta: { ...meta, totalItems: 1 } }
          : { success: false, error: { code: "INTERNAL_SERVER_ERROR", message: "Fixture status unavailable" } }, recovered ? 200 : 503);
      }
      else if (url.pathname.endsWith("/reports") || url.pathname.endsWith("/expenses")) return reply(req, { success: true, data: [], meta });
      else if (url.pathname.endsWith("/home")) body = { assignmentSummary: { onTime: 0, late: 0, missing: 1 }, reportTasks: [], projects: [], areas: [] };
      else return reply(req, { success: false, error: { code: "RESOURCE_NOT_FOUND", message: "Fixture endpoint missing" } }, 404);
      await reply(req, status === 200 ? { success: true, data: body } : { success: false, error: { code: "INTERNAL_SERVER_ERROR", message: "Fixture unavailable" } }, status);
    } catch (error) { if (!page.isClosed() && !/already handled|Invalid InterceptionId|Target closed/.test(error.message)) errors.push(error.message); }
  });
  async function reply(req, body, status = 200) { if (!page.isClosed()) await req.respond({ status, headers: { "content-type": "application/json", "access-control-allow-origin": "http://localhost:3000", "access-control-allow-credentials": "true" }, body: JSON.stringify(body) }); }
  return { page, errors, calls, submissions, assets, recover: () => { recovered = true; }, releaseSave: (mode = "success") => { saveMode = mode; releaseSave?.(); },
    releaseChunk: () => { chunkMode = "success"; releaseChunk?.(); }, hasSave: () => Boolean(releaseSave), hasChunk: () => Boolean(releaseChunk) };
}
function report(payload) {
  return { ...payload, id: "66666666-6666-4666-8666-666666666666", reportNumber: "UJI-001", reportDate, reportType: payload.reportType,
    submittedAt: "2026-12-14T16:00:00Z", isLate: true, lateLabel: "Terlambat", status: "SUBMITTED", archivedAt: null, photos: [], photoCount: 1,
    area, project, supervisor: { id: userId, name: "SPV Uji", jobTitle: "Supervisor" }, signedByName: "SPV Uji", signedByTitle: "Supervisor" };
}
export async function button(page, label) {
  await page.waitForFunction(label => [...document.querySelectorAll("button")].some(e => e.textContent.trim() === label && !e.disabled && e.getClientRects().length && !e.closest("[data-closed]")), {}, label);
  await page.evaluate(label => [...document.querySelectorAll("button")].find(e => e.textContent.trim() === label && !e.disabled && e.getClientRects().length && !e.closest("[data-closed]")).click(), label);
}
export async function textWait(page, value) { await page.waitForFunction(value => document.body.innerText.includes(value), { timeout: 15000 }, value); }
export async function pause() { await new Promise(resolve => setTimeout(resolve, 350)); }
