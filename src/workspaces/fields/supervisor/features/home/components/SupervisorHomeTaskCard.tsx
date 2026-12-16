"use client";

import Link from "next/link";
import { ArrowRight, CircleAlert, ThumbsUp } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/cn";
import type { SupervisorAreaTaskStatus } from "@/workspaces/fields/supervisor/features/reports/types/report-obligation.types";

type TaskCardProps = {
  areas: SupervisorAreaTaskStatus[] | undefined;
  loading: boolean;
  failed: boolean;
  retry: () => void;
};

function TaskMessage(areas: SupervisorAreaTaskStatus[]) {
  if (areas.length === 0) {
    return {
      title: "Belum ada project aktif",
      description: "Project dengan area tugas aktif akan muncul di sini.",
    };
  }
  if (areas.some((area) => area.pendingDates.length > 0)) {
    return {
      title: "Ada laporan yang perlu diisi",
      description: "Silakan isi laporan untuk project yang sedang Anda tangani.",
    };
  }
  if (areas.every((area) => area.isTodayRestDay)) {
    return {
      title: "Tidak ada laporan yang perlu diisi",
      description: "Terima kasih. Hari ini jadwal istirahat rutin.",
    };
  }
  if (areas.every((area) => area.isTodaySubmitted || area.isTodayRestDay)) {
    return {
      title: "Tidak ada laporan lagi yang perlu diisi",
      description: "Terima kasih, laporan hari ini sudah lengkap. Semoga pekerjaan Anda selalu lancar.",
    };
  }
  return {
    title: "Tidak ada laporan lagi yang perlu diisi",
    description: "Terima kasih, saat ini tidak ada laporan yang menunggu.",
  };
}

function TaskCardContent({ areas }: { areas: SupervisorAreaTaskStatus[] | undefined }) {
  const message = TaskMessage(areas ?? []);
  const hasOpenTasks = (areas ?? []).some((area) => area.pendingDates.length > 0);
  const shouldReduceMotion = useReducedMotion();
  const StatusIcon = hasOpenTasks ? CircleAlert : ThumbsUp;
  return (
    <Card className="gap-0 overflow-hidden spv-radius-card border border-[var(--project-border)] bg-[var(--project-surface)] py-0 shadow-[var(--project-card-shadow)]">
      <CardContent className="space-y-5 p-6">
        <div className="flex items-start gap-3">
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={hasOpenTasks && !shouldReduceMotion ? { opacity: [1, 0.55, 1] } : { opacity: 1 }}
            transition={{ duration: 2.4, ease: "easeInOut", repeat: hasOpenTasks && !shouldReduceMotion ? Infinity : 0, repeatDelay: 1.4 }}
            className="mt-1 flex size-12 shrink-0 items-center justify-center spv-radius-pill bg-[var(--spv-status-warning-bg)] text-[var(--spv-project-accent)]"
          >
            <StatusIcon className="size-6" strokeWidth={2} />
          </motion.span>
          <div className="min-w-0 space-y-2 pt-1">
            <CardTitle className="spv-text-heading font-bold text-[var(--project-text-heading)]">{message.title}</CardTitle>
            <CardDescription className="spv-text-body text-[var(--project-text-body)]">{message.description}</CardDescription>
          </div>
        </div>
        {hasOpenTasks && (
          <Link href="/fields/supervisor/reports" className={cn(buttonVariants(), "spv-touch w-full gap-2 spv-radius-control bg-[var(--project-action)] px-4 spv-text-body font-semibold text-white hover:bg-[var(--project-action-hover)]")}>
            Isi Laporan Sekarang <ArrowRight className="size-5" />
          </Link>
        )}
      </CardContent>
    </Card>
  );
}

export function SupervisorHomeTaskCard({ areas, loading, failed, retry }: TaskCardProps) {
  if (loading) return <Skeleton className="h-56 w-full spv-radius-card bg-[var(--project-skeleton)]" aria-label="Memuat status laporan" />;
  if (failed) {
    return (
      <Card className="gap-0 spv-radius-card border border-[var(--project-border)] bg-[var(--project-surface)] py-0 shadow-[var(--project-card-shadow)]">
        <CardContent className="space-y-4 p-6 text-center">
          <p className="font-semibold text-[var(--project-text-heading)]">Ringkasan tugas belum dapat dimuat.</p>
          <Button type="button" onClick={retry} className="spv-touch w-full bg-[var(--project-action)] text-white hover:bg-[var(--project-action-hover)]">Coba lagi</Button>
        </CardContent>
      </Card>
    );
  }
  return <TaskCardContent areas={areas} />;
}
