import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";

type AssignmentCounts = {
  onTime: number | null;
  late: number | null;
  missing: number | null;
};

const metrics = [
  {
    key: "onTime",
    label: "Tepat Waktu",
    tone: "text-status-success-fg",
  },
  {
    key: "late",
    label: "Terlambat",
    tone: "text-status-warning-fg",
  },
  {
    key: "missing",
    label: "Belum Dikirim",
    tone: "text-status-danger-fg",
  },
] as const;

export function SupervisorHomeAssignmentSummary({
  counts,
  scopeLabel,
  loading,
  error,
  onRetry,
}: {
  counts: AssignmentCounts;
  scopeLabel: string;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}) {
  return (
    <section aria-labelledby="weekly-analysis-title" className="space-y-3">
      <div className="space-y-1">
        <h2 id="weekly-analysis-title" className="spv-text-heading font-bold text-[var(--project-text-heading)]">
          Ringkasan Laporan
        </h2>
        <p className="spv-home-summary-scope spv-text-label text-[var(--project-text-secondary)]">{scopeLabel}</p>
      </div>

      <div className="spv-home-summary-grid" aria-busy={loading || undefined}>
        {loading
          ? metrics.map((metric) => <Skeleton key={metric.key} className="h-20 spv-radius-card" />)
          : metrics.map((metric) => {
            const value = counts[metric.key];
            return (
              <Card key={metric.key} data-metric={metric.key} className={`spv-home-metric min-w-0 py-0 shadow-none ${metric.tone}`}>
                <CardContent className="spv-home-metric-content">
                  <p className="spv-home-metric-value tabular-nums" aria-label={`${metric.label}: ${value ?? "data tidak tersedia"}`}>
                    {value ?? "—"}
                  </p>
                  <p className="spv-home-metric-label">{metric.label}</p>
                </CardContent>
              </Card>
            );
          })}
      </div>

      {error && !loading && (
        <div className="flex items-center justify-between gap-3 spv-text-label text-text-secondary" role="status">
          <span>Data analisis belum dapat dimuat.</span>
          <Button type="button" variant="ghost" onClick={onRetry} className="spv-touch px-2 text-primary">
            Coba lagi
          </Button>
        </div>
      )}
    </section>
  );
}
