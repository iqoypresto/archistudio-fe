"use client";
import type { ReactNode, ComponentProps } from "react";
import { Dialog, DialogContent } from "@/shared/components/ui/dialog";
import { cn } from "@/shared/lib/cn";
import { useManagerOverlayBack } from "./use-manager-overlay-back";
export function ManagerDialog({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) {
  useManagerOverlayBack(open, () => onOpenChange(false));
  return <Dialog open={open} onOpenChange={onOpenChange}>{children}</Dialog>;
}
export function ManagerDialogContent({ className, overlayClassName, ...props }: ComponentProps<typeof DialogContent>) {
  return <DialogContent {...props} className={cn("site-manager-portal rounded-3xl border border-border p-5 shadow-2xl", className)} overlayClassName={cn("bg-[var(--sm-backdrop)]", overlayClassName)} />;
}
