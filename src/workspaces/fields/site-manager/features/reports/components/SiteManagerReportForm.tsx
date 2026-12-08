"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Upload } from "lucide-react";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { useSiteManagerBootstrapQuery } from "@/workspaces/fields/site-manager/features/home/hooks/use-site-manager-bootstrap";
import { useCreateSiteManagerReportMutation } from "@/workspaces/fields/site-manager/features/reports/hooks/site-manager-report.hooks";
import { uploadApi } from "@/core/api/upload.api";
import type { SupportedImageMime } from "@/core/api/upload.types";

type BodyBlock = { type: "paragraph" | "bullet"; text: string };
type PhotoEntry = { file: File; caption: string };

export function SiteManagerReportForm({ type, areaId: initialAreaId, weekStart }: {
  type: "WEEKLY" | "URGENT"; areaId?: string; weekStart?: string;
}) {
  const router = useRouter();
  const bootstrap = useSiteManagerBootstrapQuery();
  const mutation = useCreateSiteManagerReportMutation(type);
  const [areaId, setAreaId] = useState(initialAreaId ?? "");
  const [blocks, setBlocks] = useState<BodyBlock[]>([{ type: "paragraph", text: "" }]);
  const [photos, setPhotos] = useState<PhotoEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanBlocks = blocks.map((item) => ({ ...item, text: item.text.trim() })).filter((item) => item.text);
    if (!areaId || !cleanBlocks.length || !photos.length || (type === "WEEKLY" && !weekStart)) {
      setError("Area, isi laporan, tanggal minggu, dan minimal satu foto wajib diisi.");
      return;
    }
    const selectedArea = bootstrap.data?.areas.find((item) => item.area.id === areaId)?.area;
    if (!selectedArea) { setError("Area tidak termasuk penugasan Site Manager Anda."); return; }
    setError(null);
    setProgress(0);
    const reportId = crypto.randomUUID();
    try {
      const photoRefs = [];
      for (const [index, item] of photos.entries()) {
        const uploaded = await uploadApi.uploadFile(
          { purpose: "site-manager-report-photo", areaId, reportId },
          item.file,
          item.file.type as SupportedImageMime,
          (percent) => setProgress(Math.min(99, Math.round((index * 100 + percent) / photos.length))),
          item.file.name,
          "fields/site-manager",
        );
        photoRefs.push({ storedFileId: uploaded.storedFileId, caption: item.caption.trim(), position: index });
      }
      await mutation.mutateAsync({ reportId, areaId, bodyBlocks: cleanBlocks, photos: photoRefs, ...(type === "WEEKLY" && weekStart ? { weekStart } : {}) });
      router.replace("/fields/site-manager/reports");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Gagal mengirim laporan.");
    } finally {
      setProgress(null);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5 pb-2">
      <Card className="rounded-2xl border-0 bg-surface py-0 text-text-primary shadow-none ring-1 ring-border">
        <CardHeader className="px-4 pt-5 pb-3"><CardTitle className="text-lg font-semibold tracking-tight text-text-primary">Informasi laporan</CardTitle></CardHeader>
        <CardContent className="space-y-5 px-4 pb-5">
          <label className="block space-y-2 text-sm font-semibold text-text-primary">Area
            <select required value={areaId} onChange={(event) => setAreaId(event.target.value)} className="min-h-12 w-full rounded-lg border border-input bg-surface-input px-3 text-base font-normal text-text-primary outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40">
              <option value="">Pilih area</option>{bootstrap.data?.areas.map((item) => <option key={item.area.id} value={item.area.id}>{item.area.project.code} · {item.area.code} — {item.area.name}</option>)}
            </select>
          </label>
          {type === "WEEKLY" && <p className="rounded-lg bg-surface-input px-3 py-2.5 text-sm leading-5 text-text-secondary">Minggu laporan mulai {weekStart}. Batas pengiriman Sabtu pukul 18.00 WIB.</p>}
          {blocks.map((block, index) => (
            <div key={index} className="space-y-3 border-t border-border pt-4 first:border-t-0 first:pt-0">
              <div className="flex items-center justify-between gap-2">
                <select aria-label={`Jenis isi laporan ${index + 1}`} value={block.type} onChange={(event) => setBlocks((items) => items.map((item, row) => row === index ? { ...item, type: event.target.value as BodyBlock["type"] } : item))} className="min-h-11 rounded-lg border border-input bg-surface-input px-3 text-sm font-medium text-text-primary outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40">
                  <option value="paragraph">Paragraf</option><option value="bullet">Poin</option>
                </select>
                {blocks.length > 1 && <Button type="button" variant="ghost" size="icon" aria-label="Hapus bagian" onClick={() => setBlocks((items) => items.filter((_, row) => row !== index))}><Trash2 className="size-4" /></Button>}
              </div>
              <textarea required value={block.text} onChange={(event) => setBlocks((items) => items.map((item, row) => row === index ? { ...item, text: event.target.value } : item))} rows={4} maxLength={5000} className="min-h-32 w-full resize-y rounded-xl border border-input bg-surface-input px-3 py-3 text-base leading-6 text-text-primary outline-none placeholder:text-text-muted focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40" placeholder={block.type === "bullet" ? "Tulis satu poin laporan" : "Tulis informasi laporan"} />
            </div>
          ))}
          <Button type="button" variant="outline" className="min-h-11 rounded-lg border-border px-4 text-text-primary hover:bg-surface-active" onClick={() => setBlocks((items) => [...items, { type: "bullet", text: "" }])}><Plus className="mr-2 size-4" />Tambah poin</Button>
        </CardContent>
      </Card>
      <Card className="rounded-2xl border-0 bg-surface py-0 text-text-primary shadow-none ring-1 ring-border">
        <CardHeader className="px-4 pt-5 pb-3"><CardTitle className="text-lg font-semibold tracking-tight text-text-primary">Foto dan keterangan</CardTitle></CardHeader>
        <CardContent className="space-y-4 px-4 pb-5">
          <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface-input px-4 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-active focus-within:ring-2 focus-within:ring-ring/40 focus-within:ring-offset-2"><Upload className="size-4" />Pilih foto
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(event) => {
              const incoming = Array.from(event.target.files ?? []);
              if (incoming.some((file) => file.size > 5 * 1024 * 1024 || !file.type.startsWith("image/"))) { setError("Foto harus JPG, PNG, atau WebP dan maksimal 5 MB."); return; }
              setPhotos((items) => [...items, ...incoming.map((file) => ({ file, caption: "" }))].slice(0, 20));
              event.target.value = "";
            }} />
          </label>
          {photos.map((item, index) => <label key={`${item.file.name}-${index}`} className="block min-w-0 space-y-2 text-sm font-medium text-text-primary">{item.file.name}
            <input required maxLength={500} value={item.caption} onChange={(event) => setPhotos((items) => items.map((photo, row) => row === index ? { ...photo, caption: event.target.value } : photo))} className="min-h-11 w-full rounded-lg border border-input bg-surface-input px-3 text-base text-text-primary outline-none placeholder:text-text-muted focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40" placeholder="Keterangan foto" />
          </label>)}
        </CardContent>
      </Card>
      {error && <p role="alert" className="rounded-xl border border-status-danger-fg/20 bg-status-danger-bg px-4 py-3 text-sm font-medium text-status-danger-fg">{error}</p>}
      {progress !== null && <p role="status" aria-live="polite" className="rounded-lg bg-surface-input px-3 py-2.5 text-sm text-text-secondary">Mengunggah foto dan menyimpan laporan: {progress}%</p>}
      <div className="sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] z-20 -mx-4 mt-1 flex gap-3 border-t border-border bg-canvas/95 px-4 py-3 backdrop-blur-sm">
        <Link href="/fields/site-manager/reports" className={cn(buttonVariants({ variant: "outline" }), "min-h-12 flex-1 justify-center rounded-lg border-border bg-surface text-text-primary hover:bg-surface-active")}>Batal</Link>
        <Button type="submit" disabled={mutation.isPending || progress !== null} className="min-h-12 flex-1 justify-center rounded-lg bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover">{progress !== null ? "Mengirim..." : "Kirim Laporan"}</Button>
      </div>
    </form>
  );
}
