"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { mondayOf, todayJakarta } from "../lib/expense.utils";

export function useExpenseNavigation() {
  const router = useRouter();
  const params = useSearchParams();
  const rawWeek = params.get("week") ?? "";
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(rawWeek) && !Number.isNaN(Date.parse(rawWeek));
  const weekStart = mondayOf(validDate ? rawWeek : todayJakarta());
  const page = Math.max(1, Number(params.get("page")) || 1);
  function update(values: Record<string, string>) {
    const next = new URLSearchParams(params);
    Object.entries(values).forEach(([key, value]) => next.set(key, value));
    router.replace(`/fields/supervisor/finance?${next}`, { scroll: false });
  }
  return { weekStart, page, areaId: params.get("area") ?? "",
    setWeek: (week: string) => update({ week, page: "1" }),
    setArea: (area: string) => update({ area, page: "1" }),
    setPage: (value: number) => update({ page: String(value) }) };
}
