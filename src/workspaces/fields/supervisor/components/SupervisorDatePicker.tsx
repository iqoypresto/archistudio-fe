"use client";

import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/components/ui/dialog";
import { SupervisorDialogContent } from "./SupervisorDialog";
import { calendarDays, shiftCalendarMonth, supervisorDateLabel } from "../lib/supervisor-date";

export function SupervisorDatePicker({ id, value, onChange, min, max, label, invalid, disabled, clearable = false }: {
  id?: string; value: string; onChange: (value: string) => void; min?: string; max?: string;
  label: string; invalid?: boolean; disabled?: boolean; clearable?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState("");
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
  const shown = month || (value || today).slice(0, 7);
  function select(date: string) { onChange(date); setOpen(false); }
  return <Dialog open={open} onOpenChange={next => { if (next) setMonth((value || today).slice(0, 7)); setOpen(next); }}>
    <DialogTrigger render={<Button id={id} type="button" variant="outline" disabled={disabled} aria-invalid={invalid}
      aria-label={`${label}: ${supervisorDateLabel(value)}`} className="min-h-12 w-full min-w-0 justify-between text-base" />}>
      <span className="truncate">{supervisorDateLabel(value)}</span><CalendarDays className="size-4 shrink-0" />
    </DialogTrigger>
    <SupervisorDialogContent className="max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] min-w-0 max-w-sm overflow-y-auto">
      <DialogHeader><DialogTitle>{label}</DialogTitle><DialogDescription>Pilih tanggal (DD/MM/YYYY).</DialogDescription></DialogHeader>
      <div className="flex min-w-0 items-center justify-between gap-2">
        <Button type="button" variant="ghost" size="icon" aria-label="Bulan sebelumnya" onClick={() => setMonth(shiftCalendarMonth(shown, -1))}><ChevronLeft /></Button>
        <p aria-live="polite" className="text-center font-semibold">{new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${shown}-01`))}</p>
        <Button type="button" variant="ghost" size="icon" aria-label="Bulan berikutnya" onClick={() => setMonth(shiftCalendarMonth(shown, 1))}><ChevronRight /></Button>
      </div>
      <div className="grid grid-cols-[repeat(7,minmax(0,1fr))] gap-1 text-center">
        {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map(day => <span key={day} className="py-2 text-xs text-text-secondary">{day}</span>)}
        {calendarDays(shown).map(day => <Button key={day} type="button" variant={day === value ? "default" : "ghost"}
          className={`min-h-11 min-w-0 px-0 text-sm ${day.slice(0, 7) !== shown ? "text-text-muted" : ""}`}
          disabled={Boolean((min && day < min) || (max && day > max))} aria-label={supervisorDateLabel(day)} aria-pressed={day === value}
          aria-current={day === today ? "date" : undefined} onClick={() => select(day)}>{Number(day.slice(8))}</Button>)}
      </div>
      {clearable && <Button type="button" variant="outline" onClick={() => select("")}>Hapus tanggal</Button>}
    </SupervisorDialogContent>
  </Dialog>;
}
