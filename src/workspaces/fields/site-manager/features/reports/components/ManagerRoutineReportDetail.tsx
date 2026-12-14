"use client";

import { SiteManagerPdfButton } from "@/shared/components/reports/SiteManagerPdfButton";
import { ManagerReportRecord } from "./ManagerReportRecord";
import { ManagerReportPdfButton } from "./ManagerReportPdfButton";
import { ManagerRoutineReportSummary } from "./ManagerRoutineReportSummary";
import { ManagerReportPhotoSection } from "./ManagerReportPhotoSection";
import type { SiteManagerReportListItem } from "../types/site-manager-report.types";

export function ManagerRoutineReportDetail({ report, surface, onBack }: {
  report: SiteManagerReportListItem;
  surface: "fields/site-manager" | "office";
  onBack: () => void;
}) {
  return <ManagerReportRecord onBack={onBack} backLabel="Kembali ke Riwayat Laporan" action={surface === "office"
    ? <SiteManagerPdfButton reportId={report.id} surface={surface} label="PDF" />
    : <ManagerReportPdfButton reportId={report.id} reportLabel={`${report.type === "URGENT" ? "Laporan Mendesak" : "Laporan Rutin"}: ${report.area.name}`} />}>
      <ManagerRoutineReportSummary report={report} />
      <section className="manager-record-section" aria-labelledby="manager-record-body-title">
        <h2 id="manager-record-body-title">ISI LAPORAN</h2>
        <div className="manager-record-body">{report.bodyBlocks.map((block, index) => block.type === "bullet"
          ? <p key={index} className="manager-record-bullet"><span aria-hidden>•</span><span>{block.text}</span></p>
          : <p key={index}>{block.text}</p>)}</div>
      </section>
      <ManagerReportPhotoSection photos={report.photos ?? []} />
  </ManagerReportRecord>;
}
