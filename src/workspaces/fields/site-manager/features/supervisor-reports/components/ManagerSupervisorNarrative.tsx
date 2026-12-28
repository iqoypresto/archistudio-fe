import type { DailyReportDetail } from "../types/sm-supervisor-report.types";

export function ManagerSupervisorNarrative({ report }: { report: DailyReportDetail }) {
  const sections = report.reportType === "NO_WORK"
    ? [{ title: "Alasan tidak ada pekerjaan", text: report.noWorkReason || "Alasan tidak dicantumkan." }]
    : [{ title: "Pekerjaan hari ini", text: report.progressText || "Uraian pekerjaan tidak dicantumkan." }];
  if (report.obstaclesText) sections.push({ title: "Kendala lapangan", text: report.obstaclesText });
  if (report.tomorrowPlanText) sections.push({ title: "Rencana berikutnya", text: report.tomorrowPlanText });

  return (
    <section className="manager-record-card manager-record-narrative-card" aria-labelledby="manager-spv-record-body">
      <h2 id="manager-spv-record-body">Isi Laporan</h2>
      <div className="manager-record-narrative">
        {sections.map((section) => (
          <section key={section.title}>
            <h3>{section.title}</h3>
            <p>{section.text}</p>
          </section>
        ))}
      </div>
    </section>
  );
}
