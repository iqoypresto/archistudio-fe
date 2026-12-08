# Tree dan indeks source FE aktif

Dibentuk dari `git ls-files src` pada branch dokumentasi, 8 Desember 2026. Daftar ini memuat **semua file source yang terlacak Git**, bukan `node_modules`, `.next`, file lokal, atau snapshot sebelum refactor. Versi lama ada di [history/TREE-SRC-FE-2026-12-07.md](history/TREE-SRC-FE-2026-12-07.md).

## Cara membaca

`src/app` menentukan URL/layout; `src/core` menampung auth dan HTTP; `src/shared` komponen dan helper presentasi; `src/workspaces/office`, `fields/supervisor`, `fields/site-manager` memisahkan fitur. Jalur data: page → komponen → hook → API fitur → `core/api/http-client.ts` → BE. Parent folder bertanda kurung adalah route group dan tidak muncul dalam URL. [ARSITEKTUR-FE.md](ARSITEKTUR-FE.md) menjelaskan dependensi dan [06-ui-design.md](06-ui-design.md) menjelaskan alur per layar.

## Pohon file terlacak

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
    │   │   │   ├── project-file.types.ts
    │   │   │   ├── project-file.utils.ts
    │   │   │   ├── ProjectFileCard.tsx
    │   │   │   ├── ProjectFilePreviewDialog.tsx
    │   │   │   ├── StoredFileImage.tsx
    │   │   │   └── use-stored-file-url.ts
    │   │   └── ui/
    │   │       ├── AsyncStateView.tsx
    │   │       ├── badge.tsx
    │   │       ├── button-group.tsx
    │   │       ├── button.tsx
    │   │       ├── card.tsx
    │   │       ├── combobox.tsx
    │   │       ├── dialog.tsx
    │   │       ├── EmptyState.tsx
    │   │       ├── ErrorState.tsx
    │   │       ├── input-group.tsx
    │   │       ├── input.tsx
    │   │       ├── label.tsx
    │   │       ├── ModalContextStrip.tsx
    │   │       ├── PageHeader.tsx
    │   │       ├── PageInfoDialog.tsx
    │   │       ├── pagination.tsx
    │   │       ├── PaginationPageSizeSelect.tsx
    │   │       ├── PasswordInput.tsx
    │   │       ├── SegmentedControl.tsx
    │   │       ├── select.tsx
    │   │       ├── ServerDataTable.tsx
    │   │       ├── ServerPagination.tsx
    │   │       ├── sheet.tsx
    │   │       ├── sidebar-context.tsx
    │   │       ├── sidebar.tsx
    │   │       ├── skeleton.tsx
    │   │       ├── sonner.tsx
    │   │       ├── StatusBadge.tsx
    │   │       ├── StatusIndicator.tsx
    │   │       ├── table.tsx
    │   │       ├── tabs.tsx
    │   │       ├── textarea.tsx
    │   │       └── UnderlineTabsNav.tsx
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
        │       │       │   │   ├── supervisor-history-date.utils.ts
        │       │       │   │   ├── supervisor-history.types.ts
        │       │       │   │   ├── SupervisorHistoryContent.tsx
        │       │       │   │   ├── SupervisorHistoryControls.tsx
        │       │       │   │   ├── SupervisorHistoryFilterSheet.tsx
        │       │       │   │   ├── SupervisorHistoryReportList.tsx
        │       │       │   │   ├── SupervisorHistoryResults.tsx
        │       │       │   │   └── SupervisorReportCard.tsx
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
        │           ├── supervisor-nav.config.ts
        │           ├── SupervisorAppShell.tsx
        │           ├── SupervisorBottomNavigation.tsx
        │           ├── SupervisorMainMenu.tsx
        │           ├── SupervisorPageLayout.tsx
        │           └── SupervisorRouteLoading.tsx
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
            │   │   │   └── dashboard.api.ts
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
            │   │   │   └── dashboard.hooks.ts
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
            │   │   │   ├── AssignmentHistoryDrawer.tsx
            │   │   │   ├── AssignSiteManagerModal.tsx
            │   │   │   ├── AssignSupervisorModal.tsx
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
                ├── floating-add-project.helpers.ts
                ├── FloatingAddProjectButton.tsx
                ├── office-nav.config.ts
                ├── OfficeAppShell.tsx
                ├── OfficeRouteGuard.tsx
                ├── OfficeRouteLoading.tsx
                ├── OfficeSidebar.tsx
                ├── ProjectNavigation.tsx
                ├── ProjectNavList.tsx
                ├── ProjectSwitcher.tsx
                ├── sidebar-nav.store.ts
                └── WorkspaceBreadcrumbs.tsx
```

## Halaman App Router

| URL | File page.tsx |
| --- | --- |
| `/login` | `src/app/(auth)/login/page.tsx` |
| `/fields/site-manager/finance` | `src/app/(fields)/fields/site-manager/finance/page.tsx` |
| `/fields/site-manager/history` | `src/app/(fields)/fields/site-manager/history/page.tsx` |
| `/fields/site-manager/home` | `src/app/(fields)/fields/site-manager/home/page.tsx` |
| `/fields/site-manager` | `src/app/(fields)/fields/site-manager/page.tsx` |
| `/fields/site-manager/projects/[projectId]` | `src/app/(fields)/fields/site-manager/projects/[projectId]/page.tsx` |
| `/fields/site-manager/projects` | `src/app/(fields)/fields/site-manager/projects/page.tsx` |
| `/fields/site-manager/reports/[reportId]` | `src/app/(fields)/fields/site-manager/reports/[reportId]/page.tsx` |
| `/fields/site-manager/reports/new` | `src/app/(fields)/fields/site-manager/reports/new/page.tsx` |
| `/fields/site-manager/reports` | `src/app/(fields)/fields/site-manager/reports/page.tsx` |
| `/fields/site-manager/supervisor-reports/[reportId]` | `src/app/(fields)/fields/site-manager/supervisor-reports/[reportId]/page.tsx` |
| `/fields/site-manager/supervisor-reports` | `src/app/(fields)/fields/site-manager/supervisor-reports/page.tsx` |
| `/fields/supervisor/finance` | `src/app/(fields)/fields/supervisor/finance/page.tsx` |
| `/fields/supervisor/history` | `src/app/(fields)/fields/supervisor/history/page.tsx` |
| `/fields/supervisor/home` | `src/app/(fields)/fields/supervisor/home/page.tsx` |
| `/fields/supervisor` | `src/app/(fields)/fields/supervisor/page.tsx` |
| `/fields/supervisor/projects/[projectId]/comms` | `src/app/(fields)/fields/supervisor/projects/[projectId]/comms/page.tsx` |
| `/fields/supervisor/projects/[projectId]/drawings` | `src/app/(fields)/fields/supervisor/projects/[projectId]/drawings/page.tsx` |
| `/fields/supervisor/projects/[projectId]` | `src/app/(fields)/fields/supervisor/projects/[projectId]/page.tsx` |
| `/fields/supervisor/projects` | `src/app/(fields)/fields/supervisor/projects/page.tsx` |
| `/fields/supervisor/reports/[reportId]` | `src/app/(fields)/fields/supervisor/reports/[reportId]/page.tsx` |
| `/fields/supervisor/reports/new` | `src/app/(fields)/fields/supervisor/reports/new/page.tsx` |
| `/fields/supervisor/reports` | `src/app/(fields)/fields/supervisor/reports/page.tsx` |
| `/office/archive` | `src/app/(office)/office/archive/page.tsx` |
| `/office/dashboard` | `src/app/(office)/office/dashboard/page.tsx` |
| `/office/finance` | `src/app/(office)/office/finance/page.tsx` |
| `/office/hr/agent/payment` | `src/app/(office)/office/hr/agent/payment/page.tsx` |
| `/office/hr/freelance/payment` | `src/app/(office)/office/hr/freelance/payment/page.tsx` |
| `/office/members` | `src/app/(office)/office/members/page.tsx` |
| `/office` | `src/app/(office)/office/page.tsx` |
| `/office/projects/[projectId]/comms/in` | `src/app/(office)/office/projects/[projectId]/comms/in/page.tsx` |
| `/office/projects/[projectId]/comms/out` | `src/app/(office)/office/projects/[projectId]/comms/out/page.tsx` |
| `/office/projects/[projectId]/document-in/reports/daily` | `src/app/(office)/office/projects/[projectId]/document-in/reports/daily/page.tsx` |
| `/office/projects/[projectId]/document-in/reports/monthly` | `src/app/(office)/office/projects/[projectId]/document-in/reports/monthly/page.tsx` |
| `/office/projects/[projectId]/document-out` | `src/app/(office)/office/projects/[projectId]/document-out/page.tsx` |
| `/office/projects/[projectId]/drawings` | `src/app/(office)/office/projects/[projectId]/drawings/page.tsx` |
| `/office/projects/[projectId]` | `src/app/(office)/office/projects/[projectId]/page.tsx` |
| `/office/projects` | `src/app/(office)/office/projects/page.tsx` |
| `/office/reports/[reportId]` | `src/app/(office)/office/reports/[reportId]/page.tsx` |
| `/office/reports` | `src/app/(office)/office/reports/page.tsx` |
| `/office/site-manager-reports/[reportId]` | `src/app/(office)/office/site-manager-reports/[reportId]/page.tsx` |
| `/office/site-manager-reports` | `src/app/(office)/office/site-manager-reports/page.tsx` |
| `/` | `src/app/page.tsx` |

Jumlah file source terlacak: **407**; halaman App Router: **43**. Jumlah ini berasal dari checkout saat dokumen dibuat; jalankan `git ls-files src` bila branch source berubah.
