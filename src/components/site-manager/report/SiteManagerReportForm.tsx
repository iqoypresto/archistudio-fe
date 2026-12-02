"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Upload } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useFieldBootstrapQuery } from "@/hooks/field-bootstrap.hooks";
import { useCreateSiteManagerReportMutation } from "@/hooks/site-manager-report.hooks";
import { uploadApi } from "@/lib/api/upload.api";
import type { SupportedImageMime } from "@/types/api/upload.types";

type BodyBlock = { type: "paragraph" | "bullet"; text: string };
type PhotoEntry = { file: File; caption: string };

export function SiteManagerReportForm({ type, areaId: initialAreaId, weekStart }: {
  type: "WEEKLY" | "URGENT"; areaId?: string; weekStart?: string;
}) {
  const router = useRouter();
  const bootstrap = useFieldBootstrapQuery();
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
          "field",
        );
        photoRefs.push({ storedFileId: uploaded.storedFileId, caption: item.caption.trim(), position: index });
      }
      await mutation.mutateAsync({ reportId, areaId, bodyBlocks: cleanBlocks, photos: photoRefs, ...(type === "WEEKLY" && weekStart ? { weekStart } : {}) });
      router.replace("/site-manager/reports");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Gagal mengirim laporan.");
    } finally {
      setProgress(null);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Card className="rounded-2xl border-slate-200 bg-white shadow-sm">
        <CardHeader><CardTitle className="text-base">Informasi laporan</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <label className="block space-y-2 text-sm font-medium">Area
            <select required value={areaId} onChange={(event) => setAreaId(event.target.value)} className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base">
              <option value="">Pilih area</option>{bootstrap.data?.areas.map((item) => <option key={item.area.id} value={item.area.id}>{item.area.project.code} · {item.area.code} — {item.area.name}</option>)}
            </select>
          </label>
          {type === "WEEKLY" && <p className="text-sm text-slate-600">Minggu laporan mulai {weekStart}. Batas pengiriman Sabtu pukul 18.00 WIB.</p>}
          {blocks.map((block, index) => (
            <div key={index} className="space-y-2 rounded-xl border border-slate-200 p-3">
              <div className="flex items-center justify-between gap-2">
                <select aria-label={`Jenis isi laporan ${index + 1}`} value={block.type} onChange={(event) => setBlocks((items) => items.map((item, row) => row === index ? { ...item, type: event.target.value as BodyBlock["type"] } : item))} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm">
                  <option value="paragraph">Paragraf</option><option value="bullet">Poin</option>
                </select>
                {blocks.length > 1 && <Button type="button" variant="ghost" size="icon" aria-label="Hapus bagian" onClick={() => setBlocks((items) => items.filter((_, row) => row !== index))}><Trash2 className="size-4" /></Button>}
              </div>
              <textarea required value={block.text} onChange={(event) => setBlocks((items) => items.map((item, row) => row === index ? { ...item, text: event.target.value } : item))} rows={4} maxLength={5000} className="w-full rounded-xl border border-slate-300 bg-white p-3 text-base" placeholder={block.type === "bullet" ? "Tulis satu poin laporan" : "Tulis informasi laporan"} />
            </div>
          ))}
          <Button type="button" variant="outline" className="min-h-11" onClick={() => setBlocks((items) => [...items, { type: "bullet", text: "" }])}><Plus className="mr-2 size-4" />Tambah poin</Button>
        </CardContent>
      </Card>
      <Card className="rounded-2xl border-slate-200 bg-white shadow-sm">
        <CardHeader><CardTitle className="text-base">Foto dan keterangan</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-400 px-3 text-sm font-semibold text-blue-950"><Upload className="size-4" />Pilih foto
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(event) => {
              const incoming = Array.from(event.target.files ?? []);
              if (incoming.some((file) => file.size > 5 * 1024 * 1024 || !file.type.startsWith("image/"))) { setError("Foto harus JPG, PNG, atau WebP dan maksimal 5 MB."); return; }
              setPhotos((items) => [...items, ...incoming.map((file) => ({ file, caption: "" }))].slice(0, 20));
              event.target.value = "";
            }} />
          </label>
          {photos.map((item, index) => <label key={`${item.file.name}-${index}`} className="block space-y-1 text-xs text-slate-600">{item.file.name}
            <input required maxLength={500} value={item.caption} onChange={(event) => setPhotos((items) => items.map((photo, row) => row === index ? { ...photo, caption: event.target.value } : photo))} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950" placeholder="Keterangan foto" />
          </label>)}
        </CardContent>
      </Card>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800">{error}</p>}
      {progress !== null && <p role="status" aria-live="polite" className="text-sm text-slate-700">Mengunggah foto dan menyimpan laporan: {progress}%</p>}
      <div className="flex gap-3"><Link href="/site-manager/reports" className={cn(buttonVariants({ variant: "outline" }), "min-h-12 flex-1")}>Batal</Link><Button type="submit" disabled={mutation.isPending || progress !== null} className="min-h-12 flex-1 bg-blue-950 hover:bg-blue-900">{progress !== null ? "Mengirim..." : "Kirim Laporan"}</Button></div>
    </form>
  );
}
