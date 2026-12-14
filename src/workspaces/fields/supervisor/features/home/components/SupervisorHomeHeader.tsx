"use client";
import { Badge } from "@/shared/components/ui/badge";
import { getRoleLabel } from "@/core/auth/role";
import { useAuthStore } from "@/core/auth/auth.store";
function getGreeting(date: Date): string {
  const hour = Number(new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Jakarta",
  }).format(date));
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 19) return "Selamat sore";
  return "Selamat malam";
}

function formatIndonesianDate(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function SupervisorHomeHeader({ loading = false }: { loading?: boolean }) {
  const user = useAuthStore((state) => state.user);
  const name = user?.name?.trim() || getRoleLabel(user?.role);
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase("id-ID") ?? "")
    .join("");
  const today = new Date();

  return (
    <div className="space-y-1.5 pr-14">
      <div className="flex min-h-12 items-center gap-3">
        <Badge aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full border border-white/25 bg-white/15 p-0 text-sm font-bold text-white">
          {loading ? "" : initials}
        </Badge>
        <div className="min-w-0">
          <p className="text-sm leading-5 text-white/90">{loading ? " " : `${getGreeting(today)},`}</p>
          <h1 className="truncate text-base font-bold leading-6 tracking-tight">{loading ? " " : name}</h1>
        </div>
      </div>
      <p className="text-sm leading-5 text-white/85">{loading ? " " : formatIndonesianDate(today)}</p>
    </div>
  );
}
