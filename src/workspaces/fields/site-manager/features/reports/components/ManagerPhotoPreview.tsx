"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { StoredFileImage } from "@/shared/components/files/StoredFileImage";
import type { ManagerPhoto } from "../schemas/manager-report.schema";
export function ManagerPhotoPreview({ photo }: { photo: ManagerPhoto }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!photo.file) return;
    const blob = URL.createObjectURL(photo.file); const frame = requestAnimationFrame(() => setUrl(blob));
    return () => { cancelAnimationFrame(frame); URL.revokeObjectURL(blob); };
  }, [photo.file]);
  if (photo.file && url) return <Image src={url} alt={photo.caption || photo.name} width={600} height={450} unoptimized className="aspect-[4/3] w-full rounded-lg object-contain" />;
  if (photo.storedFileId) return <StoredFileImage contentPath={`/files/${photo.storedFileId}/content`} variant="thumb" alt={photo.caption || photo.name} className="aspect-[4/3] w-full rounded-lg object-contain" />;
  return null;
}
