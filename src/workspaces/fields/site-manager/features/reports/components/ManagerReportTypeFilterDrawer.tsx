"use client";
import { useRef, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "@/shared/components/ui/drawer";
import { closeManagerOverlayBeforeNavigation, useManagerOverlayBack } from "../../../shell/use-manager-overlay-back";
import { ManagerFilterReset } from "../../../shell/ManagerFilterReset";

const options = [
  { value: undefined, label: "Semua Jenis" },
  { value: "WEEKLY", label: "Rutin" },
  { value: "URGENT", label: "Mendesak" },
];
export function ManagerReportTypeFilterDrawer({ type, onChange }: { type?: string; onChange: (value: string | undefined) => void }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const acting = useRef(false);
  useManagerOverlayBack(open, () => setOpen(false));
  async function choose(value?: string) {
    if (acting.current) return;
    acting.current = true; setPending(true);
    try {
      await closeManagerOverlayBeforeNavigation();
      setOpen(false);
      if (value !== type) onChange(value);
    } finally { acting.current = false; setPending(false); }
  }
  const label = options.find(option => option.value === type)?.label ?? "Semua Jenis";
  return <Drawer open={open} onOpenChange={setOpen} showSwipeHandle swipeDirection="down">
    <DrawerTrigger render={<Button type="button" variant="outline" className="manager-history-type-filter" />}
      aria-label={`Filter jenis laporan: ${label}`} data-filter-active={Boolean(type)}><span>{label}</span><ChevronDown aria-hidden /></DrawerTrigger>
    <DrawerContent className="site-manager-portal manager-filter-sheet" overlayClassName="manager-filter-overlay">
      <div className="manager-filter-heading"><DrawerTitle>Filter Jenis Laporan</DrawerTitle>
        <DrawerClose render={<Button type="button" variant="ghost" size="icon" />} aria-label="Tutup filter jenis laporan"><X aria-hidden /></DrawerClose>
      </div>
      <DrawerDescription>Pilih jenis laporan yang ingin ditampilkan pada riwayat.</DrawerDescription>
      <div className="manager-filter-options" aria-label="Pilihan jenis laporan">{options.map(option =>
        <Button key={option.value ?? "ALL"} type="button" variant="outline" aria-pressed={option.value === type} disabled={pending} onClick={() => void choose(option.value)}>
          <span>{option.label}</span>{option.value === type && <Check aria-hidden />}
        </Button>)}
      </div>
      <div className="manager-filter-footer"><ManagerFilterReset label="Reset Jenis Laporan" disabled={pending || !type} onClick={() => void choose(undefined)} /></div>
    </DrawerContent>
  </Drawer>;
}
