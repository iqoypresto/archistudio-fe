"use client";
import { Progress as Primitive } from "@base-ui/react/progress";
import { cn } from "@/shared/lib/cn";

export function Progress({ value, className, ...props }: Primitive.Root.Props) {
  return <Primitive.Root data-slot="progress" value={value} className={cn("w-full", className)} {...props}>
    <Primitive.Track className="h-2 overflow-hidden rounded-full bg-primary-soft">
      <Primitive.Indicator className="h-full w-full origin-left bg-primary" style={{ transform: `scaleX(${Math.max(0, Math.min(value ?? 0, 100)) / 100})` }} />
    </Primitive.Track>
  </Primitive.Root>;
}
