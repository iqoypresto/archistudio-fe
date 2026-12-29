"use client";
import { useRef, type Dispatch, type SetStateAction } from "react";
import { useManagerPhotoPreparation } from "../hooks/use-manager-photo-preparation";
import { Camera, X } from "lucide-react";
import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Progress } from "@/shared/components/ui/progress";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { managerPhotoState } from "../lib/manager-photo-state";
import { type ManagerPhoto, validateManagerFile } from "../schemas/manager-report.schema";
import { ManagerPhotoPreview } from "./ManagerPhotoPreview";

export function ManagerReportPhotoStep({
  photos,
  onChange,
  onError,
  onRemove,
  onRetry,
  uploading = false,
  urgent = false,
}: {
  onRetry: (p: ManagerPhoto) => void;
  uploading?: boolean;
  urgent?: boolean;
  onRemove: (p: ManagerPhoto) => void;
  photos: ManagerPhoto[];
  onChange: Dispatch<SetStateAction<ManagerPhoto[]>>;
  onError: (e: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const preparation = useManagerPhotoPreparation(onChange);
  const captionPlaceholder = urgent ? "Mis. Titik kebocoran pipa" : "Mis. Progres plafon dapur";

  return (
    <Card className="manager-report-section">
      <CardContent>
        <div className="manager-report-photo-heading">
          <h2 className="manager-report-photo-title">
            <span>Foto Dokumentasi</span>
            <span className="manager-report-photo-badge" aria-label={`${photos.length} dari 20 foto`}>{photos.length}</span>
          </h2>
          <span>Wajib min. 1</span>
        </div>
        <input
          ref={input}
          hidden
          tabIndex={-1}
          aria-label="Pilih foto laporan"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={e => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            if (files.some(f => !validateManagerFile(f))) {
              onError("Foto harus JPG, PNG, WebP dan maksimal 5 MB.");
              return;
            }
            if (photos.length + files.length > 20) {
              onError("Maksimal 20 foto. Hapus foto yang tidak diperlukan.");
              return;
            }
            const pending = files.map(file => ({ id: crypto.randomUUID(), name: file.name, file, caption: "", progress: 0, preparing: true }));
            onChange(current => [...current, ...pending]);
            for (const photo of pending) void preparation.prepare(photo.id, photo.file);
          }}
        />
        {photos.length > 0 && (
          <div className="manager-report-photo-list">
            {photos.map((p, index) => {
              const status = managerPhotoState(p, uploading);
              const badgeClass = p.storedFileId && !p.preparing && !p.error
                ? "manager-photo-badge-uploaded"
                : status.label === "Siap"
                  ? "manager-photo-badge-ready"
                  : undefined;
              return (
                <div key={p.id} className="manager-report-photo-row">
                  <div className="manager-report-photo-row-top">
                    <div className="manager-report-photo-thumb">
                      <ManagerPhotoPreview photo={p} />
                    </div>
                    <div className="manager-report-photo-info">
                      <span className="manager-report-photo-filename">{`Dokumentasi ${index + 1}`}</span>
                      <div role="status">
                        <StatusBadge tone={status.tone} className={badgeClass}>{status.label}</StatusBadge>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="manager-remove-report-photo"
                      aria-label={`Hapus Dokumentasi ${index + 1}`}
                      onClick={() => { preparation.cancel(p.id); onRemove(p); }}
                    >
                      <X aria-hidden />
                    </Button>
                  </div>
                  <Input
                    className="manager-report-photo-caption"
                    aria-label={`Keterangan foto ${index + 1} (opsional)`}
                    placeholder={captionPlaceholder}
                    maxLength={500}
                    value={p.caption}
                    onChange={e => {
                      const caption = e.target.value;
                      onChange(current => current.map(x => x.id === p.id ? { ...x, caption } : x));
                    }}
                  />
                  {uploading && !p.storedFileId && p.progress > 0 && <Progress value={p.progress} aria-label={`Unggah Dokumentasi ${index + 1}: ${p.progress}%`} />}
                  {p.error && (
                    <div className="manager-photo-error-row">
                      <p role="alert" className="text-sm text-destructive">{p.error}</p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const file = p.originalFile ?? p.file;
                          if (p.preparationFailed && file) void preparation.prepare(p.id, file, p.uploadSessionId);
                          else onRetry(p);
                        }}
                      >
                        Coba lagi
                      </Button>
                    </div>
                  )}
                  {!p.file && !p.storedFileId && (
                    <label className="text-sm font-medium text-primary">
                      Pilih ulang foto
                      <Input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          if (!validateManagerFile(file)) {
                            onError("Foto harus JPG, PNG, atau WebP (maks. 5 MB).");
                            return;
                          }
                          onChange(current => current.map(x => x.id === p.id ? { ...x, file, name: file.name, storedFileId: undefined } : x));
                          void preparation.prepare(p.id, file, p.uploadSessionId);
                        }}
                      />
                    </label>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {photos.length < 20 && (
          <Button
            type="button"
            variant="outline"
            className={`manager-add-report-photo${photos.length === 0 ? " is-empty" : ""}`}
            onClick={() => input.current?.click()}
          >
            <Camera aria-hidden />
            <strong>{photos.length === 0 ? "Tambah Foto" : "Tambah Foto Lain"}</strong>
            {photos.length === 0 && <span>JPG, PNG, WebP · Maks. 5 MB</span>}
          </Button>
        )}
        {photos.length > 0 && (
          <p className="manager-report-photo-hint">Keterangan otomatis tampil di detail laporan &amp; PDF.</p>
        )}
      </CardContent>
    </Card>
  );
}
