"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useProjectStorageStatus } from "../hooks/project-storage.hooks";
import type { ProjectStorageStatus } from "../types/project-storage.types";

const problemMessages: Record<NonNullable<ProjectStorageStatus["problem"]>, string> = {
  FOLDER_UNAVAILABLE: "Folder penyimpanan tidak tersedia atau perlu dipulihkan. Hubungi pengelola.",
  DRIVE_AUTH: "Akses akun penyimpanan perlu diperiksa pengelola.",
  DRIVE_ACCESS: "Izin akses folder penyimpanan perlu diperiksa pengelola.",
  DRIVE_TEMPORARY: "Layanan penyimpanan sedang mengalami gangguan sementara.",
  STORAGE_CHECK_REQUIRED: "Konfigurasi penyimpanan perlu diperiksa pengelola.",
};

function preparationMessage(status: ProjectStorageStatus | undefined) {
  if (status?.jobStatus === "PENDING") return {
    title: "Penyiapan folder masih dalam antrean",
    description: `${status.projectName} sudah tersimpan. Pekerjaan penyiapan belum mulai diproses.`,
  };
  if (status?.jobStatus === "RETRY_WAIT") return {
    title: "Menunggu percobaan ulang",
    description: `${status.projectName} sudah tersimpan. Penyiapan akan dicoba ulang sesuai jadwal.`,
  };
  return {
    title: "Menyiapkan folder project",
    description: status?.jobStatus === "RUNNING"
      ? `${status.projectName} sudah tersimpan. Proses penyiapan folder sedang berjalan.`
      : status ? `${status.projectName} sudah tersimpan. Tunggu sampai seluruh folder siap.` : "Memeriksa kesiapan seluruh folder project…",
  };
}

function retryTime(value: string | null | undefined) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: "short",
  }).format(date);
}

export function ProjectStorageGate({ projectId, children }: { projectId: string; children: ReactNode }) {
  const query = useProjectStorageStatus(projectId);
  if (!query.enabled || query.data?.state === "READY") return children;
  const status = query.data;
  const needsHelp = status?.state === "ATTENTION";
  const message = preparationMessage(status);
  const nextRetry = status?.jobStatus === "RETRY_WAIT" ? retryTime(status.nextRetryAt) : null;
  return (
    <section className="mx-auto max-w-lg space-y-4 rounded-xl border border-border bg-surface p-6" aria-busy={query.isFetching}>
      <div className="space-y-2" role="status" aria-live="polite">
        <h1 className="text-lg font-semibold">
          {query.isError ? "Status penyimpanan belum terbaca" : needsHelp ? "Penyiapan folder perlu diperiksa" : message.title}
        </h1>
        <p className="text-sm text-text-secondary">
          {query.isError ? "Koneksi pemeriksaan terputus. Cek lagi untuk melanjutkan pada project yang sama." : needsHelp
            ? "Project sudah tersimpan. Hubungi pengelola untuk memeriksa penyiapan folder, lalu cek lagi."
            : message.description}
        </p>
        {status && <p className="text-sm font-medium">{status.readyCount}/{status.totalCount} folder siap</p>}
        {status && <progress className="h-2 w-full" max={status.totalCount} value={status.readyCount} aria-label="Folder project siap" />}
        {status?.retrying && <p className="text-sm text-text-secondary">Penyiapan sedang dicoba ulang secara otomatis.</p>}
        {status?.problem && !query.isError && <p className="text-sm text-text-secondary">{problemMessages[status.problem]}</p>}
        {status?.attemptCount !== undefined && status.attemptCount > 0 && !query.isError && <p className="text-sm text-text-secondary">Percobaan penyiapan: {status.attemptCount}.</p>}
        {nextRetry && !query.isError && <p className="text-sm text-text-secondary">Percobaan berikutnya: <time dateTime={status?.nextRetryAt ?? undefined}>{nextRetry}</time>.</p>}
        {status?.takingLonger && !needsHelp && <p className="text-sm text-text-secondary">{status.jobStatus === "PENDING"
          ? "Antrean belum mulai diproses lebih lama dari biasanya. Minta pengelola memeriksa layanan penyiapan folder."
          : "Penyiapan lebih lama dari biasanya. Anda boleh kembali; pemeriksaan dilanjutkan saat project ini dibuka lagi."}</p>}
      </div>
      {!query.isError && !needsHelp && status?.jobStatus !== "RETRY_WAIT" && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
      <div className="flex flex-wrap gap-3">
        {(query.isError || needsHelp) && <Button disabled={query.isFetching} onClick={() => query.refetch()}>Cek lagi</Button>}
        <Link className="inline-flex min-h-11 items-center rounded-lg border border-border px-3 text-sm" href="/office/projects">Kembali ke daftar project</Link>
      </div>
    </section>
  );
}
