"use client";
import type { Dispatch, SetStateAction } from "react";
import type { DailyReportPhotoDto } from "../../types/report.types";
import { SupervisorPhotoViewer } from "@/workspaces/fields/supervisor/components/SupervisorPhotoViewer";
export function ReportPhotoPreviewDialog({ photos, activeIndex, setActiveIndex }: {
  photos: DailyReportPhotoDto[]; activeIndex: number | null; setActiveIndex: Dispatch<SetStateAction<number | null>>;
}) {
  return <SupervisorPhotoViewer photos={photos} activeIndex={activeIndex} onIndexChange={setActiveIndex} />;
}
