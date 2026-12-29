"use client";

import { ManagerReportRecord } from "./ManagerReportRecord";
import { ManagerReportPdfButton } from "./ManagerReportPdfButton";
import { ManagerRoutineReportSummary } from "./ManagerRoutineReportSummary";
import { ManagerReportPhotoSection } from "./ManagerReportPhotoSection";
import type { SiteManagerReportListItem } from "../types/site-manager-report.types";

export function ManagerRoutineReportDetail({ report, onBack }: {
  report: SiteManagerReportListItem;
  onBack: () => void;
}) {
  const viewerSubtitle = [
    report.author?.name,
    report.periodLabel,
  ].filter(Boolean).join(" · ") || undefined;

  return (
    <ManagerReportRecord
      onBack={onBack}
      backLabel="Kembali ke Riwayat Laporan"
      action={
        <ManagerReportPdfButton
          reportId={report.id}
          reportLabel={`${report.type === "URGENT" ? "Laporan Mendesak" : "Laporan Rutin"}: ${report.area.name}`}
        />
      }
    >
      <ManagerRoutineReportSummary report={report} />
      <section className="manager-record-card manager-record-narrative-card" aria-labelledby="manager-record-body-title">
        <h2 id="manager-record-body-title">Isi Laporan</h2>
        <div className="manager-record-narrative">
          <div className="manager-record-body">
            {report.bodyBlocks.map((block, index) => block.type === "bullet"
              ? <p key={index} className="manager-record-bullet"><span aria-hidden>•</span><span>{block.text}</span></p>
              : <p key={index}>{block.text}</p>)}
          </div>
        </div>
      </section>
      <ManagerReportPhotoSection photos={report.photos ?? []} viewerSubtitle={viewerSubtitle} />
    </ManagerReportRecord>
  );
}
