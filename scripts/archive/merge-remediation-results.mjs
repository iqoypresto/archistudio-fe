// Historical audit merger. Run from fe only against the documented 2026-11-30 reports.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const root = path.resolve("..");
const raw = path.join(root, "docs", "audit", "raw");
const mainDir = path.join(raw, "remediation-2026-11-30");
const cleanDir = path.join(raw, "remediation-2026-11-30-first16");
const managerDir = path.join(raw, "remediation-2026-11-30-site_manager");
const retryDir = path.join(raw, "remediation-2026-11-30-route24");
const outDir = path.join(raw, "remediation-2026-11-30-merged");
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const routeSource = (index) => index <= 16 ? cleanDir : index === 24 ? retryDir : index >= 49 ? managerDir : mainDir;
const base = readJson(path.join(mainDir, "summary.json"));
const clean = readJson(path.join(cleanDir, "summary.json"));
const manager = readJson(path.join(managerDir, "summary.json"));
const retry = readJson(path.join(retryDir, "summary.json"));
const byIndex = new Map([...base, ...clean, ...manager, ...retry].map((row) => [row.index, row]));
const routes = [...byIndex.values()].sort((a, b) => a.index - b.index);
const deltas = [
  ...readJson(path.join(cleanDir, "pg-statements-per-query.json")),
  ...readJson(path.join(mainDir, "pg-statements-per-query.json")).filter((row) => row.routeIndex > 16 && row.routeIndex < 49 && row.routeIndex !== 24),
  ...readJson(path.join(managerDir, "pg-statements-per-query.json")),
  ...readJson(path.join(retryDir, "pg-statements-per-query.json")),
];
const byQuery = new Map();
for (const row of deltas) {
  const prior = byQuery.get(row.queryId) ?? { queryId: row.queryId, query: row.query, calls: 0, execMs: 0, rows: 0, routes: 0 };
  prior.calls += row.calls;
  prior.execMs += row.execMs;
  prior.rows += row.rows;
  prior.routes++;
  byQuery.set(row.queryId, prior);
}
const aggregates = [...byQuery.values()].sort((a, b) => b.execMs - a.execMs);
const csv = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
function writeCsv(file, headers, rows) {
  writeFileSync(file, [headers.map(csv).join(","), ...rows.map((row) => headers.map((key) => csv(row[key])).join(","))].join("\n") + "\n");
}
let httpErrors = 0;
let consoleErrors = 0;
let runtimeErrors = 0;
for (const route of routes) {
  const lhr = readJson(path.join(routeSource(route.index), `${String(route.index).padStart(2, "0")}-${route.key}.json`));
  route.httpErrors = (lhr.audits["network-requests"]?.details?.items ?? []).filter((item) => item.statusCode >= 400).length;
  route.consoleErrors = (lhr.audits["errors-in-console"]?.details?.items ?? []).length;
  route.runtimeError = lhr.runtimeError?.code ?? null;
  httpErrors += route.httpErrors;
  consoleErrors += route.consoleErrors;
  runtimeErrors += Number(Boolean(route.runtimeError));
}
const score = routes.map((route) => route.performance).sort((a, b) => a - b);
const summary = {
  pages: routes.length,
  failures: routes.filter((route) => route.failure).length,
  performance: { min: score[0], median: score[Math.floor(score.length / 2)], max: score.at(-1),
    mean: score.reduce((sum, value) => sum + value, 0) / score.length },
  accessibility: { min: Math.min(...routes.map((route) => route.accessibility)), max: Math.max(...routes.map((route) => route.accessibility)) },
  bestPractices: { min: Math.min(...routes.map((route) => route.bestPractices)) },
  seo: { min: Math.min(...routes.map((route) => route.seo)) },
  httpErrors, consoleErrors, runtimeErrors,
  authenticatedRedirectsToLogin: routes.filter((route) => route.role !== "GUEST" && route.finalUrl?.endsWith("/login")).length,
  queryRouteEntries: deltas.length,
  queryFingerprints: aggregates.length,
  queryCalls: deltas.reduce((sum, row) => sum + row.calls, 0),
  queryExecMs: deltas.reduce((sum, row) => sum + row.execMs, 0),
};
mkdirSync(outDir, { recursive: true });
writeFileSync(path.join(outDir, "summary.json"), JSON.stringify(summary, null, 2));
writeCsv(path.join(outDir, "lighthouse-pages.csv"),
  ["index", "key", "path", "role", "finalUrl", "performance", "accessibility", "bestPractices", "seo", "httpErrors", "consoleErrors", "runtimeError"], routes);
writeCsv(path.join(outDir, "pg-statements-per-query.csv"),
  ["routeIndex", "role", "queryId", "calls", "execMs", "rows", "query"], deltas);
writeCsv(path.join(outDir, "pg-statements-query-aggregate.csv"),
  ["queryId", "calls", "execMs", "rows", "routes", "query"], aggregates);
writeFileSync(path.join(outDir, "sources.json"), JSON.stringify({
  first16: path.basename(cleanDir), middle: path.basename(mainDir),
  siteManager: path.basename(managerDir), officeRootRetry: path.basename(retryDir),
}, null, 2));
process.stdout.write(JSON.stringify({ summary, topQueries: aggregates.slice(0, 5).map(({ queryId, calls, execMs, routes }) => ({ queryId, calls, execMs, routes })) }) + "\n");
