"use client";

import type { ComponentProps } from "react";
import { Info } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/components/ui/dialog";
import { cn } from "@/shared/lib/cn";

export function SupervisorDialogContent({ className, ...props }: ComponentProps<typeof DialogContent>) {
  return <DialogContent className={cn("supervisor-ui spv-radius-card border border-border bg-surface text-text-primary", className)} {...props} />;
}

export function SupervisorInfoDialog({ title, description }: { title: string; description: string }) {
  return <Dialog>
    <DialogTrigger render={<Button type="button" variant="ghost" size="icon" aria-label={title} />}><Info className="size-5" /></DialogTrigger>
    <SupervisorDialogContent>
      <DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{description}</DialogDescription></DialogHeader>
    </SupervisorDialogContent>
  </Dialog>;
}
