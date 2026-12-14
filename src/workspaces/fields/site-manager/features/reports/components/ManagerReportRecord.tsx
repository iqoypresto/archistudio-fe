"use client";

import type { ReactNode } from "react";
import { ManagerBackButton } from "../../../shell/ManagerBackButton";

export function ManagerReportRecord({ children, action, backHref, onBack, backLabel = "Kembali" }: {
  children: ReactNode;
  action?: ReactNode;
  backHref?: string;
  onBack?: () => void;
  backLabel?: string;
}) {
  return <article className="manager-report-record tabular-nums">
    <header className={`manager-home-header manager-sheet-header manager-record-header ${action ? "" : "manager-record-header-back-only"}`}>
      <ManagerBackButton href={backHref} label={backLabel} onClick={onBack} />
      <div className="manager-record-header-title"><h1>Detail Laporan</h1></div>
      {action ?? <span aria-hidden />}
    </header>
    <div className="manager-record-content manager-content-sheet">{children}</div>
  </article>;
}
