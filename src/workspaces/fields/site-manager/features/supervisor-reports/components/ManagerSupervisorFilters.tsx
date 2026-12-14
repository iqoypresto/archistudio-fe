"use client";
import { useRef, useState } from "react";
import { CalendarDays, Check, ChevronDown, ListFilter, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "@/shared/components/ui/drawer";
import { closeManagerOverlayBeforeNavigation, useManagerOverlayBack } from "../../../shell/use-manager-overlay-back";
import { formatIdDate } from "@/shared/lib/formatters";
import { ManagerFilterReset } from "../../../shell/ManagerFilterReset";
interface Area { id: string; name: string; project: { code: string } }
export function ManagerSupervisorFilters({ areas, areaId, reportDate, onChange, loading = false }: { areas: Area[]; areaId?: string; reportDate?: string; onChange: (values: Record<string, string | undefined>) => void; loading?: boolean }) {
  const [mode, setMode] = useState<"area" | "date">("area");
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const acting = useRef(false);
  useManagerOverlayBack(open, () => setOpen(false));
  async function apply(values: Record<string, string | undefined>) {
    if (acting.current) return;
    acting.current = true; setPending(true);
    try {
      await closeManagerOverlayBeforeNavigation();
      setOpen(false); onChange(values);
    } finally { acting.current = false; setPending(false); }
  }
  return <Drawer open={open} onOpenChange={setOpen} showSwipeHandle swipeDirection="down">
    <div className="manager-spv-filters">
      <DrawerTrigger render={<Button type="button" variant="outline" />} data-filter-active={Boolean(areaId)} aria-label="Filter area laporan Supervisor" onClick={() => { setMode("area"); setOpen(true); }}>
        <ListFilter aria-hidden /><span>{areaId ? areas.find(area => area.id === areaId)?.name ?? "Area tidak tersedia" : "Semua Area"}</span><ChevronDown aria-hidden />
      </DrawerTrigger>
      <DrawerTrigger render={<Button type="button" variant="outline" />} data-filter-active={Boolean(reportDate)} onClick={() => { setDraft(reportDate ?? ""); setMode("date"); setOpen(true); }}>
        <CalendarDays aria-hidden /><span>{reportDate ? formatIdDate(reportDate) : "Filter Tanggal"}</span><ChevronDown aria-hidden />
      </DrawerTrigger>
    </div>
    <DrawerContent className="site-manager-portal manager-filter-sheet manager-spv-filter-sheet" overlayClassName="manager-filter-overlay">
      <div className="manager-filter-heading"><DrawerTitle>{mode === "area" ? "Filter Area" : "Filter Tanggal Laporan"}</DrawerTitle>
        <DrawerClose render={<Button type="button" variant="ghost" size="icon" />} aria-label="Tutup filter laporan Supervisor"><X aria-hidden /></DrawerClose>
      </div>
      <DrawerDescription>{mode === "area" ? "Pilih area untuk melihat laporan Supervisor. Kode project ditampilkan pada setiap area." : "Pilih tanggal laporan Supervisor yang ingin ditampilkan."}</DrawerDescription>
      {mode === "area" ? <div className="manager-filter-options" aria-label="Pilihan area">
        <Button type="button" variant="outline" aria-pressed={!areaId} disabled={pending} onClick={() => void apply({ areaId: undefined })}><span>Semua Area</span>{!areaId && <Check aria-hidden />}</Button>
        {areas.map(area => <Button key={area.id} type="button" variant="outline" aria-pressed={area.id === areaId} disabled={pending} onClick={() => void apply({ areaId: area.id })}>
          <span className="manager-spv-filter-area-copy"><span>{area.project.code}</span><strong>{area.name}</strong></span>{area.id === areaId && <Check aria-hidden />}
        </Button>)}
        {loading && <p role="status">Memuat daftar area…</p>}
        {!loading && !areas.length && <p>Belum ada area kelolaan yang tersedia.</p>}
      </div> : <form className="manager-spv-date-filter-form" onSubmit={event => { event.preventDefault(); void apply({ reportDate: draft || undefined }); }}>
        <label htmlFor="manager-spv-date">Tanggal laporan<Input id="manager-spv-date" type="date" min="1900-01-01" max="9999-12-31" value={draft} disabled={pending} onChange={event => setDraft(event.target.value)} /></label>
        <div><ManagerFilterReset label="Reset Tanggal" disabled={pending || (!reportDate && !draft)} onClick={() => { setDraft(""); void apply({ reportDate: undefined }); }} /><Button type="submit" disabled={pending}>Terapkan</Button></div>
      </form>}
      {mode === "area" && <div className="manager-filter-footer"><ManagerFilterReset label="Reset Area" disabled={pending || !areaId} onClick={() => void apply({ areaId: undefined })} /></div>}
    </DrawerContent>
  </Drawer>;
}
