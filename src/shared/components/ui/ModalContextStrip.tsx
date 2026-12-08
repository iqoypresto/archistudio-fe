import { cn } from "@/shared/lib/cn";
import type { ReactNode } from "react";

interface ModalContextStripProps {
  kicker?: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  className?: string;
}

export function ModalContextStrip({
  kicker,
  title,
  meta,
  className,
}: ModalContextStripProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-surface-input/70 px-3.5 py-2.5 tabular-nums",
        className,
      )}
    >
      {kicker && <p className="text-[11px] font-medium text-text-muted">{kicker}</p>}
      <p className="mt-0.5 text-sm font-semibold text-text-primary">{title}</p>
      {meta && <p className="mt-0.5 text-xs text-text-secondary">{meta}</p>}
    </div>
  );
}

interface ModalNoteBoxProps {
  children: ReactNode;
  tone?: "neutral" | "danger";
  className?: string;
}

export function ModalNoteBox({
  children,
  tone = "neutral",
  className,
}: ModalNoteBoxProps) {
  return (
    <div
      className={cn(
        "rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed",
        tone === "danger"
          ? "border-status-danger-fg/20 bg-status-danger-bg text-status-danger-fg"
          : "border-border bg-canvas/70 text-text-secondary",
        className,
      )}
    >
      {children}
    </div>
  );
}
