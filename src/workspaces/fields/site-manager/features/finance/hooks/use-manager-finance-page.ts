"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { closeManagerOverlayBeforeNavigation } from "../../../shell/use-manager-overlay-back";
import { managerAsyncState } from "../../../shell/manager-async-state";
import { financeWeek } from "../manager-finance-display";
import { financeParams, financeSelection } from "../lib/manager-finance-state";
import { useManagerFinance, useManagerFinanceContext, useManagerFinanceSummary } from "./manager-finance.hooks";
export function useManagerFinancePage() {
  const params = useSearchParams(); const path = usePathname(); const router = useRouter();
  const { weekStart, validWeek } = financeWeek(params.get("weekStart"));
  const context = useManagerFinanceContext(weekStart);
  const state = financeSelection(new URLSearchParams(params));
  const projectId = params.get("projectId") ?? context.data?.projects[0]?.id ?? "";
  const areaId = state.detailAreaId ?? (state.tab === "transactions" ? state.areaId : undefined);
  const category = !state.detailAreaId && state.tab === "transactions" ? state.category : undefined;
  const scope = { projectId, weekStart, areaId, category, page: state.page, sortBy: state.sortBy };
  const contextFailed = managerAsyncState({ ...context, data: context.data }).error;
  const valid = validWeek && !contextFailed && Boolean(context.data?.projects.some(p => p.id === projectId)
    && (!areaId || context.data?.areas.some(a => a.id === areaId && a.projectId === projectId)));
  const result = useManagerFinance(scope, valid, Boolean(state.detailAreaId || state.tab === "transactions"));
  const projectSummary = useManagerFinanceSummary({ projectId, weekStart, page: 1 }, valid);
  const scroll = useRef(0); const previousDetail = useRef(state.detailAreaId);
  useEffect(() => {
    if (previousDetail.current && !state.detailAreaId) requestAnimationFrame(() => window.scrollTo(0, scroll.current));
    previousDetail.current = state.detailAreaId;
  }, [state.detailAreaId]);
  function change(values: Record<string, string | undefined>, top = false) {
    const href = `${path}?${financeParams(new URLSearchParams(params), values)}`;
    void closeManagerOverlayBeforeNavigation().then(() => router.push(href, { scroll: top }));
  }
  function openArea(id: string) { scroll.current = window.scrollY; change({ projectId, detailAreaId: id }, true); }
  function pageHref(page: number) { const next = new URLSearchParams(params); next.set("page", String(page)); return `${path}?${next}`; }
  function shift(days: number) { change({ weekStart: new Date(Date.parse(`${weekStart}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10) }); }
  return { ...state, scope, valid, validWeek, context, ...result, projectSummary, change, openArea, pageHref, shift,
    onPage: (page: number) => router.push(pageHref(page), { scroll: true }),
    reset: () => change({ projectId: context.data?.projects[0]?.id, weekStart }) };
}
