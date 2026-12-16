"use client";
import type { ComponentProps } from "react";
import { ReportSuccessOverlay as SharedReportSuccessOverlay } from "@/shared/components/reports/ReportSuccessOverlay";
export function ReportSuccessOverlay(props: ComponentProps<typeof SharedReportSuccessOverlay>) {
  return <SharedReportSuccessOverlay {...props} className="supervisor-ui spv-success-overlay" />;
}
