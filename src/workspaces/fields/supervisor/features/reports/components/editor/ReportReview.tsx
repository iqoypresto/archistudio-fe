import Image from "next/image";
import { FileText, Image as ImageIcon, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/shared/components/ui/button";
import type { ReportFormValues } from "@/workspaces/fields/supervisor/features/reports/schemas/report.schema";
import type { PhotoQueueItem } from "@/workspaces/fields/supervisor/features/reports/types/photo-queue.types";

const editButtonClass = "spv-radius-control px-3 spv-text-label";

const summaryEditButtonClass = "h-7 spv-touch w-20 min-w-20 spv-radius-control border-[var(--spv-project-border)] bg-[var(--spv-popover)] px-3 spv-text-label text-[var(--spv-project-text-heading)] hover:bg-[var(--spv-primary-soft)]";

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] gap-x-4 py-4 first:pt-4 last:pb-4">
      <dt className="spv-text-body font-medium text-[var(--spv-project-text-secondary)]">{label}</dt>
      <dd className="min-w-0 break-words whitespace-pre-wrap spv-text-body font-semibold text-[var(--spv-project-text-heading)]">
        {children}
      </dd>
    </div>
  );
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="py-4 first:pt-4 last:pb-0">
      <dt className="spv-text-body font-semibold text-[var(--spv-project-text-secondary)]">{label}</dt>
      <dd className="mt-2 min-w-0 break-words whitespace-pre-wrap spv-text-body text-[var(--spv-project-text-heading)]">
        {children}
      </dd>
    </div>
  );
}

export function ReportReview({
  values,
  photos,
  signerName,
  signerTitle,
  late,
  onEdit,
}: {
  values: ReportFormValues;
  photos: PhotoQueueItem[];
  signerName: string;
  signerTitle: string;
  late: boolean;
  onEdit: (step: 1 | 2) => void;
}) {
  const work = values.reportType === "WORK";
  const weatherLabel = values.weather === "CERAH" ? "Cerah" : values.weather === "BERAWAN" ? "Berawan" : "Hujan";
  return (
    <div className="space-y-3">
      <section className="spv-radius-card border border-[var(--spv-project-border)] bg-[var(--spv-project-surface)] p-5">
        <div className="flex items-center gap-4">
          <FileText aria-hidden="true" className="size-5 shrink-0 text-[var(--spv-project-nav-active-end)]" />
          <h2 className="min-w-0 flex-1 spv-text-title font-bold text-[var(--spv-project-text-heading)]">Keterangan</h2>
          <Button type="button" size="xs" variant="outline" onClick={() => onEdit(1)} className={summaryEditButtonClass}>
            Ubah
          </Button>
        </div>
        <dl className="mt-4 divide-y divide-[var(--spv-project-border)] border-y border-[var(--spv-project-border)]">
          <SummaryRow label="Jenis laporan">{work ? "Ada Pekerjaan" : "Tidak Ada Pekerjaan"}</SummaryRow>
          {work && <>
            <SummaryRow label="Cuaca">{weatherLabel}</SummaryRow>
            <SummaryRow label="Pekerja hadir">{values.workerCount} orang</SummaryRow>
          </>}
        </dl>
        <dl className="divide-y divide-[var(--spv-project-border)]">
          {work ? (
            <>
              <DetailRow label="Pekerjaan hari ini">{values.progressText}</DetailRow>
              <DetailRow label="Hambatan">{values.obstaclesText}</DetailRow>
              <DetailRow label="Rencana besok">{values.tomorrowPlanText}</DetailRow>
            </>
          ) : (
            <DetailRow label="Keterangan alasan">{values.noWorkReason}</DetailRow>
          )}
        </dl>
      </section>

      <section className="spv-radius-card border border-border bg-surface p-4">
        <div className="flex items-center gap-2">
          <ImageIcon aria-hidden="true" className="size-4 shrink-0 text-primary" />
          <h2 className="min-w-0 flex-1 spv-text-label font-bold text-text-primary">Foto</h2>
          <Button type="button" size="sm" variant="outline" onClick={() => onEdit(2)} className={editButtonClass}>
            Ubah
          </Button>
        </div>
        <div className="mt-3 border-t border-border" />
        <div className="mt-3 flex items-center gap-2 overflow-x-auto">
          {photos.slice(0, 4).map((photo, index) =>
            photo.previewUrl && !["image/heic", "image/heif"].includes(photo.contentType) ? (
              <Image
                key={photo.id}
                src={photo.previewUrl}
                alt={`Foto laporan ${index + 1}`}
                width={84}
                height={84}
                unoptimized
                className="size-[5.25rem] shrink-0 spv-radius-control object-cover"
              />
            ) : (
              <div key={photo.id} className="grid size-[5.25rem] shrink-0 place-items-center spv-radius-control bg-secondary">
                <ImageIcon aria-hidden="true" />
              </div>
            ),
          )}
          <span className="shrink-0 spv-text-label font-medium text-text-primary">{photos.length} foto</span>
        </div>
      </section>

      <section className="flex items-start gap-3 spv-radius-card border border-border bg-surface p-4">
        <UserRound aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
        <div>
          <h2 className="spv-text-body font-bold text-text-primary">Penanggung Jawab</h2>
          <p className="mt-1 font-semibold text-text-primary">{signerName}</p>
          <p className="spv-text-label text-text-secondary">{signerTitle}</p>
        </div>
      </section>
      {late && (
        <p role="note" className="spv-radius-control border border-[var(--spv-status-warning-fg)] bg-[var(--spv-status-warning-bg)] p-3 spv-text-label text-[var(--spv-status-warning-fg)]">
          Batas waktu pukul 17.00 sudah terlewati. Laporan ini akan dicatat terlambat.
        </p>
      )}
    </div>
  );
}
