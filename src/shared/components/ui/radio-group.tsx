"use client";

import type { ComponentProps } from "react";
import { RadioGroup as Group } from "@base-ui/react/radio-group";
import { Radio } from "@base-ui/react/radio";
import { cn } from "@/shared/lib/cn";

export function RadioGroup(props: ComponentProps<typeof Group>) {
  return <Group data-slot="radio-group" {...props} />;
}
export function RadioGroupItem({ className, ...props }: ComponentProps<typeof Radio.Root>) {
  return <Radio.Root data-slot="radio-group-item" className={cn(
    "cursor-pointer rounded-xl border border-border bg-surface-input p-3 text-center text-base text-text-secondary outline-none data-checked:border-primary data-checked:bg-primary-soft data-checked:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-disabled:cursor-not-allowed data-disabled:opacity-60", className,
  )} {...props} />;
}
