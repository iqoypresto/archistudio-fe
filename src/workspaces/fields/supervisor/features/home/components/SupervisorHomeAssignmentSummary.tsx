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
        <h2 id="weekly-analysis-title" className="text-lg font-bold text-[var(--project-text-heading)]">
          Ringkasan Laporan
        </h2>
        <p className="text-sm text-[var(--project-text-secondary)]">{scopeLabel}</p>
      </div>

      <div className="grid grid-cols-3 gap-2" aria-busy={loading || undefined}>
        {loading
          ? metrics.map((metric) => <Skeleton key={metric.key} className="h-20 rounded-2xl" />)
          : metrics.map((metric) => {
            const value = counts[metric.key];
            return (
              <Card key={metric.key} className={`min-w-0 rounded-2xl border border-[var(--project-border)] bg-white py-0 shadow-none ${metric.tone}`}>
                <CardContent className="flex min-h-20 flex-col justify-between p-3">
                  <div className="flex items-center justify-center gap-1.5">
                    <h3 className="text-xs font-semibold leading-tight">{metric.label}</h3>
                  </div>
                  <p className="w-full text-center text-2xl font-bold leading-none tabular-nums" aria-label={`${metric.label}: ${value ?? "data tidak tersedia"}`}>
                    {value ?? "—"}
                  </p>
                </CardContent>
              </Card>
            );
          })}
      </div>

      {error && !loading && (
        <div className="flex items-center justify-between gap-3 text-sm text-text-secondary" role="status">
          <span>Data analisis belum dapat dimuat.</span>
          <Button type="button" variant="ghost" onClick={onRetry} className="min-h-10 px-2 text-primary">
            Coba lagi
          </Button>
        </div>
      )}
    </section>
  );
}
