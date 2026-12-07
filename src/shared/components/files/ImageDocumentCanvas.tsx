"use client";

import { useEffect, useState, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useStoredFileUrl } from "@/shared/components/files/use-stored-file-url";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";

export function ImageDocumentCanvas({ file, zoom, showRetry = false }: {
  file: ProjectFilePreviewItem;
  zoom: number;
  showRetry?: boolean;
}) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const { src: storedSrc, isLoading, isError, refetch } = useStoredFileUrl(file.contentPath, {
    enabled: !file.blob && Boolean(file.contentPath),
  });

  useEffect(() => {
    if (!file.blob) return;
    const url = URL.createObjectURL(file.blob);
    const frame = requestAnimationFrame(() => setBlobUrl(url));
    return () => {
      cancelAnimationFrame(frame);
      URL.revokeObjectURL(url);
    };
  }, [file.blob]);

  const src = file.blob ? blobUrl : storedSrc;
  const loading = file.blob ? !blobUrl : isLoading;

  if (loading) return <ViewerMessage><LoaderCircle className="size-5 animate-spin" /> Memuat gambar…</ViewerMessage>;
  if ((!file.blob && isError) || !src) {
    return (
      <div role="alert" className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="max-w-sm text-sm text-white/75">Gambar tidak dapat dimuat. Periksa koneksi lalu coba lagi.</p>
        {showRetry && (
          <Button type="button" onClick={refetch} className="min-h-12 bg-[#b75f35] px-6 text-white hover:bg-[#9c471d]">
            Coba lagi
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center overflow-auto p-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={file.fileName} className="max-w-none bg-white object-contain shadow-xl"
        style={{ maxWidth: `${zoom * 100}%`, maxHeight: `${zoom * 100}%` }} />
    </div>
  );
}

function ViewerMessage({ children, role }: { children: ReactNode; role?: "alert" }) {
  return <div role={role} className="flex h-full items-center justify-center gap-2 p-6 text-center text-sm text-white/75">{children}</div>;
}
