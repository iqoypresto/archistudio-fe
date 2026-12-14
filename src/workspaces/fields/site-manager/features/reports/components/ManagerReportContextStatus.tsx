"use client";
import Link from "next/link";
import { Button } from "@/shared/components/ui/button";
import { managerContextFailure } from "../lib/manager-context-status";
import type { useManagerFormContext } from "../hooks/use-manager-form-context";

export function ManagerReportContextStatus({ query }: { query: ReturnType<typeof useManagerFormContext> }) {
  if (query.isError) {
    const failure = managerContextFailure(query.error);
    return <div role="alert" className="rounded-lg border border-destructive p-3 text-sm">
      <p>{failure.message}</p>
      <p>Konfirmasi belum tersedia sampai area dan periode berhasil diverifikasi.</p>
      {failure.retryable ? <Button type="button" variant="outline" disabled={query.isFetching} onClick={() => void query.refetch()}>Coba lagi</Button>
        : <Link className="underline" href="/fields/site-manager/reports">Kembali ke daftar laporan</Link>}
    </div>;
  }
  if (!query.data?.blockedReason) return null;
  return <p role="status">{query.data.blockedReason} {query.data.reportId && <Link className="underline" href={`/fields/site-manager/reports/${query.data.reportId}`}>Lihat laporan</Link>}</p>;
}
