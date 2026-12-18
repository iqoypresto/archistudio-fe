"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useProjectStorageStatus } from "../hooks/project-storage.hooks";

export function ProjectStorageGate({ projectId, children }: { projectId: string; children: ReactNode }) {
  const query = useProjectStorageStatus(projectId);
  if (!query.enabled || query.data?.state === "READY") return children;
  const status = query.data;
  const needsHelp = status?.state === "ATTENTION";
  return (
    <section className="mx-auto max-w-lg space-y-4 rounded-xl border border-border bg-surface p-6" aria-busy={query.isFetching}>
      <div className="space-y-2" role="status" aria-live="polite">
        <h1 className="text-lg font-semibold">
          {query.isError ? "Status penyimpanan belum terbaca" : needsHelp ? "Penyiapan folder perlu diperiksa" : "Menyiapkan folder project"}
        </h1>
        <p className="text-sm text-text-secondary">
          {query.isError ? "Koneksi pemeriksaan terputus. Cek lagi untuk melanjutkan pada project yang sama." : needsHelp
            ? "Project sudah tersimpan. Hubungi pengelola untuk memeriksa penyiapan folder, lalu cek lagi."
            : status ? `${status.projectName} sudah tersimpan. Tunggu sampai seluruh folder siap.` : "Memeriksa kesiapan seluruh folder project…"}
        </p>
        {status && <p className="text-sm font-medium">{status.readyCount}/{status.totalCount} folder siap</p>}
        {status && <progress className="h-2 w-full" max={status.totalCount} value={status.readyCount} aria-label="Folder project siap" />}
        {status?.retrying && <p className="text-sm text-text-secondary">Penyiapan sedang dicoba ulang secara otomatis.</p>}
        {status?.takingLonger && !needsHelp && <p className="text-sm text-text-secondary">Penyiapan lebih lama dari biasanya. Anda boleh kembali; pemeriksaan dilanjutkan saat project ini dibuka lagi.</p>}
      </div>
      {!query.isError && !needsHelp && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
      <div className="flex flex-wrap gap-3">
        {(query.isError || needsHelp) && <Button disabled={query.isFetching} onClick={() => query.refetch()}>Cek lagi</Button>}
        <Link className="inline-flex min-h-11 items-center rounded-lg border border-border px-3 text-sm" href="/office/projects">Kembali ke daftar project</Link>
      </div>
    </section>
  );
}
