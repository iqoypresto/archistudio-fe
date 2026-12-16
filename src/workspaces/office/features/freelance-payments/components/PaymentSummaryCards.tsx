import { Skeleton } from "@/shared/components/ui/skeleton";
import { formatCurrencyIdr } from "@/shared/lib/formatters";

interface PaymentSummaryCardsProps {
  label: string;
  peopleCount: number;
  totalPaid: number;
  totalUnpaid: number;
  paidCount: number;
  unpaidCount: number;
  overdueUnpaidCount: number;
  isLoading?: boolean;
  isError?: boolean;
}

export function PaymentSummaryCards({
  label,
  peopleCount,
  totalPaid,
  totalUnpaid,
  paidCount,
  unpaidCount,
  overdueUnpaidCount,
  isLoading = false,
  isError = false,
}: PaymentSummaryCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5" aria-busy="true" aria-label={`Memuat ringkasan pembayaran ${label}`}>
        <div className="col-span-2 rounded-xl border border-border bg-surface p-3.5 sm:order-2 sm:col-span-1 sm:p-4">
          <p className="text-xs text-text-secondary">Total Belum Dibayar</p>
          <Skeleton className="mt-2 h-7 w-36" />
          <Skeleton className="mt-2 h-3.5 w-32" />
        </div>
        <div className="rounded-xl border border-border bg-surface p-3.5 sm:order-1 sm:p-4">
          <p className="text-xs text-text-secondary">Total {label}</p>
          <Skeleton className="mt-2 h-7 w-16" />
          <Skeleton className="mt-2 h-3.5 w-32" />
        </div>
        <div className="rounded-xl border border-border bg-surface p-3.5 sm:order-3 sm:p-4">
          <p className="text-xs text-text-secondary">Sudah Dibayar</p>
          <Skeleton className="mt-2 h-7 w-36" />
          <Skeleton className="mt-2 h-3.5 w-24" />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5">
      <div className="col-span-2 rounded-xl border border-border bg-surface p-3.5 sm:order-2 sm:col-span-1 sm:p-4">
        <p className="text-xs text-text-secondary">Total Belum Dibayar</p>
        <p
          className={`mt-2 text-xl font-semibold tracking-tight sm:text-2xl ${
            isError
              ? "text-text-primary"
              : overdueUnpaidCount > 0
                ? "text-status-danger-fg"
                : totalUnpaid > 0
                  ? "text-status-warning-fg"
                  : "text-text-primary"
          }`}
        >
          {isError ? "—" : formatCurrencyIdr(totalUnpaid)}
        </p>
        <p className="mt-1 text-xs text-text-muted">
          {isError
            ? "Gagal memuat ringkasan"
            : `${unpaidCount} tagihan menunggu${overdueUnpaidCount > 0 ? ` · ${overdueUnpaidCount} jatuh tempo` : ""}`}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface p-3.5 sm:order-1 sm:p-4">
        <p className="text-xs text-text-secondary">Total {label}</p>
        <p className="mt-2 text-xl font-semibold tracking-tight text-text-primary sm:text-2xl">
          {isError ? "—" : peopleCount}
        </p>
        <p className="mt-1 text-[11px] text-text-muted sm:text-xs">
          {isError ? "Gagal memuat ringkasan" : `${paidCount + unpaidCount} catatan pembayaran`}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface p-3.5 sm:order-3 sm:p-4">
        <p className="text-xs text-text-secondary">Sudah Dibayar</p>
        <p className="mt-2 truncate text-lg font-semibold tracking-tight text-text-primary sm:text-2xl">
          {isError ? "—" : formatCurrencyIdr(totalPaid)}
        </p>
        <p className="mt-1 text-[11px] text-text-muted sm:text-xs">
          {isError ? "Gagal memuat ringkasan" : `${paidCount} lunas`}
        </p>
      </div>
    </div>
  );
}
