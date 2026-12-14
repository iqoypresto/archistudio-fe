"use client";
import { useRef, useState } from "react";
import { Check, ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "@/shared/components/ui/drawer";
import { closeManagerOverlayBeforeNavigation, useManagerOverlayBack } from "../../../shell/use-manager-overlay-back";
import { ManagerFilterReset } from "../../../shell/ManagerFilterReset";

export function ManagerProjectFilterDrawer({ projects, projectId, onChange, loading, failed, onRetry, context = "obligations" }: {
  projects: Array<{ id: string; name: string }>;
  projectId?: string;
  onChange: (id: string | undefined) => void;
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  context?: "obligations" | "history";
}) {
  const [open, setOpen] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const acting = useRef(false);
  useManagerOverlayBack(open, () => setOpen(false));
  const label = projectId ? projects.find(project => project.id === projectId)?.name ?? "Project tidak tersedia" : "Semua Project";
  async function choose(id?: string) {
    if (acting.current) return;
    acting.current = true; setChoosing(true);
    try {
      await closeManagerOverlayBeforeNavigation();
      setOpen(false);
      if (id !== projectId) onChange(id);
    } finally { acting.current = false; setChoosing(false); }
  }
  const options = [{ id: undefined, name: "Semua Project" }, ...projects];
  return <Drawer open={open} onOpenChange={setOpen} showSwipeHandle swipeDirection="down">
    <DrawerTrigger render={<Button type="button" variant="outline" className="manager-report-project-filter manager-project-drawer-trigger" />}
      aria-label={`Filter project: ${label}`} data-filter-active={Boolean(projectId)}>
      <SlidersHorizontal aria-hidden /><span>{label}</span><ChevronDown aria-hidden />
    </DrawerTrigger>
    <DrawerContent className="site-manager-portal manager-filter-sheet" overlayClassName="manager-filter-overlay">
      <div className="manager-filter-heading"><DrawerTitle>Filter Project</DrawerTitle>
        <DrawerClose render={<Button type="button" variant="ghost" size="icon" />} aria-label="Tutup filter project"><X aria-hidden /></DrawerClose>
      </div>
      <DrawerDescription>{context === "history" ? "Pilih project untuk melihat riwayat laporan rutin dan mendesak." : "Pilih project untuk melihat kewajiban laporannya."}</DrawerDescription>
      <div className="manager-filter-options" aria-label="Pilihan project">
        {options.map(project => <Button key={project.id ?? "ALL"} type="button" variant="outline" disabled={choosing}
          aria-pressed={project.id === projectId} onClick={() => void choose(project.id)}>
          <span>{project.name}</span>{project.id === projectId && <Check aria-hidden />}
        </Button>)}
        {loading && <p role="status">Memuat daftar project…</p>}
        {failed && <div role="alert"><p>Daftar project gagal dimuat.</p><Button type="button" variant="outline" onClick={onRetry}>Coba lagi</Button></div>}
      </div>
      <div className="manager-filter-footer"><ManagerFilterReset label="Reset Project" disabled={choosing || !projectId} onClick={() => void choose(undefined)} /></div>
    </DrawerContent>
  </Drawer>;
}
