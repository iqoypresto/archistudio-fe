"use client";

import { useEffect, useState } from "react";
import { getTodayInJakarta } from "@/shared/lib/formatters";

const formatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta", weekday: "long", day: "numeric", month: "long", year: "numeric",
});

export function ManagerHomeDate() {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    const update = () => setToday(getTodayInJakarta());
    update();
    const timer = window.setInterval(update, 60_000);
    window.addEventListener("focus", update);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", update); };
  }, []);
  const parts = today ? formatter.formatToParts(new Date(`${today}T00:00:00+07:00`)) : [];
  const part = (type: string) => parts.find(value => value.type === type)?.value ?? "";
  return <time className="manager-home-date" dateTime={today ?? undefined}>
    {today ? `${part("weekday")}, ${part("day")} ${part("month")} ${part("year")}` : "\u00a0"}
  </time>;
}
