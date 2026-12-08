import { createRequire } from "node:module";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
// Use the browser driver supplied by the declared Lighthouse tooling.
const puppeteer = createRequire(import.meta.resolve("lighthouse"))("puppeteer-core");
import lighthouse from "lighthouse";

const root = path.resolve("..");
const outputDir = path.join(root, "docs", "audit", "raw",
  `remediation-2026-11-30${process.env.RETEST_ROLE_FILTER ? `-${process.env.RETEST_ROLE_FILTER.toLowerCase()}` : ""}${process.env.RETEST_INDEX_MAX ? `-first${process.env.RETEST_INDEX_MAX}` : ""}${process.env.RETEST_ROUTE_INDEX ? `-route${process.env.RETEST_ROUTE_INDEX}` : ""}`);
const beRequire = createRequire(path.join(root, "be", "package.json"));
const dotenv = beRequire("dotenv");
const env = dotenv.parse(readFileSync(path.join(root, "be", ".env")));
for (const key of ["DATABASE_URL", "DIRECT_URL"]) process.env[key] = env[key];
const { PrismaClient } = beRequire("@prisma/client");
const prisma = new PrismaClient();
const baseUrl = "http://localhost:3000";
const source = readFileSync(path.join(root, "docs", "audit", "raw", "lighthouse-pages", "lighthouse-page-summary.csv"), "utf8");
const allRoutes = source.trim().split(/\r?\n/).slice(1).map((line) => {
  const fields = [...line.matchAll(/"([^"]*)"/g)].map((match) => match[1]);
  return { index: Number(fields[0]), key: fields[1], path: fields[2], role: fields[4] };
});
const routes = allRoutes.filter((route) =>
  (!process.env.RETEST_ROLE_FILTER || route.role === process.env.RETEST_ROLE_FILTER) &&
  (!process.env.RETEST_INDEX_MAX || route.index <= Number(process.env.RETEST_INDEX_MAX)) &&
  (!process.env.RETEST_ROUTE_INDEX || route.index === Number(process.env.RETEST_ROUTE_INDEX)));

async function snapshot() {
  const rows = await prisma.$queryRawUnsafe(`
    SELECT queryid::text AS id, query, calls::float8 AS calls,
           total_exec_time::float8 AS ms, rows::float8 AS rows
    FROM pg_stat_statements
    WHERE dbid = (SELECT oid FROM pg_database WHERE datname = current_database())
      AND query NOT ILIKE '%pg_stat_statements%'
  `);
  return new Map(rows.map((row) => [row.id, row]));
}

function mergeCookies(cookies, response) {
  const jar = new Map(cookies.map(c => [c.name, c]));
  for (const raw of response.headers.getSetCookie()) {
    const pair = raw.split(";")[0], pos = pair.indexOf("=");
    jar.set(pair.slice(0, pos), { name: pair.slice(0, pos), value: pair.slice(pos + 1),
      url: baseUrl, httpOnly: /HttpOnly/i.test(raw), secure: /; Secure/i.test(raw), sameSite: "Lax" });
  }
  return [...jar.values()];
}
const cookieHeader = cookies => cookies.map(c => `${c.name}=${c.value}`).join("; ");
async function login(username, password) {
  const csrf = await fetch(`${baseUrl}/api/v1/auth/csrf`);
  const csrfBody = await csrf.json();
  let cookies = mergeCookies([], csrf);
  const response = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json", Origin: baseUrl,
      Cookie: cookieHeader(cookies), "X-CSRF-Token": csrfBody.data.csrfToken },
    body: JSON.stringify({ identifier: username, password }),
  });
  if (!response.ok) throw new Error(`Login ${username}: HTTP ${response.status}`);
  cookies = mergeCookies(cookies, response);
  return { cookies };
}
async function logout(session) {
  const csrf = await fetch(`${baseUrl}/api/v1/auth/csrf`, { headers: { Cookie: cookieHeader(session.cookies) } });
  const body = await csrf.json();
  session.cookies = mergeCookies(session.cookies, csrf);
  await fetch(`${baseUrl}/api/v1/auth/logout`, { method: "POST", headers: { Origin: baseUrl,
    Cookie: cookieHeader(session.cookies), "X-CSRF-Token": body.data.csrfToken } });
}

async function main() {
  mkdirSync(outputDir, { recursive: true });
  const defaultPassword = env.SEED_DEFAULT_PASSWORD || "ArchiStudio2026!";
  const sessions = {};
  for (const [role, usernameKey, passwordKey, fallback] of [
    ["OWNER", "SEED_OWNER_USERNAME", "SEED_OWNER_PASSWORD", "owner"],
    ["SUPERVISOR", "SEED_SUPERVISOR1_USERNAME", "SEED_SUPERVISOR1_PASSWORD", "supervisor1"],
  ]) sessions[role] = await login(env[usernameKey] || fallback, env[passwordKey] || defaultPassword);
  const manager = await prisma.user.findFirst({ where: { role: "SITE_MANAGER", isActive: true }, select: { username: true } });
  if (manager) {
    const candidates = new Set([defaultPassword, env.SEED_OWNER_PASSWORD, env.SEED_ADMIN_PASSWORD,
      env.SEED_SUPERVISOR1_PASSWORD, env.SEED_SUPERVISOR2_PASSWORD].filter(Boolean));
    for (const candidate of candidates) {
      try { sessions.SITE_MANAGER = await login(manager.username, candidate); break; }
      catch { /* Try the next configured test password. */ }
    }
    if (!sessions.SITE_MANAGER) process.stdout.write("SITE_MANAGER login unavailable; role pages will be skipped.\n");
  }
  const browser = await puppeteer.launch({
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });
  const port = Number(new URL(browser.wsEndpoint()).port);
  const page = await browser.newPage();
  const summary = [];
  const queryDeltas = [];
  try {
    await page.goto(`${baseUrl}/login`);
    for (const route of routes) {
      const session = sessions[route.role];
      if (route.role !== "GUEST" && !session) {
        summary.push({ ...route, failure: "NO_ROLE_SESSION" });
        continue;
      }
      const currentCookies = await browser.cookies();
      if (currentCookies.length) await browser.deleteCookie(...currentCookies);
      if (session) await browser.setCookie(...session.cookies);
      const before = await snapshot();
      try {
        const result = await lighthouse(`${baseUrl}${route.path}`, {
          port, output: "json", logLevel: "error", disableStorageReset: true,
          onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
        });
        const lhr = result.lhr;
        writeFileSync(path.join(outputDir, `${String(route.index).padStart(2, "0")}-${route.key}.json`), result.report);
        summary.push({
          ...route, finalUrl: lhr.finalDisplayedUrl,
          performance: Math.round((lhr.categories.performance?.score ?? 0) * 100),
          accessibility: Math.round((lhr.categories.accessibility?.score ?? 0) * 100),
          bestPractices: Math.round((lhr.categories["best-practices"]?.score ?? 0) * 100),
          seo: Math.round((lhr.categories.seo?.score ?? 0) * 100),
        });
      } catch (error) {
        summary.push({ ...route, failure: String(error) });
      }
      if (session) session.cookies = await browser.cookies();
      const after = await snapshot();
      for (const [id, row] of after) {
        const prior = before.get(id);
        const calls = row.calls - (prior?.calls ?? 0);
        if (calls > 0) queryDeltas.push({ routeIndex: route.index, role: route.role,
          queryId: id, calls, execMs: row.ms - (prior?.ms ?? 0), rows: row.rows - (prior?.rows ?? 0), query: row.query });
      }
      process.stdout.write(`${route.index}/${routes.length} ${route.key} ${summary.at(-1).failure ? "FAIL" : "OK"}\n`);
    }
  } finally {
    writeFileSync(path.join(outputDir, "summary.json"), JSON.stringify(summary, null, 2));
    writeFileSync(path.join(outputDir, "pg-statements-per-query.json"), JSON.stringify(queryDeltas, null, 2));
    await browser.close();
    for (const session of Object.values(sessions)) await logout(session).catch(() => undefined);
  }
}

main().catch((error) => { process.stderr.write(String(error) + "\n"); process.exitCode = 1; })
  .finally(async () => { await prisma.$disconnect(); });
