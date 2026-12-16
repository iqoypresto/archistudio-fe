"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, CircleHelp, LogOut, UserRound, X } from "lucide-react";
import { useAuthStore } from "@/core/auth/auth.store";
import { useLogoutMutation } from "@/core/auth/auth.hooks";
import { Button } from "@/shared/components/ui/button";
import { Drawer, DrawerTrigger, DrawerContent, DrawerTitle, DrawerDescription, DrawerClose } from "@/shared/components/ui/drawer";
import { useSupervisorAccountBack } from "../hooks/use-supervisor-account-back";
import { SupervisorProfileAvatar } from "./SupervisorProfileAvatar";

const destinations = [
  { path: "account", title: "Profil Saya", description: "Data diri dan penugasan Supervisor", icon: UserRound },
  { path: "help", title: "Pusat Bantuan", description: "Panduan laporan harian dan pengeluaran", icon: CircleHelp },
] as const;

export function SupervisorMainMenu() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const user = useAuthStore(state => state.user);
  const logout = useLogoutMutation();
  const router = useRouter();
  const release = useSupervisorAccountBack(open, () => setOpen(false));
  const pending = busy || logout.isPending;
  async function leave(destination?: "account" | "help") {
    if (pending) return;
    setBusy(true);
    await release(); setOpen(false);
    if (destination) { router.push(`/fields/supervisor/${destination}`); setBusy(false); }
    else { try { await logout.mutateAsync(); } finally { router.replace("/login"); setBusy(false); } }
  }
  return <Drawer open={open} onOpenChange={value => { if (!pending) setOpen(value); }} showSwipeHandle swipeDirection="down">
    <DrawerTrigger render={<Button type="button" variant="ghost" size="icon" className="spv-account-trigger" />}
      aria-label="Buka akun Supervisor" title="Akun Supervisor"><SupervisorProfileAvatar /></DrawerTrigger>
    <DrawerContent className="supervisor-ui spv-account-drawer" overlayClassName="spv-account-overlay">
      <div className="spv-account-heading">
        <DrawerTitle>Akun & Pengaturan</DrawerTitle>
        <DrawerClose render={<Button variant="ghost" size="icon" disabled={pending} />} aria-label="Tutup akun Supervisor"><X aria-hidden="true" /></DrawerClose>
      </div>
      <DrawerDescription className="sr-only">Profil, bantuan dan keluar dari akun Supervisor.</DrawerDescription>
      <div className="spv-account-identity"><span className="spv-account-avatar" aria-hidden="true"><UserRound /></span>
        <div><strong>{user?.name ?? "Supervisor"}</strong><p>{user?.jobTitle?.trim() || "Supervisor"}</p></div>
      </div>
      <nav aria-label="Menu akun Supervisor" className="spv-account-destinations">
        {destinations.map(({ path, title, description, icon: Icon }) => <Button key={path} type="button" variant="ghost" disabled={pending}
          onClick={() => void leave(path)} className="spv-account-destination"><Icon aria-hidden="true" /><span><strong>{title}</strong><span>{description}</span></span><ChevronRight aria-hidden="true" /></Button>)}
      </nav>
      <Button type="button" variant="outline" disabled={pending} onClick={() => void leave().catch(() => {})} className="spv-account-logout">
        <LogOut aria-hidden="true" />{pending ? "Memproses…" : "Keluar dari Akun (Logout)"}
      </Button>
    </DrawerContent>
  </Drawer>;
}
