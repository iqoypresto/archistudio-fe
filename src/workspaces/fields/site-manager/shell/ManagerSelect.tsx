"use client";
import type { ComponentProps } from "react";
import { SelectContent as PrimitiveContent } from "@/shared/components/ui/select";
import { cn } from "@/shared/lib/cn";
export { Select, SelectTrigger, SelectItem, SelectValue } from "@/shared/components/ui/select";
export function SelectContent({ className, ...props }: ComponentProps<typeof PrimitiveContent>) {
  return <PrimitiveContent {...props} className={cn("site-manager-portal rounded-2xl border border-slate-200 shadow-lg", className)} />;
}
