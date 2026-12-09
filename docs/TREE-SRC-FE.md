# Tree dan indeks source FE aktif

Snapshot 9 Desember 2026, branch `fix/upload-report-hardening`. Daftar mencakup seluruh file source yang dilacak dan file baru yang disertakan pada commit ini (git ls-files cached/others exclude-standard src), tanpa node_modules, .next atau output lokal. Versi sebelum refactor tetap di [history/TREE-SRC-FE-2026-12-07.md](history/TREE-SRC-FE-2026-12-07.md).

Alur data: page → komponen → hook → API fitur → core HTTP client → BE. Parent folder bertanda kurung adalah route group, bukan segmen URL. Lihat [arsitektur FE](ARSITEKTUR-FE.md), [kontrak UI](06-ui-design.md), dan [implementasi unggah/laporan](IMPLEMENTASI-PERBAIKAN-UPLOAD-DAN-LAPORAN-2026-12-09.md).

## Pohon source dalam commit

```text
└── src/
    ├── app/
    │   ├── (auth)/
    │   │   ├── login/
    │   │   │   └── page.tsx
    │   │   └── layout.tsx
    │   ├── (fields)/
    │   │   └── fields/
    │   │       ├── site-manager/
    │   │       │   ├── finance/
    │   │       │   │   └── page.tsx
    │   │       │   ├── history/
    │   │       │   │   └── page.tsx
    │   │       │   ├── home/
    │   │       │   │   └── page.tsx
    │   │       │   ├── projects/
    │   │       │   │   ├── [projectId]/
    │   │       │   │   │   └── page.tsx
    │   │       │   │   └── page.tsx
    │   │       │   ├── reports/
    │   │       │   │   ├── [reportId]/
    │   │       │   │   │   └── page.tsx
    │   │       │   │   ├── new/
    │   │       │   │   │   └── page.tsx
    │   │       │   │   └── page.tsx
    │   │       │   ├── supervisor-reports/
    │   │       │   │   ├── [reportId]/
    │   │       │   │   │   └── page.tsx
    │   │       │   │   └── page.tsx
    │   │       │   ├── layout.tsx
    │   │       │   ├── loading.tsx
    │   │       │   └── page.tsx
    │   │       └── supervisor/
    │   │           ├── finance/
    │   │           │   └── page.tsx
    │   │           ├── history/
    │   │           │   └── page.tsx
    │   │           ├── home/
    │   │           │   └── page.tsx
    │   │           ├── projects/
    │   │           │   ├── [projectId]/
    │   │           │   │   ├── comms/
    │   │           │   │   │   └── page.tsx
    │   │           │   │   ├── drawings/
    │   │           │   │   │   └── page.tsx
    │   │           │   │   └── page.tsx
    │   │           │   └── page.tsx
    │   │           ├── reports/
    │   │           │   ├── [reportId]/
    │   │           │   │   └── page.tsx
    │   │           │   ├── new/
    │   │           │   │   └── page.tsx
    │   │           │   └── page.tsx
    │   │           ├── layout.tsx
    │   │           ├── loading.tsx
    │   │           └── page.tsx
    │   ├── (office)/
    │   │   ├── office/
    │   │   │   ├── archive/
    │   │   │   │   └── page.tsx
    │   │   │   ├── dashboard/
    │   │   │   │   └── page.tsx
    │   │   │   ├── finance/
    │   │   │   │   └── page.tsx
    │   │   │   ├── hr/
    │   │   │   │   ├── agent/
    │   │   │   │   │   └── payment/
    │   │   │   │   │       └── page.tsx
    │   │   │   │   └── freelance/
    │   │   │   │       └── payment/
    │   │   │   │           └── page.tsx
    │   │   │   ├── members/
    │   │   │   │   └── page.tsx
    │   │   │   ├── projects/
    │   │   │   │   ├── [projectId]/
    │   │   │   │   │   ├── comms/
    │   │   │   │   │   │   ├── in/
    │   │   │   │   │   │   │   └── page.tsx
    │   │   │   │   │   │   └── out/
    │   │   │   │   │   │       └── page.tsx
    │   │   │   │   │   ├── document-in/
    │   │   │   │   │   │   └── reports/
    │   │   │   │   │   │       ├── daily/
    │   │   │   │   │   │       │   └── page.tsx
    │   │   │   │   │   │       └── monthly/
    │   │   │   │   │   │           └── page.tsx
    │   │   │   │   │   ├── document-out/
    │   │   │   │   │   │   └── page.tsx
    │   │   │   │   │   ├── drawings/
    │   │   │   │   │   │   └── page.tsx
    │   │   │   │   │   └── page.tsx
    │   │   │   │   └── page.tsx
    │   │   │   ├── reports/
    │   │   │   │   ├── [reportId]/
    │   │   │   │   │   └── page.tsx
    │   │   │   │   └── page.tsx
    │   │   │   ├── site-manager-reports/
    │   │   │   │   ├── [reportId]/
    │   │   │   │   │   └── page.tsx
    │   │   │   │   └── page.tsx
    │   │   │   └── page.tsx
    │   │   ├── layout.tsx
    │   │   └── loading.tsx
    │   ├── __tests__/
    │   │   └── surface-routing.test.mts
    │   ├── auth/
    │   │   ├── AuthBootstrap.tsx
    │   │   └── AuthBootstrapFallback.tsx
    │   ├── navigation/
    │   │   └── workspace-nav.config.ts
    │   ├── favicon.ico
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx
    ├── core/
    │   ├── api/
    │   │   ├── __tests__/
    │   │   │   ├── stored-file-cache.test.mts
    │   │   │   └── upload-client.test.mts
    │   │   ├── api-error.ts
    │   │   ├── api-surface.ts
    │   │   ├── file-cache.ts
    │   │   ├── file.api.ts
    │   │   ├── http-client.ts
    │   │   ├── query-keys.ts
    │   │   ├── upload.api.ts
    │   │   └── upload.types.ts
    │   ├── auth/
    │   │   ├── __tests__/
    │   │   │   └── auth-foundation.test.mts
    │   │   ├── auth-lifecycle.ts
    │   │   ├── auth.api.ts
    │   │   ├── auth.hooks.ts
    │   │   ├── auth.store.ts
    │   │   ├── auth.validation.ts
    │   │   └── role.ts
    │   ├── config/
    │   │   └── motion.config.ts
    │   └── types/
    │       ├── api.types.ts
    │       └── auth.types.ts
    ├── shared/
    │   ├── components/
    │   │   ├── auth/
    │   │   │   ├── ArchiStudioMark.tsx
    │   │   │   ├── AuthCardShell.tsx
    │   │   │   ├── LoginFormCard.tsx
    │   │   │   ├── LoginSplashLayer.tsx
    │   │   │   └── LoginSplashOverlay.tsx
    │   │   ├── files/
    │   │   │   ├── ImageDocumentCanvas.tsx
    │   │   │   ├── PdfDocumentCanvas.tsx
    │   │   │   ├── ProjectFileCard.tsx
    │   │   │   ├── ProjectFilePreviewDialog.tsx
    │   │   │   ├── StoredFileImage.tsx
    │   │   │   ├── project-file.types.ts
    │   │   │   ├── project-file.utils.ts
    │   │   │   └── use-stored-file-url.ts
    │   │   └── ui/
    │   │       ├── AsyncStateView.tsx
    │   │       ├── EmptyState.tsx
    │   │       ├── ErrorState.tsx
    │   │       ├── ModalContextStrip.tsx
    │   │       ├── PageHeader.tsx
    │   │       ├── PageInfoDialog.tsx
    │   │       ├── PaginationPageSizeSelect.tsx
    │   │       ├── PasswordInput.tsx
    │   │       ├── SegmentedControl.tsx
    │   │       ├── ServerDataTable.tsx
    │   │       ├── ServerPagination.tsx
    │   │       ├── StatusBadge.tsx
    │   │       ├── StatusIndicator.tsx
    │   │       ├── UnderlineTabsNav.tsx
    │   │       ├── badge.tsx
    │   │       ├── button-group.tsx
    │   │       ├── button.tsx
    │   │       ├── card.tsx
    │   │       ├── combobox.tsx
    │   │       ├── dialog.tsx
    │   │       ├── input-group.tsx
    │   │       ├── input.tsx
    │   │       ├── label.tsx
    │   │       ├── pagination.tsx
    │   │       ├── select.tsx
    │   │       ├── sheet.tsx
    │   │       ├── sidebar-context.tsx
    │   │       ├── sidebar.tsx
    │   │       ├── skeleton.tsx
    │   │       ├── sonner.tsx
    │   │       ├── table.tsx
    │   │       ├── tabs.tsx
    │   │       └── textarea.tsx
    │   ├── hooks/
    │   │   └── use-debounced-value.ts
    │   ├── lib/
    │   │   ├── cn.ts
    │   │   ├── comms-role.ts
    │   │   ├── download.ts
    │   │   └── formatters.ts
    │   └── providers/
    │       └── AppProviders.tsx
    └── workspaces/
        ├── fields/
        │   ├── site-manager/
        │   │   ├── features/
        │   │   │   ├── finance/
        │   │   │   │   ├── api/
        │   │   │   │   │   └── expense.api.ts
        │   │   │   │   ├── hooks/
        │   │   │   │   │   └── expense.hooks.ts
        │   │   │   │   ├── types/
        │   │   │   │   │   └── expense.types.ts
        │   │   │   │   ├── ExpenseCategories.tsx
        │   │   │   │   ├── ExpenseSummaryAndHistory.tsx
        │   │   │   │   └── SiteManagerFinancePage.tsx
        │   │   │   ├── home/
        │   │   │   │   ├── api/
        │   │   │   │   │   └── site-manager-bootstrap.api.ts
        │   │   │   │   ├── components/
        │   │   │   │   │   └── SiteManagerHomeContent.tsx
        │   │   │   │   ├── hooks/
        │   │   │   │   │   └── use-site-manager-bootstrap.ts
        │   │   │   │   └── types/
        │   │   │   │       └── site-manager-bootstrap.types.ts
        │   │   │   ├── projects/
        │   │   │   │   ├── components/
        │   │   │   │   │   ├── SiteManagerProjectDetailContent.tsx
        │   │   │   │   │   └── SiteManagerProjectList.tsx
        │   │   │   │   └── types/
        │   │   │   │       └── sm-project.types.ts
        │   │   │   ├── reports/
        │   │   │   │   ├── api/
        │   │   │   │   │   └── site-manager-report.api.ts
        │   │   │   │   ├── components/
        │   │   │   │   │   ├── SiteManagerObligationList.tsx
        │   │   │   │   │   ├── SiteManagerReportDetail.tsx
        │   │   │   │   │   ├── SiteManagerReportForm.tsx
        │   │   │   │   │   └── SiteManagerReportHistory.tsx
        │   │   │   │   ├── hooks/
        │   │   │   │   │   └── site-manager-report.hooks.ts
        │   │   │   │   └── types/
        │   │   │   │       └── site-manager-report.types.ts
        │   │   │   └── supervisor-reports/
        │   │   │       ├── api/
        │   │   │       │   └── sm-supervisor-report.api.ts
        │   │   │       ├── components/
        │   │   │       │   ├── SiteManagerSupervisorReportDetail.tsx
        │   │   │       │   └── SupervisorReportList.tsx
        │   │   │       ├── hooks/
        │   │   │       │   └── sm-supervisor-report.hooks.ts
        │   │   │       └── types/
        │   │   │           └── sm-supervisor-report.types.ts
        │   │   └── shell/
        │   │       ├── SiteManagerAppShell.tsx
        │   │       ├── SiteManagerBottomNavigation.tsx
        │   │       └── SiteManagerRouteLoading.tsx
        │   └── supervisor/
        │       ├── features/
        │       │   ├── finance/
        │       │   │   ├── api/
        │       │   │   │   ├── expense.api.ts
        │       │   │   │   └── supervisor-bootstrap.api.ts
        │       │   │   ├── components/
        │       │   │   │   ├── ExpenseFormCard.tsx
        │       │   │   │   ├── ExpenseSummaryAndHistory.tsx
        │       │   │   │   └── SupervisorFinancePage.tsx
        │       │   │   ├── hooks/
        │       │   │   │   ├── expense.hooks.ts
        │       │   │   │   └── supervisor-bootstrap.hooks.ts
        │       │   │   └── types/
        │       │   │       ├── expense.types.ts
        │       │   │       └── supervisor-bootstrap.types.ts
        │       │   ├── home/
        │       │   │   ├── api/
        │       │   │   │   └── supervisor-home.api.ts
        │       │   │   ├── components/
        │       │   │   │   ├── SupervisorHomeBootstrapSkeleton.tsx
        │       │   │   │   ├── SupervisorHomeContent.tsx
        │       │   │   │   ├── SupervisorHomeReportList.tsx
        │       │   │   │   ├── SupervisorHomeTaskCard.tsx
        │       │   │   │   └── SupervisorHomeWeeklyAnalysis.tsx
        │       │   │   └── hooks/
        │       │   │       └── use-supervisor-home.ts
        │       │   ├── projects/
        │       │   │   ├── api/
        │       │   │   │   ├── area.api.ts
        │       │   │   │   ├── comms.api.ts
        │       │   │   │   ├── drawing.api.ts
        │       │   │   │   └── project.api.ts
        │       │   │   ├── components/
        │       │   │   │   ├── SupervisorCommsList.tsx
        │       │   │   │   ├── SupervisorDrawingList.tsx
        │       │   │   │   ├── SupervisorProjectContent.tsx
        │       │   │   │   ├── SupervisorProjectDetail.tsx
        │       │   │   │   ├── SupervisorProjectDetailContent.tsx
        │       │   │   │   ├── SupervisorProjectEmptyIllustration.tsx
        │       │   │   │   └── SupervisorProjectList.tsx
        │       │   │   ├── hooks/
        │       │   │   │   ├── area.hooks.ts
        │       │   │   │   ├── comms.hooks.ts
        │       │   │   │   ├── drawing.hooks.ts
        │       │   │   │   └── project.hooks.ts
        │       │   │   ├── types/
        │       │   │   │   ├── area.types.ts
        │       │   │   │   ├── comms.types.ts
        │       │   │   │   ├── drawing.types.ts
        │       │   │   │   └── project.types.ts
        │       │   │   └── utils/
        │       │   │       └── project-status.ts
        │       │   └── reports/
        │       │       ├── __tests__/
        │       │       │   ├── auth-lifecycle.test.mts
        │       │       │   ├── daily-report-submission.test.mts
        │       │       │   ├── photo-upload-queue.test.mts
        │       │       │   └── report-photo-exif.test.mts
        │       │       ├── api/
        │       │       │   ├── report-obligation.api.ts
        │       │       │   └── supervisor-report.api.ts
        │       │       ├── components/
        │       │       │   ├── detail/
        │       │       │   │   ├── ReportDetailIdentity.tsx
        │       │       │   │   ├── ReportDetailSectionCard.tsx
        │       │       │   │   ├── ReportDetailSkeleton.tsx
        │       │       │   │   ├── ReportNarrativeCards.tsx
        │       │       │   │   ├── ReportPhotoPreviewDialog.tsx
        │       │       │   │   ├── ReportSummaryCard.tsx
        │       │       │   │   ├── SupervisorReportDetailContent.tsx
        │       │       │   │   ├── SupervisorReportDetailView.tsx
        │       │       │   │   └── SupervisorReportPhotoGallery.tsx
        │       │       │   ├── editor/
        │       │       │   │   ├── NewReportInformation.tsx
        │       │       │   │   ├── NoWorkReportFields.tsx
        │       │       │   │   ├── PhotoUploadQueue.tsx
        │       │       │   │   ├── ReportConfirmations.tsx
        │       │       │   │   ├── ReportFooter.tsx
        │       │       │   │   ├── ReportReview.tsx
        │       │       │   │   ├── ReportStepIndicator.tsx
        │       │       │   │   ├── ReportSuccessOverlay.tsx
        │       │       │   │   ├── ReportTypeSwitch.tsx
        │       │       │   │   ├── ReportUploadExitDialog.tsx
        │       │       │   │   ├── SubmissionScreen.tsx
        │       │       │   │   ├── SupervisorDailyReportEditor.tsx
        │       │       │   │   ├── SupervisorDailyReportFormShell.tsx
        │       │       │   │   └── WorkReportFields.tsx
        │       │       │   ├── history/
        │       │       │   │   ├── SupervisorHistoryContent.tsx
        │       │       │   │   ├── SupervisorHistoryControls.tsx
        │       │       │   │   ├── SupervisorHistoryFilterSheet.tsx
        │       │       │   │   ├── SupervisorHistoryReportList.tsx
        │       │       │   │   ├── SupervisorHistoryResults.tsx
        │       │       │   │   ├── SupervisorReportCard.tsx
        │       │       │   │   ├── supervisor-history-date.utils.ts
        │       │       │   │   └── supervisor-history.types.ts
        │       │       │   └── obligations/
        │       │       │       ├── ReportObligationCard.tsx
        │       │       │       └── SupervisorReportObligationsContent.tsx
        │       │       ├── hooks/
        │       │       │   ├── use-photo-upload-queue.ts
        │       │       │   ├── use-report-draft.ts
        │       │       │   ├── use-report-exit-protection.ts
        │       │       │   ├── use-report-obligations.ts
        │       │       │   └── use-supervisor-reports.ts
        │       │       ├── lib/
        │       │       │   ├── photo-exif.ts
        │       │       │   ├── report-form-flow.ts
        │       │       │   ├── report-photo-queue.ts
        │       │       │   └── supervisor-report-session.ts
        │       │       ├── schemas/
        │       │       │   ├── photo-queue.schema.ts
        │       │       │   └── report.schema.ts
        │       │       └── types/
        │       │           ├── photo-queue.types.ts
        │       │           ├── report-obligation.types.ts
        │       │           └── report.types.ts
        │       └── shell/
        │           ├── SupervisorAppShell.tsx
        │           ├── SupervisorBottomNavigation.tsx
        │           ├── SupervisorMainMenu.tsx
        │           ├── SupervisorPageLayout.tsx
        │           ├── SupervisorRouteLoading.tsx
        │           └── supervisor-nav.config.ts
        └── office/
            ├── features/
            │   ├── agent-payments/
            │   │   ├── __tests__/
            │   │   │   └── paket-b-office-and-agent.test.mts
            │   │   ├── api/
            │   │   │   └── agent-payment.api.ts
            │   │   ├── components/
            │   │   │   ├── AgentContractFormModal.tsx
            │   │   │   ├── AgentInstallmentFormModal.tsx
            │   │   │   ├── AgentInstallmentList.tsx
            │   │   │   ├── AgentInstallmentRow.tsx
            │   │   │   ├── AgentListPanel.tsx
            │   │   │   ├── AgentOwnerNotesPanel.tsx
            │   │   │   ├── AgentPaymentWorkspace.tsx
            │   │   │   ├── AgentSummaryCards.tsx
            │   │   │   └── AgentVoidPaymentDialog.tsx
            │   │   ├── hooks/
            │   │   │   └── agent-payment.hooks.ts
            │   │   ├── schemas/
            │   │   │   └── agent-payment.validation.ts
            │   │   └── types/
            │   │       └── agent-payment.types.ts
            │   ├── daily-reports/
            │   │   ├── __tests__/
            │   │   │   └── period-pdf-export.test.mts
            │   │   ├── api/
            │   │   │   ├── pdf-export.api.ts
            │   │   │   └── report.api.ts
            │   │   ├── components/
            │   │   │   ├── MonthYearSelect.tsx
            │   │   │   ├── OfficeReportFilters.tsx
            │   │   │   ├── OfficeReportListContent.tsx
            │   │   │   ├── OfficeReportTable.tsx
            │   │   │   ├── PeriodPdfExportContent.tsx
            │   │   │   ├── PeriodPdfSummaryCard.tsx
            │   │   │   ├── PeriodReportPreviewPanel.tsx
            │   │   │   ├── ReportDetailContent.tsx
            │   │   │   ├── ReportDetailView.tsx
            │   │   │   ├── ReportFilterControls.tsx
            │   │   │   ├── ReportPdfExportControl.tsx
            │   │   │   ├── ReportPhotoGallery.tsx
            │   │   │   └── SingleReportPdfButton.tsx
            │   │   ├── hooks/
            │   │   │   └── report.hooks.ts
            │   │   ├── lib/
            │   │   │   └── office-report-query.ts
            │   │   └── types/
            │   │       └── report.types.ts
            │   ├── dashboard/
            │   │   ├── __tests__/
            │   │   │   └── dashboard-and-pdf.test.mts
            │   │   ├── api/
            │   │   │   ├── dashboard.api.ts
            │   │   │   └── owner-maintenance.api.ts
            │   │   ├── components/
            │   │   │   ├── DashboardAreaMobileList.tsx
            │   │   │   ├── DashboardAreaTable.tsx
            │   │   │   ├── DashboardContent.tsx
            │   │   │   ├── DashboardFilterBar.tsx
            │   │   │   ├── DashboardInfoDialog.tsx
            │   │   │   ├── DashboardKpiCards.tsx
            │   │   │   ├── DashboardPanelToolbars.tsx
            │   │   │   ├── DashboardSystemOverviewPanel.tsx
            │   │   │   ├── DashboardSystemStatusBanner.tsx
            │   │   │   ├── PdfExportDialog.tsx
            │   │   │   ├── PdfExportReadinessPanel.tsx
            │   │   │   └── SupervisorLatenessTable.tsx
            │   │   ├── hooks/
            │   │   │   ├── dashboard.hooks.ts
            │   │   │   └── use-owner-maintenance.ts
            │   │   ├── schemas/
            │   │   │   └── dashboard.validation.ts
            │   │   └── types/
            │   │       └── dashboard.types.ts
            │   ├── finance/
            │   │   ├── api/
            │   │   │   └── office-finance.api.ts
            │   │   ├── components/
            │   │   │   └── OfficeFinanceContent.tsx
            │   │   ├── hooks/
            │   │   │   └── office-finance.hooks.ts
            │   │   └── types/
            │   │       └── expense.types.ts
            │   ├── freelance-payments/
            │   │   ├── __tests__/
            │   │   │   └── payment-management.test.mts
            │   │   ├── api/
            │   │   │   └── payment.api.ts
            │   │   ├── components/
            │   │   │   ├── PaymentPayeeFormModal.tsx
            │   │   │   ├── PaymentPayeeList.tsx
            │   │   │   ├── PaymentProofField.tsx
            │   │   │   ├── PaymentRecordFormModal.tsx
            │   │   │   ├── PaymentRecordList.tsx
            │   │   │   ├── PaymentRecordRows.tsx
            │   │   │   ├── PaymentSummaryCards.tsx
            │   │   │   └── PaymentWorkspaceContent.tsx
            │   │   ├── hooks/
            │   │   │   └── payment.hooks.ts
            │   │   ├── schemas/
            │   │   │   └── payment.validation.ts
            │   │   └── types/
            │   │       └── payment.types.ts
            │   ├── members/
            │   │   ├── __tests__/
            │   │   │   └── user-member.test.mts
            │   │   ├── api/
            │   │   │   └── user.api.ts
            │   │   ├── components/
            │   │   │   ├── ConfirmToggleStatusDialog.tsx
            │   │   │   ├── MemberContent.tsx
            │   │   │   ├── MemberFilters.tsx
            │   │   │   ├── MemberFormModal.tsx
            │   │   │   ├── MemberMobileCard.tsx
            │   │   │   ├── MemberTable.tsx
            │   │   │   └── ResetPasswordModal.tsx
            │   │   ├── hooks/
            │   │   │   └── user.hooks.ts
            │   │   ├── schemas/
            │   │   │   └── user.validation.ts
            │   │   └── types/
            │   │       └── user.types.ts
            │   ├── projects/
            │   │   ├── __tests__/
            │   │   │   ├── area-assignment-options.test.mts
            │   │   │   ├── area-management.test.mts
            │   │   │   ├── comms-management.test.mts
            │   │   │   ├── drawing-and-document.test.mts
            │   │   │   ├── project-archive.test.mts
            │   │   │   └── project-management.test.mts
            │   │   ├── api/
            │   │   │   ├── area.api.ts
            │   │   │   ├── comms.api.ts
            │   │   │   ├── drawing.api.ts
            │   │   │   ├── project-document.api.ts
            │   │   │   └── project.api.ts
            │   │   ├── components/
            │   │   │   ├── comms/
            │   │   │   │   ├── CommsAttachmentField.tsx
            │   │   │   │   ├── CommsContent.tsx
            │   │   │   │   ├── CommsEntryRow.tsx
            │   │   │   │   ├── CommsFiltersBar.tsx
            │   │   │   │   └── CommsFormModal.tsx
            │   │   │   ├── document-out/
            │   │   │   │   ├── ConfirmDeleteDocumentDialog.tsx
            │   │   │   │   ├── DocumentOutContent.tsx
            │   │   │   │   └── DocumentOutList.tsx
            │   │   │   ├── drawing/
            │   │   │   │   ├── ConfirmArchiveDrawingDialog.tsx
            │   │   │   │   ├── DrawingGalleryContent.tsx
            │   │   │   │   └── DrawingPreviewModal.tsx
            │   │   │   ├── ArchiveYearTable.tsx
            │   │   │   ├── AreaCard.tsx
            │   │   │   ├── AreaFormModal.tsx
            │   │   │   ├── AssignSiteManagerModal.tsx
            │   │   │   ├── AssignSupervisorModal.tsx
            │   │   │   ├── AssignmentHistoryDrawer.tsx
            │   │   │   ├── ConfirmArchiveProjectDialog.tsx
            │   │   │   ├── ConfirmCompleteProjectDialog.tsx
            │   │   │   ├── ProjectArchiveContent.tsx
            │   │   │   ├── ProjectDetailContent.tsx
            │   │   │   ├── ProjectDetailHeader.tsx
            │   │   │   ├── ProjectFilters.tsx
            │   │   │   ├── ProjectFormModal.tsx
            │   │   │   ├── ProjectLifecycleDialogs.tsx
            │   │   │   ├── ProjectListContent.tsx
            │   │   │   ├── ProjectMobileCard.tsx
            │   │   │   ├── ProjectScheduleSection.tsx
            │   │   │   ├── ProjectTable.tsx
            │   │   │   ├── RestoreProjectDialog.tsx
            │   │   │   └── RoutineHolidaysField.tsx
            │   │   ├── hooks/
            │   │   │   ├── area.hooks.ts
            │   │   │   ├── comms.hooks.ts
            │   │   │   ├── drawing.hooks.ts
            │   │   │   ├── project-document.hooks.ts
            │   │   │   └── project.hooks.ts
            │   │   ├── schemas/
            │   │   │   ├── area-access.ts
            │   │   │   ├── area.validation.ts
            │   │   │   ├── comms.validation.ts
            │   │   │   ├── drawing.validation.ts
            │   │   │   ├── project-document.validation.ts
            │   │   │   └── project.validation.ts
            │   │   └── types/
            │   │       ├── area.types.ts
            │   │       ├── comms.types.ts
            │   │       ├── drawing.types.ts
            │   │       ├── project-document.types.ts
            │   │       └── project.types.ts
            │   └── site-manager-reports/
            │       ├── api/
            │       │   └── site-manager-report.api.ts
            │       ├── components/
            │       │   ├── OfficeSiteManagerReportDetail.tsx
            │       │   ├── OfficeSiteManagerReportHistory.tsx
            │       │   └── OfficeSiteManagerReportViews.tsx
            │       ├── hooks/
            │       │   └── site-manager-report.hooks.ts
            │       └── types/
            │           └── site-manager-report.types.ts
            ├── policies/
            │   └── office-access.policy.ts
            └── shell/
                ├── __tests__/
                │   ├── floating-add-project.test.mts
                │   └── sidebar-navigation.test.mts
                ├── FloatingAddProjectButton.tsx
                ├── OfficeAppShell.tsx
                ├── OfficeRouteGuard.tsx
                ├── OfficeRouteLoading.tsx
                ├── OfficeSidebar.tsx
                ├── ProjectNavList.tsx
                ├── ProjectNavigation.tsx
                ├── ProjectSwitcher.tsx
                ├── WorkspaceBreadcrumbs.tsx
                ├── floating-add-project.helpers.ts
                ├── office-nav.config.ts
                └── sidebar-nav.store.ts
```

Total file source: **412**.
