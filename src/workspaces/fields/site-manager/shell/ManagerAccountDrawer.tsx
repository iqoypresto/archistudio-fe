"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, CircleHelp, LogOut, Settings, UserRound, X } from "lucide-react";
import { useAuthStore } from "@/core/auth/auth.store";
import { useLogoutMutation, useMeQuery } from "@/core/auth/auth.hooks";
import { Button } from "@/shared/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "@/shared/components/ui/drawer";
import { managerIdentity } from "../features/home/lib/manager-home-display";
import { closeManagerOverlayBeforeNavigation, useManagerOverlayBack } from "./use-manager-overlay-back";

const destinations = [
  { path: "account", title: "Profil Saya", description: "Data diri & ringkasan penugasan", icon: UserRound, tone: "profile" },
  { path: "help", title: "Pusat Bantuan", description: "Panduan & bantuan Admin Office", icon: CircleHelp, tone: "help" },
] as const;

export function ManagerAccountDrawer() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const user = useAuthStore(state => state.user);
  const me = useMeQuery(open);
  const logout = useLogoutMutation();
  const router = useRouter();
  useManagerOverlayBack(open, () => setOpen(false));
  const pending = busy || logout.isPending;
  async function leave(destination?: "account" | "help") {
    if (pending) return;
    setBusy(true);
    await closeManagerOverlayBeforeNavigation();
    setOpen(false);
    if (destination) { router.push(`/fields/site-manager/${destination}`); setBusy(false); }
    else logout.mutate(undefined, { onSettled: () => { router.replace("/login"); setBusy(false); } });
  }
  return <Drawer open={open} onOpenChange={setOpen} showSwipeHandle swipeDirection="down">
    <DrawerTrigger render={<Button variant="ghost" size="icon" className="manager-account-trigger" />} aria-label="Buka akun dan pengaturan" title="Akun dan pengaturan"><Settings aria-hidden /></DrawerTrigger>
    <DrawerContent className="site-manager-portal manager-account-sheet" overlayClassName="manager-account-overlay">
      <div className="manager-account-sheet-header">
        <DrawerTitle className="manager-sheet-title">Akun & Pengaturan</DrawerTitle>
        <DrawerClose render={<Button variant="ghost" size="icon" className="manager-account-close" />} aria-label="Tutup akun dan pengaturan"><X aria-hidden /></DrawerClose>
      </div>
      <DrawerDescription className="sr-only">Informasi akun Site Manager, profil, bantuan, dan keluar dari akun.</DrawerDescription>
      <div className="manager-account-identity">
        <span className="manager-account-avatar" aria-hidden>{managerIdentity(user?.name).initials}</span>
        <div className="min-w-0"><p className="manager-account-name">{user?.name ?? "Site Manager"}</p>
          <p className="manager-account-role">Site Manager{me.data?.isActive ? " · Aktif" : ""}</p>
          <p className="manager-account-username">Username: {user?.username ?? "—"}</p>
        </div>
      </div>
      <div className="manager-account-destinations">{destinations.map(({ path, title, description, icon: Icon, tone }) =>
        <Button key={path} variant="ghost" className="manager-account-row" disabled={pending} onClick={() => void leave(path)}>
          <span className={`manager-account-row-icon manager-account-row-icon-${tone}`}><Icon aria-hidden /></span>
          <span className="manager-account-row-copy"><strong>{title}</strong><span>{description}</span></span><ChevronRight className="manager-account-chevron" aria-hidden />
        </Button>)}
      </div>
      <Button variant="outline" className="manager-account-logout" disabled={pending} onClick={() => void leave()}>
        <LogOut aria-hidden />{pending ? "Memproses…" : "Keluar dari Akun (Logout)"}
      </Button>
    </DrawerContent>
  </Drawer>;
}
