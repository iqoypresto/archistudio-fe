import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatCurrencyIdr } from "@/shared/lib/formatters";
import type { DashboardSystemOverview } from "@/workspaces/office/features/dashboard/types/dashboard.types";

interface DashboardSystemOverviewPanelProps {
  overview: DashboardSystemOverview;
}

const rowClass = "flex items-center justify-between gap-3 py-2";
const headerLinkClass =
  "inline-flex min-h-9 items-center gap-1 text-xs font-medium text-text-secondary transition-colors hover:text-text-primary sm:min-h-0";

export function DashboardSystemOverviewPanel({ overview }: DashboardSystemOverviewPanelProps) {
  const { projects, team, recentActivity, payments } = overview;
  const totalArchived = projects.completed + projects.archivedManual;
  const hasAttention =
    projects.areasWithoutSiteManager > 0 ||
    team.unassignedAreasCount > 0 ||
    team.areasWithInactiveSupervisorCount > 0 ||
    (payments ? payments.overdueUnpaidCount > 0 : false);

  return (
    <div className="border-t border-border p-4 sm:p-5 tabular-nums">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-canvas/40 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold tracking-wider text-text-muted uppercase">Portofolio Proyek</h3>
            <Link href="/office/projects" className={headerLinkClass}>
              Kelola Proyek <ArrowRight className="size-3" />
            </Link>
          </div>
          <dl className="mt-3 divide-y divide-border/60 text-xs">
            <div className={rowClass}>
              <dt className="text-text-secondary">Berjalan (Operasional)</dt>
              <dd className="shrink-0 font-semibold text-status-success-fg">{projects.running} proyek</dd>
            </div>
            <div className={rowClass}>
              <dt className="text-text-secondary">Persiapan</dt>
              <dd className="shrink-0 font-semibold text-text-primary">{projects.preparing} proyek</dd>
            </div>
            <div className={rowClass}>
              <dt className="text-text-secondary">Selesai &amp; Arsip Manual</dt>
              <dd className="text-right font-semibold text-text-primary">
                <Link href="/office/archive" className="underline-offset-4 hover:underline">
                  {totalArchived} proyek ({projects.completed} selesai · {projects.archivedManual} manual)
                </Link>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 pt-2">
              <dt className="text-text-secondary">Area Aktif Tanpa Site Manager</dt>
              <dd className={`shrink-0 font-semibold ${projects.areasWithoutSiteManager > 0 ? "text-status-warning-fg" : "text-text-muted"}`}>
                {projects.areasWithoutSiteManager} area
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-border bg-canvas/40 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold tracking-wider text-text-muted uppercase">Tim Internal &amp; Kesehatan Penugasan</h3>
            <Link href="/office/members" className={headerLinkClass}>
              Anggota Tim <ArrowRight className="size-3" />
            </Link>
          </div>
          <dl className="mt-3 divide-y divide-border/60 text-xs">
            <div className={rowClass}>
              <dt className="text-text-secondary">Akun Aktif / Nonaktif</dt>
              <dd className="shrink-0 font-semibold text-text-primary">{team.totalActive} aktif · {team.inactiveCount} nonaktif</dd>
            </div>
            <div className={rowClass}>
              <dt className="text-text-secondary">Komposisi Peran Aktif</dt>
              <dd className="text-right font-medium text-text-secondary">
                {team.ownerCount} Owner · {team.adminCount} Admin · {team.siteManagerCount} SM · {team.supervisorCount} SPV
              </dd>
            </div>
            <div className={rowClass}>
              <dt className="text-text-secondary">Area Proyek Berjalan Belum Di-plot</dt>
              <dd className={`shrink-0 font-semibold ${team.unassignedAreasCount > 0 ? "text-status-warning-fg" : "text-text-muted"}`}>
                {team.unassignedAreasCount} area
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 pt-2">
              <dt className="text-text-secondary">Area dengan Pengawas Nonaktif</dt>
              <dd className={`shrink-0 font-semibold ${team.areasWithInactiveSupervisorCount > 0 ? "text-status-danger-fg" : "text-text-muted"}`}>
                {team.areasWithInactiveSupervisorCount} area
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-border bg-canvas/40 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold tracking-wider text-text-muted uppercase">
              Aktivitas Proyek ({recentActivity.days} Hari Terakhir)
            </h3>
            <span className="shrink-0 text-[11px] text-text-muted">Seluruh proyek</span>
          </div>
          <dl className="mt-3 divide-y divide-border/60 text-xs">
            <div className={rowClass}>
              <dt className="text-text-secondary">Catatan Comms In</dt>
              <dd className="shrink-0 font-semibold text-text-primary">{recentActivity.commsInCount} catatan</dd>
            </div>
            <div className={rowClass}>
              <dt className="text-text-secondary">Catatan Comms Out</dt>
              <dd className="shrink-0 font-semibold text-text-primary">{recentActivity.commsOutCount} catatan</dd>
            </div>
            <div className={rowClass}>
              <dt className="text-text-secondary">Drawing Diunggah</dt>
              <dd className="shrink-0 font-semibold text-text-primary">{recentActivity.drawingsCount} gambar</dd>
            </div>
            {recentActivity.documentsCount !== null && (
              <div className="flex items-center justify-between gap-3 pt-2">
                <dt className="text-text-secondary">Document Out (Quotation/BAST/Invoice)</dt>
                <dd className="shrink-0 font-semibold text-text-primary">{recentActivity.documentsCount} file</dd>
              </div>
            )}
          </dl>
        </section>

        {payments && (
          <section className="rounded-xl border border-border bg-canvas/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold tracking-wider text-text-muted uppercase">Pembayaran HR Belum Dibayar</h3>
              <div className="flex items-center gap-3">
                <Link href="/office/hr/freelance/payment" className={headerLinkClass}>Freelance</Link>
                <Link href="/office/hr/agent/payment" className={headerLinkClass}>Agent</Link>
              </div>
            </div>
            <dl className="mt-3 divide-y divide-border/60 text-xs">
              <div className={rowClass}>
                <dt className="text-text-secondary">Total Tagihan &amp; Sisa Kontrak</dt>
                <dd className={`shrink-0 font-semibold ${payments.totalUnpaidAmount > 0 ? "text-status-warning-fg" : "text-text-primary"}`}>
                  {formatCurrencyIdr(payments.totalUnpaidAmount)}
                </dd>
              </div>
              <div className={rowClass}>
                <dt className="text-text-secondary">Belum Lunas (Freelance &amp; Agent)</dt>
                <dd className="shrink-0 font-semibold text-text-primary">{payments.unpaidCount} item</dd>
              </div>
              <div className={rowClass}>
                <dt className="text-text-secondary">Melewati Jatuh Tempo</dt>
                <dd className={`shrink-0 font-semibold ${payments.overdueUnpaidCount > 0 ? "text-status-danger-fg" : "text-text-muted"}`}>
                  {payments.overdueUnpaidCount} tagihan
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 pt-2">
                <dt className="text-text-secondary">Rincian Kategori</dt>
                <dd className="text-right font-medium text-text-secondary">
                  {payments.freelanceUnpaidCount} Freelance · {payments.agentUnpaidCount} Agent
                </dd>
              </div>
            </dl>
          </section>
        )}
      </div>

      {!hasAttention && (
        <p className="mt-3 text-xs text-text-muted">
          Tidak ada temuan konfigurasi proyek, penugasan pengawas, atau tagihan jatuh tempo yang perlu segera ditangani.
        </p>
      )}
    </div>
  );
}
