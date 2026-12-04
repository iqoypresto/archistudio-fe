"use client";

import { Archive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import { StoredFileImage } from "@/components/ui/StoredFileImage";
import { formatIdDate } from "@/lib/utils/office-format";
import type { DrawingItem } from "@/types/api/drawing.types";

interface OfficeDrawingGridProps {
  items: DrawingItem[];
  pageOffset: number;
  canManage: boolean;
  isArchiving: boolean;
  onPreview: (globalIndex: number) => void;
  onArchive: (item: DrawingItem) => void;
}

export function OfficeDrawingGrid({
  items,
  pageOffset,
  canManage,
  isArchiving,
  onPreview,
  onArchive,
}: OfficeDrawingGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, index) => (
        <article
          key={item.id}
          className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface-input/40 transition-colors hover:border-white/20"
        >
          <button
            type="button"
            aria-label={`Pratinjau ${item.fileName}`}
            onClick={() => onPreview(pageOffset + index)}
            className="group relative aspect-4/3 w-full overflow-hidden bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <StoredFileImage
              contentPath={item.contentPath}
              alt={item.fileName}
              variant="thumb"
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
              fallbackClassName="h-full w-full"
            />
          </button>
          <div className="flex items-center justify-between gap-2 p-3.5">
            <div className="min-w-0 space-y-0.5">
              <p className="truncate text-[13px] font-medium text-text-primary">{item.fileName}</p>
              <p className="text-xs text-text-muted">
                {formatIdDate(item.uploadedAt)} · {Math.max(1, Math.round(item.sizeBytes / 1024))} KB
              </p>
            </div>
            {item.archivedAt ? (
              <StatusIndicator tone="muted" className="shrink-0 text-[11px]">Diarsipkan</StatusIndicator>
            ) : canManage ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-10 shrink-0 px-3 text-xs text-text-secondary hover:text-text-primary md:hidden"
                  onClick={() => onArchive(item)}
                  disabled={isArchiving}
                >
                  Arsipkan
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  title="Arsipkan drawing"
                  aria-label={`Arsipkan drawing ${item.fileName}`}
                  className="hidden h-8 w-8 shrink-0 p-0 text-text-secondary hover:text-text-primary focus-visible:ring-2 md:inline-flex"
                  onClick={() => onArchive(item)}
                  disabled={isArchiving}
                >
                  <Archive className="size-4" />
                </Button>
              </>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}
