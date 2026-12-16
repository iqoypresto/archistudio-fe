import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import type { AxiosAdapter, InternalAxiosRequestConfig } from "axios";
import { api } from "@/core/api/http-client";
import { officeSiteManagerReportApi } from "../api/site-manager-report.api";

const originalAdapter = api.defaults.adapter;

afterEach(() => {
  api.defaults.adapter = originalAdapter;
});

function captureAdapter(payload: unknown): {
  calls: InternalAxiosRequestConfig[];
  adapter: AxiosAdapter;
} {
  const calls: InternalAxiosRequestConfig[] = [];
  const adapter: AxiosAdapter = async (config) => {
    calls.push(config);
    return {
      data: payload,
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    };
  };
  return { calls, adapter };
}

describe("officeSiteManagerReportApi", () => {
  it("forwards projectId, type, page, and pageSize to /api/v1/office/site-manager/reports", async () => {
    const emptyPage = {
      success: true,
      message: "OK",
      data: [],
      meta: {
        page: 2,
        pageSize: 10,
        totalItems: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: true,
      },
    };
    const { calls, adapter } = captureAdapter(emptyPage);
    api.defaults.adapter = adapter;

    const projectId = "11111111-1111-4111-8111-111111111111";
    const result = await officeSiteManagerReportApi.list({
      projectId,
      type: "URGENT",
      page: 2,
      pageSize: 10,
    });

    assert.equal(calls.length, 1);
    const request = calls[0]!;
    const fullPath = `${request.baseURL ?? ""}${request.url ?? ""}`;
    assert.equal(request.url, "/office/site-manager/reports");
    assert.ok(
      fullPath.endsWith("/api/v1/office/site-manager/reports"),
      `Expected path ending with /api/v1/office/site-manager/reports, got ${fullPath}`,
    );
    assert.deepEqual(request.params, {
      projectId,
      type: "URGENT",
      page: 2,
      pageSize: 10,
    });
    assert.equal(result.meta.page, 2);
    assert.equal(result.meta.pageSize, 10);
  });

  it("omits empty optional filters and applies default pagination", async () => {
    const emptyPage = {
      success: true,
      message: "OK",
      data: [],
      meta: {
        page: 1,
        pageSize: 20,
        totalItems: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    };
    const { calls, adapter } = captureAdapter(emptyPage);
    api.defaults.adapter = adapter;

    await officeSiteManagerReportApi.list({});

    assert.equal(calls.length, 1);
    const request = calls[0]!;
    const fullPath = `${request.baseURL ?? ""}${request.url ?? ""}`;
    assert.equal(request.url, "/office/site-manager/reports");
    assert.ok(
      fullPath.endsWith("/api/v1/office/site-manager/reports"),
      `Expected path ending with /api/v1/office/site-manager/reports, got ${fullPath}`,
    );
    assert.deepEqual(request.params, { page: 1, pageSize: 20 });
  });
});
