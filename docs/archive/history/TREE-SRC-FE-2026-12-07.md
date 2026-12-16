> **Dokumen historis.** Periksa `docs/README.md` dan spesifikasi aktif `00`–`07` sebelum menggunakannya untuk implementasi; path, auth, alur laporan dan status dapat berubah sesudah dokumen ini dibuat.

# Tree dan Rincian File src/ — Frontend ArchiStudio

> Snapshot: 7 Desember 2026
> Cakupan: hanya direktori fe/src/. Daftar dibentuk dari file sumber yang terlacak Git; folder dependency, cache, hasil build, dan file lokal yang diabaikan Git tidak termasuk.

## Cara membaca dokumen

Bagian pertama menunjukkan pohon direktori src/. Bagian berikutnya merinci setiap file yang ada di pohon tersebut: fungsi menurut lapisan/folder, simbol ekspor yang terdeteksi, serta import internal langsung yang membantu menunjukkan hubungan antarfile. Untuk halaman App Router, path relatifnya juga menunjukkan URL; nama dalam tanda kurung adalah route group dan tidak menjadi segmen URL.

## Hubungan utama antar lapisan

~~~text
app/page.tsx atau route page.tsx
  -> components/<surface>/<fitur>
  -> hooks/<fitur>.hooks.ts
  -> lib/api/<fitur>.api.ts
  -> lib/api/axios.ts + api-surface.ts
  -> endpoint Backend /api/v1/office atau /api/v1/field
  -> types/api/<fitur>.types.ts

Form:
components -> lib/validation/<fitur>.validation.ts
  -> hook mutation -> API module -> backend
~~~

- **app/** menghubungkan URL ke komponen fitur. layout.tsx menyiapkan provider, autentikasi, dan shell per surface.
- **components/** menampilkan dan merangkai UI. Folder office, field, dan site-manager berisi layar per peran; project dan ui menyediakan bagian lintas layar.
- **hooks/** menyambungkan UI dengan query/mutation TanStack React Query dan API domain.
- **lib/api/** membungkus request HTTP per domain. axios.ts memasang token, melakukan refresh token bersama, dan membentuk ApiError; api-surface.ts memilih prefix office/field.
- **lib/validation/** memvalidasi input untuk UX di browser. Backend tetap memvalidasi ulang setiap request.
- **types/api/** berisi kontrak TypeScript FE untuk payload dan response; file-file ini tidak dibagikan otomatis dengan BE.
- **stores/** menampung state global ringan. Data server tetap berada di React Query.
- **lib/utils/**, **lib/routing/**, **lib/session/**, dan **lib/motion/** menyediakan helper lintas fitur.

## Route groups dan layout

| Folder route | Fungsi |
| --- | --- |
| app/(auth)/ | Login dan layout autentikasi |
| app/(office)/ | Area Owner/Admin; OfficeAppShell menyediakan sidebar dan navigasi workspace |
| app/(field)/ | Area Supervisor; FieldAppShell menyediakan shell mobile dan bottom navigation |
| app/(site-manager)/ | Area Site Manager dengan shell dan navigasi tersendiri |
| app/(project)/ | Route project kompatibilitas/wildcard |

Alamat halaman dibentuk oleh folder di dalam route group. Contohnya, app/(field)/field/reports/new/page.tsx menjadi /field/reports/new, sedangkan (field) tidak muncul di URL. Detail route lama dan redirect terdapat di file terkait dalam app/ serta components/routing/.

## Pohon direktori lengkap

~~~text
src/
├── app/
│   ├── (auth)/
│   │   ├── layout.tsx
│   │   └── login/
│   │       └── page.tsx
│   ├── (field)/
│   │   ├── field/
│   │   │   ├── finance/
│   │   │   │   └── page.tsx
│   │   │   ├── history/
│   │   │   │   └── page.tsx
│   │   │   ├── home/
│   │   │   │   └── page.tsx
│   │   │   ├── page.tsx
│   │   │   ├── projects/
│   │   │   │   ├── [projectId]/
│   │   │   │   │   ├── comms/
│   │   │   │   │   │   ├── in/
│   │   │   │   │   │   │   └── page.tsx
│   │   │   │   │   │   ├── out/
│   │   │   │   │   │   │   └── page.tsx
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   ├── drawings/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── reports/
│   │   │   │   ├── [reportId]/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── success/
│   │   │   │   │       └── page.tsx
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   └── tasks/
│   │   │       └── page.tsx
│   │   ├── layout.tsx
│   │   └── loading.tsx
│   ├── (office)/
│   │   ├── archive/
│   │   │   └── page.tsx
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── hr/
│   │   │   ├── agent/
│   │   │   │   └── payment/
│   │   │   │       └── page.tsx
│   │   │   └── freelance/
│   │   │       └── payment/
│   │   │           └── page.tsx
│   │   ├── layout.tsx
│   │   ├── loading.tsx
│   │   ├── members/
│   │   │   └── page.tsx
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
│   │   │   ├── page.tsx
│   │   │   ├── projects/
│   │   │   │   ├── [projectId]/
│   │   │   │   │   ├── comms/
│   │   │   │   │   │   ├── in/
│   │   │   │   │   │   │   └── page.tsx
│   │   │   │   │   │   └── out/
│   │   │   │   │   │       └── page.tsx
│   │   │   │   │   ├── document-in/
│   │   │   │   │   │   ├── comms/
│   │   │   │   │   │   │   └── page.tsx
│   │   │   │   │   │   └── reports/
│   │   │   │   │   │       ├── daily/
│   │   │   │   │   │       │   └── page.tsx
│   │   │   │   │   │       └── monthly/
│   │   │   │   │   │           └── page.tsx
│   │   │   │   │   ├── document-out/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   ├── drawings/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   ├── layout.tsx
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── reports/
│   │   │   │   ├── [reportId]/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   └── site-manager-reports/
│   │   │       ├── [reportId]/
│   │   │       │   └── page.tsx
│   │   │       └── page.tsx
│   │   └── reports/
│   │       ├── [reportId]/
│   │       │   └── page.tsx
│   │       └── page.tsx
│   ├── (project)/
│   │   ├── layout.tsx
│   │   ├── loading.tsx
│   │   └── projects/
│   │       ├── [projectId]/
│   │       │   └── [[...segments]]/
│   │       │       └── page.tsx
│   │       └── page.tsx
│   ├── (site-manager)/
│   │   ├── layout.tsx
│   │   └── site-manager/
│   │       ├── finance/
│   │       │   └── page.tsx
│   │       ├── history/
│   │       │   └── page.tsx
│   │       ├── home/
│   │       │   └── page.tsx
│   │       ├── loading.tsx
│   │       ├── page.tsx
│   │       ├── projects/
│   │       │   └── page.tsx
│   │       ├── reports/
│   │       │   ├── [reportId]/
│   │       │   │   └── page.tsx
│   │       │   ├── new/
│   │       │   │   └── page.tsx
│   │       │   └── page.tsx
│   │       └── supervisor-reports/
│   │           ├── [reportId]/
│   │           │   └── page.tsx
│   │           └── page.tsx
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── auth/
│   │   ├── ArchiStudioMark.tsx
│   │   ├── AuthBootstrap.tsx
│   │   ├── AuthBootstrapFallback.tsx
│   │   ├── LoginFormCard.tsx
│   │   ├── LoginSplashLayer.tsx
│   │   └── LoginSplashOverlay.tsx
│   ├── field/
│   │   ├── finance/
│   │   │   ├── ExpenseFormCard.tsx
│   │   │   ├── ExpensePage.tsx
│   │   │   └── ExpenseSummaryAndHistory.tsx
│   │   ├── home/
│   │   │   ├── SupervisorHomeBootstrapSkeleton.tsx
│   │   │   ├── SupervisorHomeContent.tsx
│   │   │   ├── SupervisorHomeQuickActions.tsx
│   │   │   ├── SupervisorHomeReportList.tsx
│   │   │   ├── SupervisorHomeTaskCard.tsx
│   │   │   └── SupervisorHomeWeeklyAnalysis.tsx
│   │   ├── project/
│   │   │   ├── ImageDocumentCanvas.tsx
│   │   │   ├── PdfDocumentCanvas.tsx
│   │   │   ├── ProjectFileCard.tsx
│   │   │   ├── ProjectFilePreviewDialog.tsx
│   │   │   ├── SupervisorProjectContent.tsx
│   │   │   ├── SupervisorProjectDetail.tsx
│   │   │   ├── SupervisorProjectDetailContent.tsx
│   │   │   ├── SupervisorProjectEmptyIllustration.tsx
│   │   │   └── SupervisorProjectList.tsx
│   │   └── report/
│   │       ├── DailyReportEditor.tsx
│   │       ├── DailyReportFormShell.tsx
│   │       ├── field-history-date.utils.ts
│   │       ├── field-history.types.ts
│   │       ├── FieldHistoryContent.tsx
│   │       ├── FieldHistoryControls.tsx
│   │       ├── FieldHistoryFilterSheet.tsx
│   │       ├── FieldHistoryReportList.tsx
│   │       ├── FieldHistoryResults.tsx
│   │       ├── FieldReportCard.tsx
│   │       ├── FieldReportsContent.tsx
│   │       ├── NewReportInformation.tsx
│   │       ├── NoWorkReportFields.tsx
│   │       ├── PhotoUploadQueue.tsx
│   │       ├── ReportConfirmations.tsx
│   │       ├── ReportFooter.tsx
│   │       ├── ReportObligationCard.tsx
│   │       ├── ReportReview.tsx
│   │       ├── ReportStepIndicator.tsx
│   │       ├── ReportSubmitBar.tsx
│   │       ├── ReportSuccessOverlay.tsx
│   │       ├── ReportTypeSwitch.tsx
│   │       ├── ReportUploadExitDialog.tsx
│   │       ├── SubmissionScreen.tsx
│   │       └── WorkReportFields.tsx
│   ├── layout/
│   │   ├── AuthCardShell.tsx
│   │   ├── field-bottom-nav.config.ts
│   │   ├── FieldAppShell.tsx
│   │   ├── FieldBottomNavigation.tsx
│   │   ├── FieldMainPageContent.tsx
│   │   ├── FieldMainPageLayout.tsx
│   │   ├── FieldMainPageTitle.tsx
│   │   ├── FieldPageBackButton.tsx
│   │   ├── FieldPageHeader.tsx
│   │   ├── floating-add-project.helpers.ts
│   │   ├── FloatingAddProjectButton.tsx
│   │   ├── OfficeAppShell.tsx
│   │   ├── OfficeSidebar.tsx
│   │   ├── ProjectNavigation.tsx
│   │   ├── ProjectNavList.tsx
│   │   ├── ProjectSwitcher.tsx
│   │   ├── RouteLoadingSkeleton.tsx
│   │   ├── SiteManagerAppShell.tsx
│   │   ├── SiteManagerBottomNavigation.tsx
│   │   ├── SupervisorMainMenu.tsx
│   │   ├── workspace-nav.config.ts
│   │   └── WorkspaceBreadcrumbs.tsx
│   ├── office/
│   │   ├── agent-payment/
│   │   │   ├── AgentContractFormModal.tsx
│   │   │   ├── AgentInstallmentFormModal.tsx
│   │   │   ├── AgentInstallmentList.tsx
│   │   │   ├── AgentInstallmentRow.tsx
│   │   │   ├── AgentListPanel.tsx
│   │   │   ├── AgentOwnerNotesPanel.tsx
│   │   │   ├── AgentPaymentWorkspace.tsx
│   │   │   ├── AgentSummaryCards.tsx
│   │   │   └── AgentVoidPaymentDialog.tsx
│   │   ├── dashboard/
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
│   │   ├── member/
│   │   │   ├── ConfirmToggleStatusDialog.tsx
│   │   │   ├── MemberContent.tsx
│   │   │   ├── MemberFilters.tsx
│   │   │   ├── MemberFormModal.tsx
│   │   │   ├── MemberMobileCard.tsx
│   │   │   ├── MemberTable.tsx
│   │   │   └── ResetPasswordModal.tsx
│   │   ├── payment/
│   │   │   ├── PaymentPayeeFormModal.tsx
│   │   │   ├── PaymentPayeeList.tsx
│   │   │   ├── PaymentProofField.tsx
│   │   │   ├── PaymentRecordFormModal.tsx
│   │   │   ├── PaymentRecordList.tsx
│   │   │   ├── PaymentRecordRows.tsx
│   │   │   ├── PaymentSummaryCards.tsx
│   │   │   └── PaymentWorkspaceContent.tsx
│   │   ├── project/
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
│   │   └── report/
│   │       ├── FieldReportDetailView.tsx
│   │       ├── FieldReportPhotoGallery.tsx
│   │       ├── MonthYearSelect.tsx
│   │       ├── OfficeReportFilters.tsx
│   │       ├── OfficeReportListContent.tsx
│   │       ├── OfficeReportTable.tsx
│   │       ├── OfficeSiteManagerReportViews.tsx
│   │       ├── PeriodPdfExportContent.tsx
│   │       ├── PeriodPdfSummaryCard.tsx
│   │       ├── PeriodReportPreviewPanel.tsx
│   │       ├── ReportDetailContent.tsx
│   │       ├── ReportDetailIdentity.tsx
│   │       ├── ReportDetailSectionCard.tsx
│   │       ├── ReportDetailSkeleton.tsx
│   │       ├── ReportDetailView.tsx
│   │       ├── ReportFilterControls.tsx
│   │       ├── ReportNarrativeCards.tsx
│   │       ├── ReportPdfExportControl.tsx
│   │       ├── ReportPhotoGallery.tsx
│   │       ├── ReportPhotoPreviewDialog.tsx
│   │       ├── ReportSummaryCard.tsx
│   │       └── SingleReportPdfButton.tsx
│   ├── project/
│   │   ├── comms/
│   │   │   ├── CommsAttachmentField.tsx
│   │   │   ├── CommsContent.tsx
│   │   │   ├── CommsEntryRow.tsx
│   │   │   ├── CommsFiltersBar.tsx
│   │   │   ├── CommsFormModal.tsx
│   │   │   └── FieldCommsDocumentsContent.tsx
│   │   ├── document-out/
│   │   │   ├── ConfirmDeleteDocumentDialog.tsx
│   │   │   ├── DocumentOutContent.tsx
│   │   │   └── DocumentOutList.tsx
│   │   └── drawing/
│   │       ├── ConfirmArchiveDrawingDialog.tsx
│   │       ├── DrawingGalleryContent.tsx
│   │       ├── DrawingPreviewModal.tsx
│   │       └── FieldDrawingListContent.tsx
│   ├── providers/
│   │   └── AppProviders.tsx
│   ├── routing/
│   │   └── LegacyProjectRedirect.tsx
│   ├── shared/
│   │   └── WorkspaceRouteSlot.tsx
│   ├── ShinyText.jsx
│   ├── site-manager/
│   │   ├── home/
│   │   │   └── SiteManagerHomeContent.tsx
│   │   ├── project/
│   │   │   └── SiteManagerProjectList.tsx
│   │   └── report/
│   │       ├── SiteManagerObligationList.tsx
│   │       ├── SiteManagerReportDetail.tsx
│   │       ├── SiteManagerReportForm.tsx
│   │       ├── SiteManagerReportHistory.tsx
│   │       └── SupervisorReportList.tsx
│   └── ui/
│       ├── accordion.tsx
│       ├── aspect-ratio.tsx
│       ├── AsyncStateView.tsx
│       ├── badge.tsx
│       ├── button-group.tsx
│       ├── button.tsx
│       ├── card.tsx
│       ├── combobox.tsx
│       ├── dialog.tsx
│       ├── EmptyState.tsx
│       ├── ErrorState.tsx
│       ├── input-group.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── ModalContextStrip.tsx
│       ├── PageHeader.tsx
│       ├── PageInfoDialog.tsx
│       ├── pagination.tsx
│       ├── PaginationPageSizeSelect.tsx
│       ├── PasswordInput.tsx
│       ├── SegmentedControl.tsx
│       ├── select.tsx
│       ├── ServerDataTable.tsx
│       ├── ServerPagination.tsx
│       ├── sheet.tsx
│       ├── sidebar-context.tsx
│       ├── sidebar.tsx
│       ├── skeleton.tsx
│       ├── sonner.tsx
│       ├── StatusBadge.tsx
│       ├── StatusIndicator.tsx
│       ├── StoredFileImage.tsx
│       ├── table.tsx
│       ├── tabs.tsx
│       ├── textarea.tsx
│       └── UnderlineTabsNav.tsx
├── hooks/
│   ├── agent-payment.hooks.ts
│   ├── area.hooks.ts
│   ├── auth.hooks.ts
│   ├── comms.hooks.ts
│   ├── dashboard.hooks.ts
│   ├── drawing.hooks.ts
│   ├── expense.hooks.ts
│   ├── field-bootstrap.hooks.ts
│   ├── payment.hooks.ts
│   ├── project-document.hooks.ts
│   ├── project.hooks.ts
│   ├── report-lock.hooks.ts
│   ├── report.hooks.ts
│   ├── site-manager-report.hooks.ts
│   ├── upload-queue.hooks.ts
│   ├── use-debounced-value.hooks.ts
│   ├── use-stored-file-url.hooks.ts
│   ├── use-supervisor-report-draft.hooks.ts
│   └── user.hooks.ts
├── lib/
│   ├── api/
│   │   ├── agent-payment.api.ts
│   │   ├── api-error.ts
│   │   ├── api-surface.ts
│   │   ├── area.api.ts
│   │   ├── auth.api.ts
│   │   ├── axios.ts
│   │   ├── comms.api.ts
│   │   ├── dashboard.api.ts
│   │   ├── drawing.api.ts
│   │   ├── expense.api.ts
│   │   ├── field-bootstrap.api.ts
│   │   ├── file-cache.ts
│   │   ├── file.api.ts
│   │   ├── payment.api.ts
│   │   ├── pdf-export.api.ts
│   │   ├── project-document.api.ts
│   │   ├── project.api.ts
│   │   ├── report-lock.api.ts
│   │   ├── report.api.ts
│   │   ├── site-manager-report.api.ts
│   │   ├── upload.api.ts
│   │   └── user.api.ts
│   ├── motion/
│   │   └── animation.config.ts
│   ├── routing/
│   │   ├── legacy-project-path.ts
│   │   └── office-report-query.ts
│   ├── session/
│   │   └── supervisor-report-session.ts
│   ├── utils/
│   │   ├── office-format.ts
│   │   ├── photo-exif.ts
│   │   ├── project-file.ts
│   │   ├── project-status.ts
│   │   ├── report-photo-queue.ts
│   │   └── role.ts
│   ├── utils.ts
│   └── validation/
│       ├── agent-payment.validation.ts
│       ├── area-access.ts
│       ├── area.validation.ts
│       ├── auth.validation.ts
│       ├── comms.validation.ts
│       ├── dashboard.validation.ts
│       ├── drawing.validation.ts
│       ├── payment.validation.ts
│       ├── project-document.validation.ts
│       ├── project.validation.ts
│       ├── report.validation.ts
│       ├── upload.validation.ts
│       └── user.validation.ts
├── stores/
│   ├── auth.store.ts
│   └── sidebar-nav.store.ts
└── types/
    ├── api/
    │   ├── agent-payment.types.ts
    │   ├── area.types.ts
    │   ├── auth.types.ts
    │   ├── comms.types.ts
    │   ├── dashboard.types.ts
    │   ├── drawing.types.ts
    │   ├── expense.types.ts
    │   ├── field-bootstrap.types.ts
    │   ├── index.ts
    │   ├── payment.types.ts
    │   ├── project-document.types.ts
    │   ├── project.types.ts
    │   ├── report-lock.types.ts
    │   ├── report.types.ts
    │   ├── site-manager-report.types.ts
    │   ├── upload.types.ts
    │   └── user.types.ts
    └── project-file.types.ts
~~~

## Rincian file

Katalog berikut mencakup setiap file pada pohon. “Simbol” diambil dari deklarasi export yang tertulis di file. “Relasi internal” mencantumkan import proyek langsung yang terdeteksi; import library eksternal tidak dicantumkan.

- **src/app/(auth)/layout.tsx** — Layout Next.js untuk route group/segmen app/(auth). Simbol: AuthGroupLayout. Relasi internal: @/components/auth/AuthBootstrap, @/components/auth/LoginSplashLayer, @/components/layout/AuthCardShell.
- **src/app/(auth)/login/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(auth)/login. Simbol: instant, LoginPage, metadata. Relasi internal: @/components/auth/LoginFormCard.
- **src/app/(field)/field/finance/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(field)/field/finance. Simbol: Page. Relasi internal: @/components/field/finance/ExpensePage.
- **src/app/(field)/field/history/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(field)/field/history. Simbol: FieldHistoryPage, instant, metadata. Relasi internal: @/components/field/report/FieldHistoryContent.
- **src/app/(field)/field/home/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(field)/field/home. Simbol: instant, metadata, SupervisorHomePage. Relasi internal: @/components/field/home/SupervisorHomeContent.
- **src/app/(field)/field/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(field)/field. Simbol: FieldRootPage. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/(field)/field/projects/[projectId]/comms/in/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(field)/field/projects/[projectId]/comms/in. Simbol: FieldProjectCommsInPage, instant. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/(field)/field/projects/[projectId]/comms/out/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(field)/field/projects/[projectId]/comms/out. Simbol: FieldProjectCommsOutPage, instant. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/(field)/field/projects/[projectId]/comms/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(field)/field/projects/[projectId]/comms. Simbol: FieldProjectCommsPage, instant. Relasi internal: @/components/project/comms/FieldCommsDocumentsContent.
- **src/app/(field)/field/projects/[projectId]/drawings/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(field)/field/projects/[projectId]/drawings. Simbol: FieldProjectDrawingsPage, instant. Relasi internal: @/components/project/drawing/FieldDrawingListContent.
- **src/app/(field)/field/projects/[projectId]/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(field)/field/projects/[projectId]. Simbol: FieldProjectDetailPage, instant. Relasi internal: @/components/field/project/SupervisorProjectDetailContent.
- **src/app/(field)/field/projects/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(field)/field/projects. Simbol: FieldProjectsPage, instant. Relasi internal: @/components/field/project/SupervisorProjectContent.
- **src/app/(field)/field/reports/[reportId]/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(field)/field/reports/[reportId]. Simbol: FieldReportDetailPage, instant, metadata. Relasi internal: @/components/office/report/ReportDetailContent.
- **src/app/(field)/field/reports/[reportId]/success/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(field)/field/reports/[reportId]/success. Simbol: metadata, ReportSuccessPage. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/(field)/field/reports/new/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(field)/field/reports/new. Simbol: instant, metadata, NewFieldReportPage. Relasi internal: @/components/field/report/DailyReportFormShell, @/components/ui/skeleton.
- **src/app/(field)/field/reports/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(field)/field/reports. Simbol: FieldReportsPage, instant, metadata. Relasi internal: @/components/field/report/FieldReportsContent, @/components/ui/skeleton.
- **src/app/(field)/field/tasks/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(field)/field/tasks. Simbol: FieldTasksPage, instant. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/(field)/layout.tsx** — Layout Next.js untuk route group/segmen app/(field). Simbol: FieldGroupLayout, instant. Relasi internal: @/components/auth/AuthBootstrap, @/components/layout/FieldAppShell.
- **src/app/(field)/loading.tsx** — Fallback loading Next.js untuk route app/(field). Simbol: FieldLoading. Relasi internal: @/components/layout/RouteLoadingSkeleton.
- **src/app/(office)/archive/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/archive. Simbol: LegacyArchivePage. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/(office)/dashboard/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/dashboard. Simbol: LegacyDashboardPage. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/(office)/hr/agent/payment/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/hr/agent/payment. Simbol: LegacyAgentPaymentsPage. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/(office)/hr/freelance/payment/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/hr/freelance/payment. Simbol: LegacyFreelancePaymentsPage. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/(office)/layout.tsx** — Layout Next.js untuk route group/segmen app/(office). Simbol: instant, OfficeGroupLayout. Relasi internal: @/components/auth/AuthBootstrap, @/components/layout/OfficeAppShell.
- **src/app/(office)/loading.tsx** — Fallback loading Next.js untuk route app/(office). Simbol: OfficeLoading. Relasi internal: @/components/layout/RouteLoadingSkeleton.
- **src/app/(office)/members/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/members. Simbol: LegacyMembersPage. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/(office)/office/archive/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/archive. Simbol: instant, metadata, ProjectArchivePage. Relasi internal: @/components/office/project/ProjectArchiveContent.
- **src/app/(office)/office/dashboard/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/dashboard. Simbol: DashboardPage, instant, metadata. Relasi internal: @/components/office/dashboard/DashboardContent.
- **src/app/(office)/office/finance/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/finance. Simbol: instant, metadata, OfficeFinancePage. Relasi internal: @/components/field/finance/ExpensePage.
- **src/app/(office)/office/hr/agent/payment/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/hr/agent/payment. Simbol: AgentPaymentPage, instant, metadata. Relasi internal: @/components/office/agent-payment/AgentPaymentWorkspace.
- **src/app/(office)/office/hr/freelance/payment/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/hr/freelance/payment. Simbol: FreelancePaymentPage, instant, metadata. Relasi internal: @/components/office/payment/PaymentWorkspaceContent.
- **src/app/(office)/office/members/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/members. Simbol: instant, MembersPage, metadata. Relasi internal: @/components/office/member/MemberContent.
- **src/app/(office)/office/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office. Simbol: OfficeRootPage. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/(office)/office/projects/[projectId]/comms/in/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/projects/[projectId]/comms/in. Simbol: instant, metadata, ProjectCommsInPage. Relasi internal: @/components/project/comms/CommsContent.
- **src/app/(office)/office/projects/[projectId]/comms/out/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/projects/[projectId]/comms/out. Simbol: instant, metadata, ProjectCommsOutPage. Relasi internal: @/components/project/comms/CommsContent.
- **src/app/(office)/office/projects/[projectId]/document-in/comms/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/projects/[projectId]/document-in/comms. Simbol: instant, LegacyProjectCommsPage. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/(office)/office/projects/[projectId]/document-in/reports/daily/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/projects/[projectId]/document-in/reports/daily. Simbol: instant, metadata, ProjectDailyReportsPage. Relasi internal: @/components/office/report/PeriodPdfExportContent.
- **src/app/(office)/office/projects/[projectId]/document-in/reports/monthly/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/projects/[projectId]/document-in/reports/monthly. Simbol: instant, metadata, ProjectMonthlyReportsPage. Relasi internal: @/components/office/report/PeriodPdfExportContent.
- **src/app/(office)/office/projects/[projectId]/document-out/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/projects/[projectId]/document-out. Simbol: instant, metadata, ProjectDocumentsPage. Relasi internal: @/components/project/document-out/DocumentOutContent.
- **src/app/(office)/office/projects/[projectId]/drawings/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/projects/[projectId]/drawings. Simbol: DrawingsPage, instant, metadata. Relasi internal: @/components/project/drawing/DrawingGalleryContent.
- **src/app/(office)/office/projects/[projectId]/layout.tsx** — Layout Next.js untuk route group/segmen app/(office)/office/projects/[projectId]. Simbol: instant, ProjectLayout. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/(office)/office/projects/[projectId]/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/projects/[projectId]. Simbol: instant, metadata, ProjectDetailPage. Relasi internal: @/components/office/project/ProjectDetailContent.
- **src/app/(office)/office/projects/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/projects. Simbol: instant, metadata, OfficeProjectsPage. Relasi internal: @/components/office/project/ProjectListContent.
- **src/app/(office)/office/reports/[reportId]/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/reports/[reportId]. Simbol: instant, metadata, OfficeReportDetailPage. Relasi internal: @/components/office/report/ReportDetailContent.
- **src/app/(office)/office/reports/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/reports. Simbol: instant, metadata, OfficeReportsPage. Relasi internal: @/components/office/report/OfficeReportListContent.
- **src/app/(office)/office/site-manager-reports/[reportId]/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/site-manager-reports/[reportId]. Simbol: instant, metadata, OfficeSiteManagerReportDetailPage. Relasi internal: @/components/office/report/OfficeSiteManagerReportViews.
- **src/app/(office)/office/site-manager-reports/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/office/site-manager-reports. Simbol: instant, metadata, OfficeSiteManagerReportsPage. Relasi internal: @/components/office/report/OfficeSiteManagerReportViews.
- **src/app/(office)/reports/[reportId]/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/reports/[reportId]. Simbol: LegacyReportDetailPage. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/(office)/reports/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(office)/reports. Simbol: LegacyReportsPage. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/(project)/layout.tsx** — Layout Next.js untuk route group/segmen app/(project). Simbol: instant, ProjectGroupLayout. Relasi internal: @/components/auth/AuthBootstrap.
- **src/app/(project)/loading.tsx** — Fallback loading Next.js untuk route app/(project). Simbol: ProjectLoading. Relasi internal: @/components/layout/RouteLoadingSkeleton.
- **src/app/(project)/projects/[projectId]/[[...segments]]/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(project)/projects/[projectId]/[[...segments]]. Simbol: instant, LegacyProjectDetailPage. Relasi internal: @/components/routing/LegacyProjectRedirect.
- **src/app/(project)/projects/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(project)/projects. Simbol: instant, ProjectsPage. Relasi internal: @/components/routing/LegacyProjectRedirect.
- **src/app/(site-manager)/layout.tsx** — Layout Next.js untuk route group/segmen app/(site-manager). Simbol: SiteManagerLayout. Relasi internal: @/components/auth/AuthBootstrap, @/components/layout/SiteManagerAppShell.
- **src/app/(site-manager)/site-manager/finance/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(site-manager)/site-manager/finance. Simbol: Page. Relasi internal: @/components/field/finance/ExpensePage.
- **src/app/(site-manager)/site-manager/history/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(site-manager)/site-manager/history. Simbol: SiteManagerHistoryPage. Relasi internal: @/components/site-manager/report/SiteManagerReportHistory.
- **src/app/(site-manager)/site-manager/home/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(site-manager)/site-manager/home. Simbol: SiteManagerHomePage. Relasi internal: @/components/site-manager/home/SiteManagerHomeContent.
- **src/app/(site-manager)/site-manager/loading.tsx** — Fallback loading Next.js untuk route app/(site-manager)/site-manager. Simbol: SiteManagerLoading. Relasi internal: @/components/ui/skeleton.
- **src/app/(site-manager)/site-manager/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(site-manager)/site-manager. Simbol: SiteManagerRootPage. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/(site-manager)/site-manager/projects/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(site-manager)/site-manager/projects. Simbol: SiteManagerProjectsPage. Relasi internal: @/components/site-manager/project/SiteManagerProjectList.
- **src/app/(site-manager)/site-manager/reports/[reportId]/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(site-manager)/site-manager/reports/[reportId]. Simbol: SiteManagerReportDetailPage. Relasi internal: @/components/site-manager/report/SiteManagerReportDetail.
- **src/app/(site-manager)/site-manager/reports/new/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(site-manager)/site-manager/reports/new. Simbol: NewSiteManagerReportPage. Relasi internal: @/components/site-manager/report/SiteManagerReportForm.
- **src/app/(site-manager)/site-manager/reports/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(site-manager)/site-manager/reports. Simbol: SiteManagerReportsPage. Relasi internal: @/components/site-manager/report/SiteManagerObligationList.
- **src/app/(site-manager)/site-manager/supervisor-reports/[reportId]/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(site-manager)/site-manager/supervisor-reports/[reportId]. Simbol: Page. Relasi internal: @/components/office/report/ReportDetailContent.
- **src/app/(site-manager)/site-manager/supervisor-reports/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app/(site-manager)/site-manager/supervisor-reports. Simbol: Page. Relasi internal: @/components/site-manager/report/SupervisorReportList.
- **src/app/favicon.ico** — Aset favicon aplikasi. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/globals.css** — Stylesheet global aplikasi: token warna, fondasi tipografi, dan aturan dasar UI. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/app/layout.tsx** — Layout Next.js untuk route group/segmen app. Simbol: metadata, RootLayout. Relasi internal: @/components/providers/AppProviders.
- **src/app/page.tsx** — Entry halaman Next.js untuk URL yang diturunkan dari app. Simbol: HomePage, instant. Relasi internal: @/components/auth/AuthBootstrap.
- **src/components/auth/ArchiStudioMark.tsx** — Komponen React Archi Studio Mark pada area auth/ArchiStudioMark.tsx. Simbol: ArchiStudioMark. Relasi internal: @/lib/motion/animation.config.
- **src/components/auth/AuthBootstrap.tsx** — Komponen React Auth Bootstrap pada area auth/AuthBootstrap.tsx. Simbol: AuthBootstrap, AuthScope. Relasi internal: ./AuthBootstrapFallback, @/hooks/auth.hooks, @/lib/api/api-error, @/lib/utils/role, @/stores/auth.store, +1 relasi lain.
- **src/components/auth/AuthBootstrapFallback.tsx** — Komponen React Auth Bootstrap Fallback pada area auth/AuthBootstrapFallback.tsx. Simbol: AuthBootstrapFallback, AuthBootstrapScope. Relasi internal: @/components/field/home/SupervisorHomeBootstrapSkeleton, @/components/ui/skeleton.
- **src/components/auth/LoginFormCard.tsx** — Komponen React Login Form Card pada area auth/LoginFormCard.tsx. Simbol: LoginFormCard. Relasi internal: @/components/ui/button, @/components/ui/card, @/components/ui/input, @/components/ui/label, @/hooks/auth.hooks, +2 relasi lain.
- **src/components/auth/LoginSplashLayer.tsx** — Komponen React Login Splash Layer pada area auth/LoginSplashLayer.tsx. Simbol: LoginSplashLayer. Relasi internal: @/components/auth/LoginSplashOverlay, @/stores/auth.store.
- **src/components/auth/LoginSplashOverlay.tsx** — Komponen React Login Splash Overlay pada area auth/LoginSplashOverlay.tsx. Simbol: LoginSplashOverlay. Relasi internal: @/components/auth/ArchiStudioMark, @/lib/motion/animation.config.
- **src/components/field/finance/ExpenseFormCard.tsx** — Komponen React Expense Form Card pada area field/finance. Simbol: EXPENSE_CATEGORIES, ExpenseFormCard. Relasi internal: @/components/ui/button, @/components/ui/input, @/components/ui/label, @/components/ui/textarea, @/types/api/expense.types.
- **src/components/field/finance/ExpensePage.tsx** — Komponen React Expense Page pada area field/finance. Simbol: ExpensePage. Relasi internal: ./ExpenseFormCard, ./ExpenseSummaryAndHistory, @/components/field/project/ProjectFilePreviewDialog, @/components/ui/button, @/components/ui/PageHeader, +9 relasi lain.
- **src/components/field/finance/ExpenseSummaryAndHistory.tsx** — Komponen React Expense Summary And History pada area field/finance. Simbol: ExpenseSummaryAndHistory. Relasi internal: ./ExpenseFormCard, @/components/ui/AsyncStateView, @/components/ui/button, @/components/ui/select, @/lib/utils/office-format, +4 relasi lain.
- **src/components/field/home/SupervisorHomeBootstrapSkeleton.tsx** — Komponen React Supervisor Home Bootstrap Skeleton pada area field/home. Simbol: SupervisorHomeBootstrapSkeleton. Relasi internal: @/components/layout/field-bottom-nav.config, @/components/ui/skeleton.
- **src/components/field/home/SupervisorHomeContent.tsx** — Komponen React Supervisor Home Content pada area field/home. Simbol: SupervisorHomeContent. Relasi internal: ./SupervisorHomeReportList, ./SupervisorHomeTaskCard, ./SupervisorHomeWeeklyAnalysis, @/components/layout/FieldMainPageLayout, @/components/ui/badge, +5 relasi lain.
- **src/components/field/home/SupervisorHomeQuickActions.tsx** — Komponen React Supervisor Home Quick Actions pada area field/home. Simbol: SupervisorHomeQuickActions. Relasi internal: @/components/ui/button, @/components/ui/sheet, @/components/ui/skeleton, @/hooks/project.hooks.
- **src/components/field/home/SupervisorHomeReportList.tsx** — Komponen React Supervisor Home Report List pada area field/home. Simbol: SupervisorHomeReportList. Relasi internal: @/components/ui/button, @/components/ui/card, @/components/ui/skeleton, @/types/api/report.types.
- **src/components/field/home/SupervisorHomeTaskCard.tsx** — Komponen React Supervisor Home Task Card pada area field/home. Simbol: SupervisorHomeTaskCard. Relasi internal: @/components/ui/button, @/components/ui/card, @/components/ui/skeleton, @/lib/utils, @/types/api/report-lock.types.
- **src/components/field/home/SupervisorHomeWeeklyAnalysis.tsx** — Komponen React Supervisor Home Weekly Analysis pada area field/home. Simbol: SupervisorHomeWeeklyAnalysis. Relasi internal: @/components/ui/button, @/components/ui/card, @/components/ui/skeleton.
- **src/components/field/project/ImageDocumentCanvas.tsx** — Komponen React Image Document Canvas pada area field/project. Simbol: ImageDocumentCanvas. Relasi internal: @/components/ui/button, @/hooks/use-stored-file-url.hooks, @/types/project-file.types.
- **src/components/field/project/PdfDocumentCanvas.tsx** — Komponen React Pdf Document Canvas pada area field/project. Simbol: PdfDocumentCanvas. Relasi internal: @/lib/api/file.api, @/types/project-file.types.
- **src/components/field/project/ProjectFileCard.tsx** — Komponen React Project File Card pada area field/project. Simbol: ProjectFileCard. Relasi internal: @/components/ui/button, @/lib/utils/office-format, @/types/project-file.types.
- **src/components/field/project/ProjectFilePreviewDialog.tsx** — Komponen React Project File Preview Dialog pada area field/project. Simbol: ProjectFilePreviewDialog. Relasi internal: ./ImageDocumentCanvas, ./PdfDocumentCanvas, @/components/ui/button, @/components/ui/dialog, @/lib/api/file.api, +2 relasi lain.
- **src/components/field/project/SupervisorProjectContent.tsx** — Komponen React Supervisor Project Content pada area field/project. Simbol: SupervisorProjectContent. Relasi internal: ./SupervisorProjectList, @/components/layout/FieldMainPageLayout, @/components/layout/FieldMainPageTitle, @/components/ui/AsyncStateView, @/hooks/project.hooks, +1 relasi lain.
- **src/components/field/project/SupervisorProjectDetail.tsx** — Komponen React Supervisor Project Detail pada area field/project. Simbol: SupervisorProjectDetail. Relasi internal: @/components/ui/AsyncStateView, @/lib/utils/office-format, @/lib/utils/project-status, @/types/api/project.types.
- **src/components/field/project/SupervisorProjectDetailContent.tsx** — Komponen React Supervisor Project Detail Content pada area field/project. Simbol: SupervisorProjectDetailContent. Relasi internal: ./SupervisorProjectDetail, @/hooks/area.hooks, @/hooks/comms.hooks, @/hooks/drawing.hooks, @/hooks/project.hooks, +2 relasi lain.
- **src/components/field/project/SupervisorProjectEmptyIllustration.tsx** — Komponen React Supervisor Project Empty Illustration pada area field/project. Simbol: SupervisorProjectEmptyIllustration. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/field/project/SupervisorProjectList.tsx** — Komponen React Supervisor Project List pada area field/project. Simbol: SupervisorProjectList, SupervisorProjectListSkeleton. Relasi internal: ./SupervisorProjectEmptyIllustration, @/components/ui/ServerPagination, @/components/ui/skeleton, @/lib/utils/project-status, @/types/api, +1 relasi lain.
- **src/components/field/report/DailyReportEditor.tsx** — Komponen React Daily Report Editor pada area field/report. Simbol: DailyReportEditor. Relasi internal: ./NewReportInformation, ./NoWorkReportFields, ./PhotoUploadQueue, ./ReportConfirmations, ./ReportFooter, +17 relasi lain.
- **src/components/field/report/DailyReportFormShell.tsx** — Komponen React Daily Report Form Shell pada area field/report. Simbol: DailyReportFormShell. Relasi internal: ./DailyReportEditor, @/components/ui/AsyncStateView, @/components/ui/ErrorState, @/hooks/report-lock.hooks.
- **src/components/field/report/field-history-date.utils.ts** — Komponen React field history date utils pada area field/report. Simbol: FieldHistoryGroup, formatFieldHistoryDate, formatFieldHistoryDateRange, groupFieldHistoryReports. Relasi internal: @/types/api/report.types.
- **src/components/field/report/field-history.types.ts** — Komponen React field history types pada area field/report. Simbol: FieldHistoryFilters. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/field/report/FieldHistoryContent.tsx** — Komponen React Field History Content pada area field/report. Simbol: FieldHistoryContent. Relasi internal: ./field-history.types, ./FieldHistoryControls, ./FieldHistoryResults, @/components/layout/FieldMainPageLayout, @/components/layout/FieldMainPageTitle, +1 relasi lain.
- **src/components/field/report/FieldHistoryControls.tsx** — Komponen React Field History Controls pada area field/report. Simbol: FieldHistoryControls. Relasi internal: ./field-history-date.utils, ./field-history.types, ./FieldHistoryFilterSheet, @/components/ui/button, @/components/ui/input.
- **src/components/field/report/FieldHistoryFilterSheet.tsx** — Komponen React Field History Filter Sheet pada area field/report. Simbol: FieldHistoryFilterSheet. Relasi internal: ./field-history.types, @/components/ui/button, @/components/ui/input, @/components/ui/select, @/components/ui/sheet.
- **src/components/field/report/FieldHistoryReportList.tsx** — Komponen React Field History Report List pada area field/report. Simbol: FieldHistoryReportList. Relasi internal: ./field-history-date.utils, ./FieldReportCard, @/types/api/report.types.
- **src/components/field/report/FieldHistoryResults.tsx** — Komponen React Field History Results pada area field/report. Simbol: FieldHistoryResults. Relasi internal: ./field-history.types, ./FieldHistoryReportList, @/components/ui/button, @/components/ui/ServerPagination, @/components/ui/skeleton, +1 relasi lain.
- **src/components/field/report/FieldReportCard.tsx** — Komponen React Field Report Card pada area field/report. Simbol: FieldReportCard. Relasi internal: ./field-history-date.utils, @/components/ui/button, @/components/ui/card, @/components/ui/StatusBadge, @/lib/utils, +1 relasi lain.
- **src/components/field/report/FieldReportsContent.tsx** — Komponen React Field Reports Content pada area field/report. Simbol: FieldReportsContent. Relasi internal: ./ReportObligationCard, @/components/layout/FieldMainPageLayout, @/components/layout/FieldMainPageTitle, @/components/ui/AsyncStateView, @/components/ui/button, +5 relasi lain.
- **src/components/field/report/NewReportInformation.tsx** — Komponen React New Report Information pada area field/report. Simbol: formatReportDate, ReportContextCard. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/field/report/NoWorkReportFields.tsx** — Komponen React No Work Report Fields pada area field/report. Simbol: NoWorkReportFields. Relasi internal: @/components/ui/button, @/components/ui/input, @/components/ui/label, @/components/ui/textarea, @/lib/utils, +1 relasi lain.
- **src/components/field/report/PhotoUploadQueue.tsx** — Komponen React Photo Upload Queue pada area field/report. Simbol: PhotoUploadQueue. Relasi internal: @/components/ui/button, @/components/ui/input, @/components/ui/StatusBadge, @/lib/validation/upload.validation, @/types/api/upload.types.
- **src/components/field/report/ReportConfirmations.tsx** — Komponen React Report Confirmations pada area field/report. Simbol: FinalSubmitDialog. Relasi internal: @/components/ui/button, @/components/ui/dialog.
- **src/components/field/report/ReportFooter.tsx** — Komponen React Report Footer pada area field/report. Simbol: ReportFooter. Relasi internal: @/components/ui/button.
- **src/components/field/report/ReportObligationCard.tsx** — Komponen React Report Obligation Card pada area field/report. Simbol: ReportObligationCard. Relasi internal: @/components/ui/button, @/components/ui/card, @/lib/utils, @/types/api/report-lock.types.
- **src/components/field/report/ReportReview.tsx** — Komponen React Report Review pada area field/report. Simbol: ReportReview. Relasi internal: @/components/ui/button, @/lib/validation/report.validation, @/types/api/upload.types.
- **src/components/field/report/ReportStepIndicator.tsx** — Komponen React Report Step Indicator pada area field/report. Simbol: ReportStepIndicator. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/field/report/ReportSubmitBar.tsx** — Komponen React Report Submit Bar pada area field/report. Simbol: ReportSubmitBar, ReportSubmitState. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/field/report/ReportSuccessOverlay.tsx** — Komponen React Report Success Overlay pada area field/report. Simbol: ReportSuccessOverlay. Relasi internal: @/lib/motion/animation.config.
- **src/components/field/report/ReportTypeSwitch.tsx** — Komponen React Report Type Switch pada area field/report. Simbol: ReportTypeSwitch. Relasi internal: @/lib/utils, @/types/api/report.types.
- **src/components/field/report/ReportUploadExitDialog.tsx** — Komponen React Report Upload Exit Dialog pada area field/report. Simbol: ReportUploadExitDialog. Relasi internal: @/components/ui/button, @/components/ui/dialog.
- **src/components/field/report/SubmissionScreen.tsx** — Komponen React Submission Screen pada area field/report. Simbol: SubmissionScreen, SubmissionStatus. Relasi internal: @/components/ui/button.
- **src/components/field/report/WorkReportFields.tsx** — Komponen React Work Report Fields pada area field/report. Simbol: WorkReportFields. Relasi internal: @/components/ui/input, @/components/ui/label, @/components/ui/textarea, @/lib/utils, @/lib/validation/report.validation, +1 relasi lain.
- **src/components/layout/AuthCardShell.tsx** — Komponen React Auth Card Shell pada area layout/AuthCardShell.tsx. Simbol: AuthCardShell. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/layout/field-bottom-nav.config.ts** — Komponen React field bottom nav config pada area layout/field-bottom-nav.config.ts. Simbol: FIELD_BOTTOM_TABS. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/layout/FieldAppShell.tsx** — Komponen React Field App Shell pada area layout/FieldAppShell.tsx. Simbol: FieldAppShell. Relasi internal: ./FieldBottomNavigation, ./FieldMainPageContent, ./FieldPageHeader, @/lib/utils.
- **src/components/layout/FieldBottomNavigation.tsx** — Komponen React Field Bottom Navigation pada area layout/FieldBottomNavigation.tsx. Simbol: FieldBottomNavigation. Relasi internal: ./field-bottom-nav.config.
- **src/components/layout/FieldMainPageContent.tsx** — Komponen React Field Main Page Content pada area layout/FieldMainPageContent.tsx. Simbol: FieldMainPageContent. Relasi internal: @/lib/utils.
- **src/components/layout/FieldMainPageLayout.tsx** — Komponen React Field Main Page Layout pada area layout/FieldMainPageLayout.tsx. Simbol: FieldMainPageLayout. Relasi internal: ./FieldMainPageContent, ./FieldPageHeader.
- **src/components/layout/FieldMainPageTitle.tsx** — Komponen React Field Main Page Title pada area layout/FieldMainPageTitle.tsx. Simbol: FieldMainPageTitle. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/layout/FieldPageBackButton.tsx** — Komponen React Field Page Back Button pada area layout/FieldPageBackButton.tsx. Simbol: FieldPageBackButton. Relasi internal: @/components/ui/button.
- **src/components/layout/FieldPageHeader.tsx** — Komponen React Field Page Header pada area layout/FieldPageHeader.tsx. Simbol: FieldPageHeader. Relasi internal: ./FieldPageBackButton, @/components/layout/SupervisorMainMenu.
- **src/components/layout/floating-add-project.helpers.ts** — Komponen React floating add project helpers pada area layout/floating-add-project.helpers.ts. Simbol: canShowFloatingAddProject, getOfficeProjectDetailHref. Relasi internal: @/types/api/auth.types.
- **src/components/layout/FloatingAddProjectButton.tsx** — Komponen React Floating Add Project Button pada area layout/FloatingAddProjectButton.tsx. Simbol: FloatingAddProjectButton. Relasi internal: ./floating-add-project.helpers, @/components/office/project/ProjectFormModal, @/hooks/project.hooks, @/types/api/auth.types.
- **src/components/layout/OfficeAppShell.tsx** — Komponen React Office App Shell pada area layout/OfficeAppShell.tsx. Simbol: OfficeAppShell. Relasi internal: ./FloatingAddProjectButton, ./OfficeSidebar, ./workspace-nav.config, ./WorkspaceBreadcrumbs, @/components/ui/AsyncStateView, +7 relasi lain.
- **src/components/layout/OfficeSidebar.tsx** — Komponen React Office Sidebar pada area layout/OfficeSidebar.tsx. Simbol: OfficeSidebar. Relasi internal: ./ProjectNavigation, ./ProjectNavList, ./workspace-nav.config, @/components/ui/button, @/components/ui/sidebar, +3 relasi lain.
- **src/components/layout/ProjectNavigation.tsx** — Komponen React Project Navigation pada area layout/ProjectNavigation.tsx. Simbol: ProjectNavigation. Relasi internal: ./ProjectNavList, ./ProjectSwitcher, ./workspace-nav.config, @/components/ui/button, @/components/ui/sidebar, +5 relasi lain.
- **src/components/layout/ProjectNavList.tsx** — Komponen React Project Nav List pada area layout/ProjectNavList.tsx. Simbol: ProjectNavList. Relasi internal: ./workspace-nav.config, @/components/ui/button, @/components/ui/sidebar, @/lib/utils.
- **src/components/layout/ProjectSwitcher.tsx** — Komponen React Project Switcher pada area layout/ProjectSwitcher.tsx. Simbol: ProjectSwitcher. Relasi internal: @/components/ui/button, @/components/ui/combobox, @/hooks/project.hooks, @/lib/utils/role, @/types/api/auth.types, +1 relasi lain.
- **src/components/layout/RouteLoadingSkeleton.tsx** — Komponen React Route Loading Skeleton pada area layout/RouteLoadingSkeleton.tsx. Simbol: FieldRouteLoading, OfficeRouteLoading, ProjectRouteLoading. Relasi internal: @/components/ui/skeleton.
- **src/components/layout/SiteManagerAppShell.tsx** — Komponen React Site Manager App Shell pada area layout/SiteManagerAppShell.tsx. Simbol: SiteManagerAppShell. Relasi internal: ./SiteManagerBottomNavigation, @/stores/auth.store.
- **src/components/layout/SiteManagerBottomNavigation.tsx** — Komponen React Site Manager Bottom Navigation pada area layout/SiteManagerBottomNavigation.tsx. Simbol: SiteManagerBottomNavigation. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/layout/SupervisorMainMenu.tsx** — Komponen React Supervisor Main Menu pada area layout/SupervisorMainMenu.tsx. Simbol: SupervisorMainMenu. Relasi internal: @/components/ui/button, @/components/ui/sheet, @/hooks/auth.hooks, @/lib/utils/role, @/stores/auth.store.
- **src/components/layout/workspace-nav.config.ts** — Komponen React workspace nav config pada area layout/workspace-nav.config.ts. Simbol: getGlobalNavGroups, getProjectNavGroups, WorkspaceNavGroup, WorkspaceNavItem. Relasi internal: @/lib/utils/role, @/types/api/auth.types.
- **src/components/layout/WorkspaceBreadcrumbs.tsx** — Komponen React Workspace Breadcrumbs pada area layout/WorkspaceBreadcrumbs.tsx. Simbol: WorkspaceBreadcrumbs. Relasi internal: ./workspace-nav.config.
- **src/components/office/agent-payment/AgentContractFormModal.tsx** — Komponen React Agent Contract Form Modal pada area office/agent-payment. Simbol: AgentContractFormModal. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/input, @/components/ui/label, @/lib/validation/agent-payment.validation, +1 relasi lain.
- **src/components/office/agent-payment/AgentInstallmentFormModal.tsx** — Komponen React Agent Installment Form Modal pada area office/agent-payment. Simbol: AgentInstallmentFormModal. Relasi internal: @/components/field/project/ProjectFilePreviewDialog, @/components/office/payment/PaymentProofField, @/components/ui/button, @/components/ui/dialog, @/components/ui/input, +8 relasi lain.
- **src/components/office/agent-payment/AgentInstallmentList.tsx** — Komponen React Agent Installment List pada area office/agent-payment. Simbol: AgentInstallmentList. Relasi internal: ./AgentInstallmentRow, @/components/field/project/ProjectFilePreviewDialog, @/components/ui/AsyncStateView, @/components/ui/button, @/components/ui/SegmentedControl, +5 relasi lain.
- **src/components/office/agent-payment/AgentInstallmentRow.tsx** — Komponen React Agent Installment Row pada area office/agent-payment. Simbol: AgentInstallmentRow. Relasi internal: @/components/ui/button, @/components/ui/StatusIndicator, @/lib/utils/office-format, @/lib/utils/project-file, @/lib/validation/agent-payment.validation, +2 relasi lain.
- **src/components/office/agent-payment/AgentListPanel.tsx** — Komponen React Agent List Panel pada area office/agent-payment. Simbol: AgentListPanel. Relasi internal: @/components/ui/AsyncStateView, @/components/ui/button, @/components/ui/input, @/components/ui/select, @/components/ui/StatusIndicator, +4 relasi lain.
- **src/components/office/agent-payment/AgentOwnerNotesPanel.tsx** — Komponen React Agent Owner Notes Panel pada area office/agent-payment. Simbol: AgentOwnerNotesPanel. Relasi internal: @/components/ui/AsyncStateView, @/components/ui/button, @/components/ui/textarea, @/hooks/agent-payment.hooks, @/lib/utils/office-format, +2 relasi lain.
- **src/components/office/agent-payment/AgentPaymentWorkspace.tsx** — Komponen React Agent Payment Workspace pada area office/agent-payment. Simbol: AgentPaymentWorkspace. Relasi internal: ./AgentContractFormModal, ./AgentInstallmentFormModal, ./AgentInstallmentList, ./AgentListPanel, ./AgentOwnerNotesPanel, +11 relasi lain.
- **src/components/office/agent-payment/AgentSummaryCards.tsx** — Komponen React Agent Summary Cards pada area office/agent-payment. Simbol: AgentSummaryCards. Relasi internal: @/lib/validation/agent-payment.validation, @/types/api/agent-payment.types.
- **src/components/office/agent-payment/AgentVoidPaymentDialog.tsx** — Komponen React Agent Void Payment Dialog pada area office/agent-payment. Simbol: AgentVoidPaymentDialog. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/label, @/components/ui/textarea, @/lib/validation/agent-payment.validation, +1 relasi lain.
- **src/components/office/dashboard/DashboardAreaMobileList.tsx** — Komponen React Dashboard Area Mobile List pada area office/dashboard. Simbol: DashboardAreaMobileList. Relasi internal: @/components/ui/StatusIndicator, @/lib/utils/office-format, @/lib/utils/role, @/lib/validation/dashboard.validation, @/types/api/dashboard.types.
- **src/components/office/dashboard/DashboardAreaTable.tsx** — Komponen React Dashboard Area Table pada area office/dashboard. Simbol: DashboardAreaTable. Relasi internal: ./DashboardAreaMobileList, @/components/ui/StatusIndicator, @/components/ui/table, @/lib/utils/office-format, @/lib/utils/role, +2 relasi lain.
- **src/components/office/dashboard/DashboardContent.tsx** — Komponen React Dashboard Content pada area office/dashboard. Simbol: DashboardContent. Relasi internal: @/components/office/dashboard/DashboardAreaTable, @/components/office/dashboard/DashboardFilterBar, @/components/office/dashboard/DashboardInfoDialog, @/components/office/dashboard/DashboardKpiCards, @/components/office/dashboard/DashboardPanelToolbars, +10 relasi lain.
- **src/components/office/dashboard/DashboardFilterBar.tsx** — Komponen React Dashboard Filter Bar pada area office/dashboard. Simbol: DashboardFilterBar. Relasi internal: @/components/ui/button, @/components/ui/input, @/components/ui/select, @/hooks/project.hooks, @/types/api/project.types.
- **src/components/office/dashboard/DashboardInfoDialog.tsx** — Komponen React Dashboard Info Dialog pada area office/dashboard. Simbol: DashboardInfoDialog. Relasi internal: @/components/ui/PageInfoDialog.
- **src/components/office/dashboard/DashboardKpiCards.tsx** — Komponen React Dashboard Kpi Cards pada area office/dashboard. Simbol: DashboardKpiCards. Relasi internal: @/types/api/dashboard.types.
- **src/components/office/dashboard/DashboardPanelToolbars.tsx** — Komponen React Dashboard Panel Toolbars pada area office/dashboard. Simbol: DashboardAreaToolbar, DashboardSupervisorToolbar, DisciplineTier. Relasi internal: @/components/ui/input, @/components/ui/SegmentedControl, @/types/api/dashboard.types.
- **src/components/office/dashboard/DashboardSystemOverviewPanel.tsx** — Komponen React Dashboard System Overview Panel pada area office/dashboard. Simbol: DashboardSystemOverviewPanel. Relasi internal: @/lib/validation/payment.validation, @/types/api/dashboard.types.
- **src/components/office/dashboard/DashboardSystemStatusBanner.tsx** — Komponen React Dashboard System Status Banner pada area office/dashboard. Simbol: countDashboardSystemAlerts, DashboardSystemStatusBanner. Relasi internal: @/lib/validation/payment.validation, @/types/api/dashboard.types.
- **src/components/office/dashboard/PdfExportDialog.tsx** — Komponen React Pdf Export Dialog pada area office/dashboard. Simbol: PdfExportDialog. Relasi internal: ./PdfExportReadinessPanel, @/components/field/project/ProjectFilePreviewDialog, @/components/ui/button, @/components/ui/dialog, @/components/ui/input, +7 relasi lain.
- **src/components/office/dashboard/PdfExportReadinessPanel.tsx** — Komponen React Pdf Export Readiness Panel pada area office/dashboard. Simbol: PdfExportReadinessPanel. Relasi internal: @/components/ui/StatusIndicator, @/hooks/dashboard.hooks, @/lib/validation/dashboard.validation, @/types/api/dashboard.types.
- **src/components/office/dashboard/SupervisorLatenessTable.tsx** — Komponen React Supervisor Lateness Table pada area office/dashboard. Simbol: SupervisorLatenessTable. Relasi internal: @/components/ui/StatusBadge, @/components/ui/StatusIndicator, @/components/ui/table, @/lib/utils/role, @/types/api/dashboard.types.
- **src/components/office/member/ConfirmToggleStatusDialog.tsx** — Komponen React Confirm Toggle Status Dialog pada area office/member. Simbol: ConfirmToggleStatusDialog. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/ModalContextStrip, @/lib/utils/role, @/types/api/user.types.
- **src/components/office/member/MemberContent.tsx** — Komponen React Member Content pada area office/member. Simbol: MemberContent. Relasi internal: ./ConfirmToggleStatusDialog, ./MemberFilters, ./MemberFormModal, ./MemberTable, ./ResetPasswordModal, +8 relasi lain.
- **src/components/office/member/MemberFilters.tsx** — Komponen React Member Filters pada area office/member. Simbol: MemberFilters. Relasi internal: @/components/ui/button, @/components/ui/input, @/components/ui/SegmentedControl, @/components/ui/select, @/hooks/use-debounced-value.hooks, +1 relasi lain.
- **src/components/office/member/MemberFormModal.tsx** — Komponen React Member Form Modal pada area office/member. Simbol: MemberFormModal. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/input, @/components/ui/label, @/components/ui/PasswordInput, +5 relasi lain.
- **src/components/office/member/MemberMobileCard.tsx** — Komponen React Member Mobile Card pada area office/member. Simbol: MemberMobileCard. Relasi internal: @/components/ui/button, @/components/ui/StatusIndicator, @/lib/utils/role, @/types/api/user.types.
- **src/components/office/member/MemberTable.tsx** — Komponen React Member Table pada area office/member. Simbol: MemberTable. Relasi internal: ./MemberMobileCard, @/components/ui/button, @/components/ui/ServerDataTable, @/components/ui/StatusIndicator, @/lib/utils/role, +3 relasi lain.
- **src/components/office/member/ResetPasswordModal.tsx** — Komponen React Reset Password Modal pada area office/member. Simbol: ResetPasswordModal. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/label, @/components/ui/ModalContextStrip, @/components/ui/PasswordInput, +3 relasi lain.
- **src/components/office/payment/PaymentPayeeFormModal.tsx** — Komponen React Payment Payee Form Modal pada area office/payment. Simbol: PaymentPayeeFormModal. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/input, @/components/ui/label, @/lib/validation/payment.validation, +1 relasi lain.
- **src/components/office/payment/PaymentPayeeList.tsx** — Komponen React Payment Payee List pada area office/payment. Simbol: PaymentPayeeList. Relasi internal: @/components/ui/AsyncStateView, @/components/ui/button, @/components/ui/input, @/lib/utils, @/lib/validation/payment.validation, +1 relasi lain.
- **src/components/office/payment/PaymentProofField.tsx** — Komponen React Payment Proof Field pada area office/payment. Simbol: PaymentProofField. Relasi internal: @/components/ui/button, @/components/ui/input, @/components/ui/label, @/lib/utils/project-file, @/types/api/payment.types, +1 relasi lain.
- **src/components/office/payment/PaymentRecordFormModal.tsx** — Komponen React Payment Record Form Modal pada area office/payment. Simbol: PaymentRecordFormModal. Relasi internal: ./PaymentProofField, @/components/field/project/ProjectFilePreviewDialog, @/components/ui/button, @/components/ui/dialog, @/components/ui/input, +7 relasi lain.
- **src/components/office/payment/PaymentRecordList.tsx** — Komponen React Payment Record List pada area office/payment. Simbol: PaymentRecordList. Relasi internal: ./PaymentRecordRows, @/components/ui/AsyncStateView, @/components/ui/button, @/components/ui/SegmentedControl, @/lib/validation/payment.validation, +1 relasi lain.
- **src/components/office/payment/PaymentRecordRows.tsx** — Komponen React Payment Record Rows pada area office/payment. Simbol: PaymentRecordRows. Relasi internal: @/components/field/project/ProjectFilePreviewDialog, @/components/ui/button, @/components/ui/StatusIndicator, @/components/ui/table, @/lib/utils/office-format, +4 relasi lain.
- **src/components/office/payment/PaymentSummaryCards.tsx** — Komponen React Payment Summary Cards pada area office/payment. Simbol: PaymentSummaryCards. Relasi internal: @/lib/validation/payment.validation.
- **src/components/office/payment/PaymentWorkspaceContent.tsx** — Komponen React Payment Workspace Content pada area office/payment. Simbol: PaymentWorkspaceContent. Relasi internal: ./PaymentPayeeFormModal, ./PaymentPayeeList, ./PaymentRecordFormModal, ./PaymentRecordList, ./PaymentSummaryCards, +9 relasi lain.
- **src/components/office/project/ArchiveYearTable.tsx** — Komponen React Archive Year Table pada area office/project. Simbol: ArchiveYearTable. Relasi internal: @/components/ui/button, @/components/ui/StatusIndicator, @/components/ui/table, @/lib/utils/office-format, @/types/api/project.types.
- **src/components/office/project/AreaCard.tsx** — Komponen React Area Card pada area office/project. Simbol: AreaCard. Relasi internal: @/components/ui/button, @/components/ui/StatusIndicator, @/lib/utils/office-format, @/lib/utils/role, @/types/api/area.types.
- **src/components/office/project/AreaFormModal.tsx** — Komponen React Area Form Modal pada area office/project. Simbol: AreaFormModal. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/input, @/components/ui/label, @/components/ui/select, +4 relasi lain.
- **src/components/office/project/AssignmentHistoryDrawer.tsx** — Komponen React Assignment History Drawer pada area office/project. Simbol: AssignmentHistoryDrawer. Relasi internal: @/components/ui/AsyncStateView, @/components/ui/dialog, @/components/ui/StatusIndicator, @/hooks/area.hooks, @/lib/utils/office-format, +1 relasi lain.
- **src/components/office/project/AssignSiteManagerModal.tsx** — Komponen React Assign Site Manager Modal pada area office/project. Simbol: AssignSiteManagerModal. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/input, @/components/ui/label, @/components/ui/select, +2 relasi lain.
- **src/components/office/project/AssignSupervisorModal.tsx** — Komponen React Assign Supervisor Modal pada area office/project. Simbol: AssignSupervisorModal. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/input, @/components/ui/label, @/components/ui/ModalContextStrip, +7 relasi lain.
- **src/components/office/project/ConfirmArchiveProjectDialog.tsx** — Komponen React Confirm Archive Project Dialog pada area office/project. Simbol: ConfirmArchiveProjectDialog. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/ModalContextStrip, @/types/api/project.types.
- **src/components/office/project/ConfirmCompleteProjectDialog.tsx** — Komponen React Confirm Complete Project Dialog pada area office/project. Simbol: ConfirmCompleteProjectDialog. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/ModalContextStrip, @/types/api/project.types.
- **src/components/office/project/ProjectArchiveContent.tsx** — Komponen React Project Archive Content pada area office/project. Simbol: ProjectArchiveContent. Relasi internal: ./ArchiveYearTable, ./RestoreProjectDialog, @/components/ui/AsyncStateView, @/components/ui/input, @/components/ui/PageHeader, +8 relasi lain.
- **src/components/office/project/ProjectDetailContent.tsx** — Komponen React Project Detail Content pada area office/project. Simbol: ProjectDetailContent. Relasi internal: ./AreaCard, ./AreaFormModal, ./AssignmentHistoryDrawer, ./AssignSiteManagerModal, ./AssignSupervisorModal, +12 relasi lain.
- **src/components/office/project/ProjectDetailHeader.tsx** — Komponen React Project Detail Header pada area office/project. Simbol: ProjectDetailHeader. Relasi internal: @/components/ui/button, @/components/ui/StatusIndicator, @/lib/utils, @/lib/utils/office-format, @/types/api/project.types.
- **src/components/office/project/ProjectFilters.tsx** — Komponen React Project Filters pada area office/project. Simbol: ProjectFilters. Relasi internal: @/components/ui/button, @/components/ui/input, @/components/ui/select, @/hooks/use-debounced-value.hooks, @/types/api/project.types.
- **src/components/office/project/ProjectFormModal.tsx** — Komponen React Project Form Modal pada area office/project. Simbol: ProjectFormModal. Relasi internal: ./ProjectScheduleSection, @/components/ui/button, @/components/ui/dialog, @/components/ui/input, @/components/ui/label, +2 relasi lain.
- **src/components/office/project/ProjectLifecycleDialogs.tsx** — Komponen React Project Lifecycle Dialogs pada area office/project. Simbol: ProjectLifecycleDialogs. Relasi internal: ./ConfirmArchiveProjectDialog, ./ConfirmCompleteProjectDialog, ./RestoreProjectDialog, @/types/api/project.types.
- **src/components/office/project/ProjectListContent.tsx** — Komponen React Project List Content pada area office/project. Simbol: ProjectListContent. Relasi internal: ./ConfirmArchiveProjectDialog, ./ProjectFilters, ./ProjectFormModal, ./ProjectTable, @/components/layout/floating-add-project.helpers, +8 relasi lain.
- **src/components/office/project/ProjectMobileCard.tsx** — Komponen React Project Mobile Card pada area office/project. Simbol: ProjectMobileCard. Relasi internal: @/components/ui/button, @/components/ui/StatusIndicator, @/lib/utils/office-format, @/types/api/project.types.
- **src/components/office/project/ProjectScheduleSection.tsx** — Komponen React Project Schedule Section pada area office/project. Simbol: ProjectScheduleSection. Relasi internal: ./RoutineHolidaysField, @/components/ui/input, @/components/ui/label, @/components/ui/SegmentedControl, @/components/ui/select, +2 relasi lain.
- **src/components/office/project/ProjectTable.tsx** — Komponen React Project Table pada area office/project. Simbol: ProjectTable. Relasi internal: ./ProjectMobileCard, @/components/ui/button, @/components/ui/ServerDataTable, @/components/ui/StatusIndicator, @/lib/utils/office-format, +2 relasi lain.
- **src/components/office/project/RestoreProjectDialog.tsx** — Komponen React Restore Project Dialog pada area office/project. Simbol: RestoreProjectDialog. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/label, @/components/ui/ModalContextStrip, @/components/ui/SegmentedControl, +2 relasi lain.
- **src/components/office/project/RoutineHolidaysField.tsx** — Komponen React Routine Holidays Field pada area office/project. Simbol: RoutineHolidaysField. Relasi internal: @/components/ui/label, @/lib/utils, @/lib/validation/project.validation.
- **src/components/office/report/FieldReportDetailView.tsx** — Komponen React Field Report Detail View pada area office/report. Simbol: FieldReportDetailView. Relasi internal: ./FieldReportPhotoGallery, ./ReportDetailIdentity, ./ReportDetailSectionCard, ./ReportNarrativeCards, ./ReportSummaryCard, +1 relasi lain.
- **src/components/office/report/FieldReportPhotoGallery.tsx** — Komponen React Field Report Photo Gallery pada area office/report. Simbol: FieldReportPhotoGallery. Relasi internal: ./ReportDetailSectionCard, ./ReportPhotoPreviewDialog, @/components/ui/dialog, @/components/ui/StoredFileImage, @/lib/utils/office-format, +1 relasi lain.
- **src/components/office/report/MonthYearSelect.tsx** — Komponen React Month Year Select pada area office/report. Simbol: MonthYearSelect. Relasi internal: @/components/ui/select.
- **src/components/office/report/OfficeReportFilters.tsx** — Komponen React Office Report Filters pada area office/report. Simbol: OfficeReportFilters. Relasi internal: ./ReportFilterControls, @/components/ui/input, @/components/ui/select, @/hooks/area.hooks, @/hooks/project.hooks, +3 relasi lain.
- **src/components/office/report/OfficeReportListContent.tsx** — Komponen React Office Report List Content pada area office/report. Simbol: OfficeReportListContent. Relasi internal: ./OfficeReportFilters, ./OfficeReportTable, ./ReportPdfExportControl, @/components/ui/AsyncStateView, @/components/ui/button, +6 relasi lain.
- **src/components/office/report/OfficeReportTable.tsx** — Komponen React Office Report Table pada area office/report. Simbol: OfficeReportTable. Relasi internal: @/components/ui/ServerDataTable, @/components/ui/StatusIndicator, @/lib/utils/office-format, @/lib/utils/role, @/types/api, +1 relasi lain.
- **src/components/office/report/OfficeSiteManagerReportViews.tsx** — Komponen React Office Site Manager Report Views pada area office/report. Simbol: OfficeSiteManagerReportDetailView, OfficeSiteManagerReportListView. Relasi internal: @/components/site-manager/report/SiteManagerReportDetail, @/components/site-manager/report/SiteManagerReportHistory, @/components/ui/button, @/components/ui/PageHeader, @/components/ui/PageInfoDialog, +1 relasi lain.
- **src/components/office/report/PeriodPdfExportContent.tsx** — Komponen React Period Pdf Export Content pada area office/report. Simbol: PeriodPdfExportContent. Relasi internal: ./MonthYearSelect, ./PeriodPdfSummaryCard, ./PeriodReportPreviewPanel, @/components/field/project/ProjectFilePreviewDialog, @/components/ui/button, +9 relasi lain.
- **src/components/office/report/PeriodPdfSummaryCard.tsx** — Komponen React Period Pdf Summary Card pada area office/report. Simbol: PeriodPdfSummaryCard. Relasi internal: @/lib/utils/office-format, @/types/api/project.types.
- **src/components/office/report/PeriodReportPreviewPanel.tsx** — Komponen React Period Report Preview Panel pada area office/report. Simbol: PeriodDailyPreviewPanel, PeriodMonthlyPreviewPanel. Relasi internal: ./OfficeReportTable, @/components/ui/AsyncStateView, @/components/ui/table, @/hooks/report.hooks, @/lib/api/pdf-export.api.
- **src/components/office/report/ReportDetailContent.tsx** — Komponen React Report Detail Content pada area office/report. Simbol: ReportDetailContent. Relasi internal: ./FieldReportDetailView, ./ReportDetailSkeleton, ./ReportDetailView, ./SingleReportPdfButton, @/components/ui/AsyncStateView, +6 relasi lain.
- **src/components/office/report/ReportDetailIdentity.tsx** — Komponen React Report Detail Identity pada area office/report. Simbol: ReportDetailIdentity. Relasi internal: @/components/ui/badge, @/lib/utils/office-format, @/types/api/report.types.
- **src/components/office/report/ReportDetailSectionCard.tsx** — Komponen React Report Detail Section Card pada area office/report. Simbol: ReportDetailSectionCard. Relasi internal: @/components/ui/card.
- **src/components/office/report/ReportDetailSkeleton.tsx** — Komponen React Report Detail Skeleton pada area office/report. Simbol: ReportDetailSkeleton. Relasi internal: @/components/ui/card, @/components/ui/skeleton.
- **src/components/office/report/ReportDetailView.tsx** — Komponen React Report Detail View pada area office/report. Simbol: ReportDetailView. Relasi internal: ./ReportPhotoGallery, @/components/ui/StatusIndicator, @/lib/api/api-surface, @/lib/utils/office-format, @/types/api/report.types.
- **src/components/office/report/ReportFilterControls.tsx** — Komponen React Report Filter Controls pada area office/report. Simbol: ReportMobileSearchBar, ReportSecondaryFilterRow. Relasi internal: @/components/ui/button, @/components/ui/input, @/components/ui/select, @/types/api/report.types.
- **src/components/office/report/ReportNarrativeCards.tsx** — Komponen React Report Narrative Cards pada area office/report. Simbol: ReportNarrativeCards. Relasi internal: ./ReportDetailSectionCard, @/types/api/report.types.
- **src/components/office/report/ReportPdfExportControl.tsx** — Komponen React Report Pdf Export Control pada area office/report. Simbol: ReportPdfExportControl. Relasi internal: @/components/office/dashboard/PdfExportDialog, @/components/ui/button.
- **src/components/office/report/ReportPhotoGallery.tsx** — Komponen React Report Photo Gallery pada area office/report. Simbol: ReportPhotoGallery. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/StoredFileImage, @/types/api/report.types.
- **src/components/office/report/ReportPhotoPreviewDialog.tsx** — Komponen React Report Photo Preview Dialog pada area office/report. Simbol: ReportPhotoPreviewDialog. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/StoredFileImage, @/types/api/report.types.
- **src/components/office/report/ReportSummaryCard.tsx** — Komponen React Report Summary Card pada area office/report. Simbol: ReportSummaryCard. Relasi internal: ./ReportDetailSectionCard, @/types/api/report.types.
- **src/components/office/report/SingleReportPdfButton.tsx** — Komponen React Single Report Pdf Button pada area office/report. Simbol: SingleReportPdfButton. Relasi internal: @/components/field/project/ProjectFilePreviewDialog, @/components/ui/button, @/hooks/dashboard.hooks, @/types/project-file.types.
- **src/components/project/comms/CommsAttachmentField.tsx** — Komponen React Comms Attachment Field pada area project/comms. Simbol: CommsAttachmentField. Relasi internal: @/components/ui/button, @/components/ui/input, @/components/ui/label, @/lib/utils/project-file, @/lib/validation/comms.validation, +2 relasi lain.
- **src/components/project/comms/CommsContent.tsx** — Komponen React Comms Content pada area project/comms. Simbol: CommsContent. Relasi internal: ./CommsEntryRow, ./CommsFiltersBar, ./CommsFormModal, @/components/ui/AsyncStateView, @/components/ui/button, +10 relasi lain.
- **src/components/project/comms/CommsEntryRow.tsx** — Komponen React Comms Entry Row pada area project/comms. Simbol: CommsEntryRow. Relasi internal: @/components/field/project/ProjectFilePreviewDialog, @/components/ui/button, @/lib/utils/office-format, @/lib/utils/project-file, @/lib/utils/role, +3 relasi lain.
- **src/components/project/comms/CommsFiltersBar.tsx** — Komponen React Comms Filters Bar pada area project/comms. Simbol: CommsFiltersBar. Relasi internal: @/components/ui/button, @/components/ui/input, @/components/ui/select, @/types/api/comms.types.
- **src/components/project/comms/CommsFormModal.tsx** — Komponen React Comms Form Modal pada area project/comms. Simbol: CommsFormModal. Relasi internal: ./CommsAttachmentField, @/components/field/project/ProjectFilePreviewDialog, @/components/ui/button, @/components/ui/dialog, @/components/ui/input, +8 relasi lain.
- **src/components/project/comms/FieldCommsDocumentsContent.tsx** — Komponen React Field Comms Documents Content pada area project/comms. Simbol: FieldCommsDocumentsContent. Relasi internal: @/components/field/project/ProjectFileCard, @/components/field/project/ProjectFilePreviewDialog, @/components/ui/AsyncStateView, @/components/ui/ErrorState, @/components/ui/input, +8 relasi lain.
- **src/components/project/document-out/ConfirmDeleteDocumentDialog.tsx** — Komponen React Confirm Delete Document Dialog pada area project/document-out. Simbol: ConfirmDeleteDocumentDialog. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/ModalContextStrip, @/lib/utils/office-format, @/lib/validation/project-document.validation, +1 relasi lain.
- **src/components/project/document-out/DocumentOutContent.tsx** — Komponen React Document Out Content pada area project/document-out. Simbol: DocumentOutContent. Relasi internal: ./ConfirmDeleteDocumentDialog, ./DocumentOutList, @/components/ui/AsyncStateView, @/components/ui/input, @/components/ui/PageHeader, +7 relasi lain.
- **src/components/project/document-out/DocumentOutList.tsx** — Komponen React Document Out List pada area project/document-out. Simbol: DocumentOutList. Relasi internal: @/components/field/project/ProjectFilePreviewDialog, @/components/ui/button, @/components/ui/table, @/lib/utils/office-format, @/lib/utils/project-file, +2 relasi lain.
- **src/components/project/drawing/ConfirmArchiveDrawingDialog.tsx** — Komponen React Confirm Archive Drawing Dialog pada area project/drawing. Simbol: ConfirmArchiveDrawingDialog. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/ModalContextStrip, @/lib/utils/office-format, @/types/api/drawing.types.
- **src/components/project/drawing/DrawingGalleryContent.tsx** — Komponen React Drawing Gallery Content pada area project/drawing. Simbol: DrawingGalleryContent. Relasi internal: ./ConfirmArchiveDrawingDialog, ./DrawingPreviewModal, @/components/ui/AsyncStateView, @/components/ui/button, @/components/ui/input, +13 relasi lain.
- **src/components/project/drawing/DrawingPreviewModal.tsx** — Komponen React Drawing Preview Modal pada area project/drawing. Simbol: DrawingPreviewModal. Relasi internal: @/components/ui/button, @/components/ui/dialog, @/components/ui/StoredFileImage, @/lib/api/file.api, @/lib/utils/office-format, +1 relasi lain.
- **src/components/project/drawing/FieldDrawingListContent.tsx** — Komponen React Field Drawing List Content pada area project/drawing. Simbol: FieldDrawingListContent. Relasi internal: @/components/field/project/ProjectFileCard, @/components/field/project/ProjectFilePreviewDialog, @/components/ui/AsyncStateView, @/components/ui/input, @/hooks/drawing.hooks, +4 relasi lain.
- **src/components/providers/AppProviders.tsx** — Komponen React App Providers pada area providers/AppProviders.tsx. Simbol: AppProviders. Relasi internal: @/components/ui/sonner, @/lib/api/file-cache, @/stores/auth.store.
- **src/components/routing/LegacyProjectRedirect.tsx** — Komponen React Legacy Project Redirect pada area routing/LegacyProjectRedirect.tsx. Simbol: LegacyProjectRedirect. Relasi internal: @/lib/routing/legacy-project-path, @/stores/auth.store.
- **src/components/shared/WorkspaceRouteSlot.tsx** — Komponen React Workspace Route Slot pada area shared/WorkspaceRouteSlot.tsx. Simbol: WorkspaceRouteSlot. Relasi internal: @/components/ui/PageHeader, @/components/ui/PageInfoDialog.
- **src/components/ShinyText.jsx** — Komponen teks dekoratif/animasi ShinyText. Simbol: ShinyText. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/site-manager/home/SiteManagerHomeContent.tsx** — Komponen React Site Manager Home Content pada area site-manager/home. Simbol: SiteManagerHomeContent. Relasi internal: @/components/ui/AsyncStateView, @/components/ui/button, @/components/ui/card, @/hooks/field-bootstrap.hooks, @/lib/utils.
- **src/components/site-manager/project/SiteManagerProjectList.tsx** — Komponen React Site Manager Project List pada area site-manager/project. Simbol: SiteManagerProjectList. Relasi internal: @/components/ui/AsyncStateView, @/components/ui/card, @/hooks/field-bootstrap.hooks, @/lib/utils.
- **src/components/site-manager/report/SiteManagerObligationList.tsx** — Komponen React Site Manager Obligation List pada area site-manager/report. Simbol: SiteManagerObligationList. Relasi internal: @/components/ui/AsyncStateView, @/components/ui/badge, @/components/ui/button, @/components/ui/card, @/hooks/site-manager-report.hooks, +1 relasi lain.
- **src/components/site-manager/report/SiteManagerReportDetail.tsx** — Komponen React Site Manager Report Detail pada area site-manager/report. Simbol: SiteManagerReportDetail. Relasi internal: @/components/ui/AsyncStateView, @/components/ui/StatusIndicator, @/components/ui/StoredFileImage, @/hooks/site-manager-report.hooks, @/lib/api/api-surface.
- **src/components/site-manager/report/SiteManagerReportForm.tsx** — Komponen React Site Manager Report Form pada area site-manager/report. Simbol: SiteManagerReportForm. Relasi internal: @/components/ui/button, @/components/ui/card, @/hooks/field-bootstrap.hooks, @/hooks/site-manager-report.hooks, @/lib/api/upload.api, +2 relasi lain.
- **src/components/site-manager/report/SiteManagerReportHistory.tsx** — Komponen React Site Manager Report History pada area site-manager/report. Simbol: SiteManagerReportHistory. Relasi internal: @/components/ui/AsyncStateView, @/components/ui/button, @/components/ui/StatusIndicator, @/hooks/site-manager-report.hooks, @/lib/api/api-surface, +1 relasi lain.
- **src/components/site-manager/report/SupervisorReportList.tsx** — Komponen React Supervisor Report List pada area site-manager/report. Simbol: SupervisorReportList. Relasi internal: @/components/ui/button, @/components/ui/card, @/hooks/report.hooks.
- **src/components/ui/accordion.tsx** — Komponen React accordion pada area ui/accordion.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/ui/aspect-ratio.tsx** — Komponen React aspect ratio pada area ui/aspect-ratio.tsx. Simbol: AspectRatio. Relasi internal: @/lib/utils.
- **src/components/ui/AsyncStateView.tsx** — Komponen React Async State View pada area ui/AsyncStateView.tsx. Simbol: AsyncStateView, TableSkeleton. Relasi internal: ./EmptyState, ./ErrorState, ./skeleton.
- **src/components/ui/badge.tsx** — Komponen React badge pada area ui/badge.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/ui/button-group.tsx** — Komponen React button group pada area ui/button-group.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: @/lib/utils.
- **src/components/ui/button.tsx** — Komponen React button pada area ui/button.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/ui/card.tsx** — Komponen React card pada area ui/card.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/ui/combobox.tsx** — Komponen React combobox pada area ui/combobox.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: @/components/ui/button, @/components/ui/input-group.
- **src/components/ui/dialog.tsx** — Komponen React dialog pada area ui/dialog.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: @/components/ui/button.
- **src/components/ui/EmptyState.tsx** — Komponen React Empty State pada area ui/EmptyState.tsx. Simbol: EmptyState. Relasi internal: @/components/ui/card, @/lib/utils.
- **src/components/ui/ErrorState.tsx** — Komponen React Error State pada area ui/ErrorState.tsx. Simbol: ErrorState. Relasi internal: @/components/ui/button, @/components/ui/card, @/lib/utils.
- **src/components/ui/input-group.tsx** — Komponen React input group pada area ui/input-group.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: @/components/ui/button, @/components/ui/input, @/components/ui/textarea.
- **src/components/ui/input.tsx** — Komponen React input pada area ui/input.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/ui/label.tsx** — Komponen React label pada area ui/label.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/ui/ModalContextStrip.tsx** — Komponen React Modal Context Strip pada area ui/ModalContextStrip.tsx. Simbol: ModalContextStrip, ModalMetricStrip, ModalNoteBox. Relasi internal: @/lib/utils.
- **src/components/ui/PageHeader.tsx** — Komponen React Page Header pada area ui/PageHeader.tsx. Simbol: PageHeader. Relasi internal: @/lib/utils.
- **src/components/ui/PageInfoDialog.tsx** — Komponen React Page Info Dialog pada area ui/PageInfoDialog.tsx. Simbol: PageInfoDialog, PageInfoDialogProps. Relasi internal: @/components/ui/button, @/components/ui/dialog.
- **src/components/ui/pagination.tsx** — Komponen React pagination pada area ui/pagination.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: @/components/ui/button.
- **src/components/ui/PaginationPageSizeSelect.tsx** — Komponen React Pagination Page Size Select pada area ui/PaginationPageSizeSelect.tsx. Simbol: PaginationPageSizeSelect. Relasi internal: @/components/ui/select.
- **src/components/ui/PasswordInput.tsx** — Komponen React Password Input pada area ui/PasswordInput.tsx. Simbol: PasswordInput. Relasi internal: @/components/ui/input, @/lib/utils.
- **src/components/ui/SegmentedControl.tsx** — Komponen React Segmented Control pada area ui/SegmentedControl.tsx. Simbol: SegmentedControl, SegmentedOption. Relasi internal: @/lib/utils.
- **src/components/ui/select.tsx** — Komponen React select pada area ui/select.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/ui/ServerDataTable.tsx** — Komponen React Server Data Table pada area ui/ServerDataTable.tsx. Simbol: DataColumn, ServerDataTable. Relasi internal: ./ServerPagination, @/components/ui/table, @/lib/utils, @/types/api.
- **src/components/ui/ServerPagination.tsx** — Komponen React Server Pagination pada area ui/ServerPagination.tsx. Simbol: DEFAULT_PAGE_SIZE_OPTIONS, ServerPagination, ServerPaginationProps. Relasi internal: ./PaginationPageSizeSelect, @/components/ui/pagination, @/types/api.
- **src/components/ui/sheet.tsx** — Komponen React sheet pada area ui/sheet.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: @/components/ui/button.
- **src/components/ui/sidebar-context.tsx** — Komponen React sidebar context pada area ui/sidebar-context.tsx. Simbol: SidebarProvider, useSidebar. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/ui/sidebar.tsx** — Komponen React sidebar pada area ui/sidebar.tsx. Simbol: Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, +4 lainnya. Relasi internal: ./sidebar-context, @/components/ui/button, @/components/ui/sheet, @/lib/utils.
- **src/components/ui/skeleton.tsx** — Komponen React skeleton pada area ui/skeleton.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/ui/sonner.tsx** — Komponen React sonner pada area ui/sonner.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/ui/StatusBadge.tsx** — Komponen React Status Badge pada area ui/StatusBadge.tsx. Simbol: StatusBadge, StatusTone. Relasi internal: @/components/ui/badge, @/lib/utils.
- **src/components/ui/StatusIndicator.tsx** — Komponen React Status Indicator pada area ui/StatusIndicator.tsx. Simbol: StatusIndicator. Relasi internal: @/components/ui/StatusBadge, @/lib/utils.
- **src/components/ui/StoredFileImage.tsx** — Komponen React Stored File Image pada area ui/StoredFileImage.tsx. Simbol: StoredFileImage, StoredFileImageProps. Relasi internal: @/components/ui/skeleton, @/hooks/use-stored-file-url.hooks, @/lib/api/file-cache.
- **src/components/ui/table.tsx** — Komponen React table pada area ui/table.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/ui/tabs.tsx** — Komponen React tabs pada area ui/tabs.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/ui/textarea.tsx** — Komponen React textarea pada area ui/textarea.tsx. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/components/ui/UnderlineTabsNav.tsx** — Komponen React Underline Tabs Nav pada area ui/UnderlineTabsNav.tsx. Simbol: UnderlineTabItem, UnderlineTabsBar. Relasi internal: @/lib/utils.
- **src/hooks/agent-payment.hooks.ts** — Custom hook untuk state/query/mutation domain agent-payment. Simbol: AGENT_PAYMENTS_QUERY_KEY, useAgentDetailQuery, useAgentListQuery, useAgentNoteMutations, useAgentNotesQuery, useAgentPaymentsQuery, useCreateAgentMutation, useCreateAgentPaymentMutation, +3 lainnya. Relasi internal: @/hooks/dashboard.hooks, @/lib/api/agent-payment.api, @/types/api/agent-payment.types, @/types/api/payment.types.
- **src/hooks/area.hooks.ts** — Custom hook untuk state/query/mutation domain area. Simbol: AREAS_QUERY_KEY, useAreaAssignmentsQuery, useAssignSiteManagerMutation, useAssignSupervisorMutation, useCreateAreaMutation, useProjectAreasQuery, useUpdateAreaMutation. Relasi internal: @/hooks/project.hooks, @/lib/api/api-surface, @/lib/api/area.api, @/types/api/area.types.
- **src/hooks/auth.hooks.ts** — Custom hook untuk state/query/mutation domain auth. Simbol: AUTH_QUERY_KEY, useLoginMutation, useLogoutMutation, useMeQuery. Relasi internal: @/lib/api/auth.api, @/stores/auth.store, @/types/api/auth.types.
- **src/hooks/comms.hooks.ts** — Custom hook untuk state/query/mutation domain comms. Simbol: COMMS_QUERY_KEY, useCommsAttachmentUpload, useCreateCommsMutation, useProjectCommsQuery, useUpdateCommsMutation. Relasi internal: @/lib/api/api-surface, @/lib/api/comms.api, @/lib/validation/comms.validation, @/types/api/comms.types.
- **src/hooks/dashboard.hooks.ts** — Custom hook untuk state/query/mutation domain dashboard. Simbol: DASHBOARD_QUERY_KEYS, useDashboardSummary, useExportDailyReportPdfMutation, useFetchDailyReportPdfMutation, useFetchDailyReportRangePdfMutation, useFetchMonthlyReportPdfMutation, useFetchSingleReportPdfMutation, useSupervisorLateness. Relasi internal: @/lib/api/dashboard.api, @/lib/api/pdf-export.api.
- **src/hooks/drawing.hooks.ts** — Custom hook untuk state/query/mutation domain drawing. Simbol: DRAWINGS_QUERY_KEY, useArchiveDrawingMutation, useDrawingUpload, useProjectDrawingsQuery. Relasi internal: @/lib/api/api-surface, @/lib/api/drawing.api, @/lib/validation/drawing.validation, @/types/api/drawing.types.
- **src/hooks/expense.hooks.ts** — Custom hook untuk state/query/mutation domain expense. Simbol: EXPENSE_QUERY_KEY, useCreateExpenseMutation, useExpenseListQuery, useExpenseSummaryQuery. Relasi internal: @/lib/api/api-surface, @/lib/api/expense.api, @/types/api/expense.types.
- **src/hooks/field-bootstrap.hooks.ts** — Custom hook untuk state/query/mutation domain field-bootstrap. Simbol: FIELD_BOOTSTRAP_QUERY_KEY, useFieldBootstrapQuery. Relasi internal: @/lib/api/field-bootstrap.api.
- **src/hooks/payment.hooks.ts** — Custom hook untuk state/query/mutation domain payment. Simbol: PAYMENTS_QUERY_KEY, useCreatePayeeMutation, useCreatePaymentRecordMutation, usePayeeRecordsQuery, usePaymentPeopleQuery, usePaymentProofUpload, useUpdatePaymentRecordMutation. Relasi internal: @/lib/api/payment.api, @/lib/validation/payment.validation, @/types/api/payment.types.
- **src/hooks/project-document.hooks.ts** — Custom hook untuk state/query/mutation domain project-document. Simbol: PROJECT_DOCUMENTS_QUERY_KEY, useDeleteProjectDocumentMutation, useProjectDocumentsQuery, useProjectDocumentUpload. Relasi internal: @/lib/api/project-document.api, @/lib/validation/project-document.validation, @/types/api/project-document.types.
- **src/hooks/project.hooks.ts** — Custom hook untuk state/query/mutation domain project. Simbol: ARCHIVED_PROJECTS_QUERY_KEY, PROJECTS_QUERY_KEY, useArchivedProjectsQuery, useArchiveProjectMutation, useCompleteProjectMutation, useCreateProjectMutation, useProjectDetailQuery, useProjectsQuery, +2 lainnya. Relasi internal: @/lib/api/api-surface, @/lib/api/project.api, @/types/api/project.types.
- **src/hooks/report-lock.hooks.ts** — Custom hook untuk state/query/mutation domain report-lock. Simbol: MY_AREAS_STATUS_QUERY_KEY, MY_REPORT_WORK_ITEMS_QUERY_KEY, useMyAreasStatusQuery, useMyReportWorkItemsQuery. Relasi internal: @/lib/api/report-lock.api, @/types/api/report-lock.types.
- **src/hooks/report.hooks.ts** — Custom hook untuk state/query/mutation domain report. Simbol: refreshSupervisorReportQueries, REPORTS_QUERY_KEY, useArchivedReportsQuery, useMyReportHistoryQuery, useOfficeReportsQuery, useReportDetailQuery, useSubmitNewReportMutation. Relasi internal: @/hooks/report-lock.hooks, @/lib/api/api-surface, @/lib/api/report.api, @/types/api/report.types.
- **src/hooks/site-manager-report.hooks.ts** — Custom hook untuk state/query/mutation domain site-manager-report. Simbol: SITE_MANAGER_REPORT_QUERY_KEY, useCreateSiteManagerReportMutation, useSiteManagerReportDetailQuery, useSiteManagerReportHistoryQuery, useSiteManagerReportObligationsQuery. Relasi internal: @/lib/api/api-surface, @/lib/api/site-manager-report.api, @/types/api/site-manager-report.types.
- **src/hooks/upload-queue.hooks.ts** — Custom hook untuk state/query/mutation domain upload-queue. Simbol: usePhotoUploadQueue. Relasi internal: @/lib/api/upload.api, @/lib/session/supervisor-report-session, @/lib/utils/report-photo-queue, @/lib/validation/upload.validation, @/types/api/upload.types.
- **src/hooks/use-debounced-value.hooks.ts** — Custom hook untuk state/query/mutation domain use-debounced-value. Simbol: useDebouncedValue. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/hooks/use-stored-file-url.hooks.ts** — Custom hook untuk state/query/mutation domain use-stored-file-url. Simbol: StoredFileUrlState, useStoredFileUrl, UseStoredFileUrlOptions. Relasi internal: @/lib/api/file-cache, @/lib/api/file.api.
- **src/hooks/use-supervisor-report-draft.hooks.ts** — Custom hook untuk state/query/mutation domain use-supervisor-report-draft. Simbol: useSupervisorReportDraft. Relasi internal: @/lib/session/supervisor-report-session, @/lib/validation/report.validation, @/types/api/upload.types.
- **src/hooks/user.hooks.ts** — Custom hook untuk state/query/mutation domain user. Simbol: useCreateUserMutation, useResetPasswordMutation, USERS_QUERY_KEY, useToggleUserStatusMutation, useUpdateUserMutation, useUsersQuery. Relasi internal: @/lib/api/user.api, @/types/api/user.types.
- **src/lib/api/agent-payment.api.ts** — Modul HTTP/API domain agent-payment. Simbol: agentPaymentApi. Relasi internal: ./axios, ./upload.api, @/types/api, @/types/api/agent-payment.types, @/types/api/payment.types.
- **src/lib/api/api-error.ts** — Modul HTTP/API domain api-error.ts. Simbol: ApiError. Relasi internal: @/types/api.
- **src/lib/api/api-surface.ts** — Modul HTTP/API domain api-surface.ts. Simbol: ApiSurface, apiSurfacePath. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/lib/api/area.api.ts** — Modul HTTP/API domain area. Simbol: areaApi. Relasi internal: ./api-surface, ./axios, @/types/api, @/types/api/area.types.
- **src/lib/api/auth.api.ts** — Modul HTTP/API domain auth. Simbol: AuthApi. Relasi internal: ./axios, @/types/api, @/types/api/auth.types.
- **src/lib/api/axios.ts** — Modul HTTP/API domain axios.ts. Simbol: api. Relasi internal: ./api-error, @/stores/auth.store, @/types/api, @/types/api/auth.types.
- **src/lib/api/comms.api.ts** — Modul HTTP/API domain comms. Simbol: commsApi. Relasi internal: ./api-surface, ./axios, ./upload.api, @/types/api, @/types/api/comms.types, +1 relasi lain.
- **src/lib/api/dashboard.api.ts** — Modul HTTP/API domain dashboard. Simbol: dashboardApi, DashboardSummaryParams, SupervisorLatenessParams. Relasi internal: @/lib/api/axios, @/types/api, @/types/api/dashboard.types.
- **src/lib/api/drawing.api.ts** — Modul HTTP/API domain drawing. Simbol: drawingApi. Relasi internal: ./api-surface, ./axios, ./upload.api, @/types/api, @/types/api/drawing.types.
- **src/lib/api/expense.api.ts** — Modul HTTP/API domain expense. Simbol: expenseApi. Relasi internal: ./api-surface, ./axios, @/types/api, @/types/api/expense.types.
- **src/lib/api/field-bootstrap.api.ts** — Modul HTTP/API domain field-bootstrap. Simbol: fieldBootstrapApi. Relasi internal: ./axios, @/types/api, @/types/api/field-bootstrap.types.
- **src/lib/api/file-cache.ts** — Modul HTTP/API domain file-cache.ts. Simbol: buildStoredFilePath, CachedStoredFile, clearStoredFileCache, getCachedStoredFile, getPreviewFallbackStoredFile, loadStoredFile, retainStoredFileUrl, StoredFileVariant. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/lib/api/file.api.ts** — Modul HTTP/API domain file. Simbol: fileApi. Relasi internal: ./axios, ./file-cache.
- **src/lib/api/payment.api.ts** — Modul HTTP/API domain payment. Simbol: paymentApi. Relasi internal: ./axios, ./upload.api, @/types/api, @/types/api/payment.types.
- **src/lib/api/pdf-export.api.ts** — Modul HTTP/API domain pdf-export. Simbol: DailyRangePdfParams, ExportPdfParams, GeneratedPdfFile, MonthlyAreaMetricsItem, MonthlyPdfParams, MonthlyReportSummaryResponse, pdfExportApi, savePdfBlob. Relasi internal: @/lib/api/api-error, @/lib/api/axios, @/types/api.
- **src/lib/api/project-document.api.ts** — Modul HTTP/API domain project-document. Simbol: projectDocumentApi. Relasi internal: ./axios, ./upload.api, @/types/api, @/types/api/project-document.types, @/types/api/upload.types.
- **src/lib/api/project.api.ts** — Modul HTTP/API domain project. Simbol: projectApi. Relasi internal: ./api-surface, ./axios, @/types/api, @/types/api/project.types.
- **src/lib/api/report-lock.api.ts** — Modul HTTP/API domain report-lock. Simbol: ReportLockApi. Relasi internal: ./axios, @/types/api, @/types/api/report-lock.types.
- **src/lib/api/report.api.ts** — Modul HTTP/API domain report. Simbol: ReportApi. Relasi internal: ./api-surface, ./axios, @/types/api, @/types/api/report.types.
- **src/lib/api/site-manager-report.api.ts** — Modul HTTP/API domain site-manager-report. Simbol: siteManagerReportApi. Relasi internal: ./api-surface, ./axios, @/types/api, @/types/api/site-manager-report.types.
- **src/lib/api/upload.api.ts** — Modul HTTP/API domain upload. Simbol: UploadApi. Relasi internal: ./api-error, ./api-surface, ./axios, @/types/api, @/types/api/upload.types.
- **src/lib/api/user.api.ts** — Modul HTTP/API domain user. Simbol: userApi. Relasi internal: ./axios, @/types/api, @/types/api/user.types.
- **src/lib/motion/animation.config.ts** — Helper frontend pada area lib/motion. Simbol: APP_MOTION. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/lib/routing/legacy-project-path.ts** — Helper frontend pada area lib/routing. Simbol: resolveLegacyProjectPath. Relasi internal: @/lib/utils/role, @/types/api/auth.types.
- **src/lib/routing/office-report-query.ts** — Helper frontend pada area lib/routing. Simbol: DEFAULT_OFFICE_REPORT_FILTERS, hasActiveOfficeReportFilters, parseOfficeReportSearchParams, serializeOfficeReportQuery. Relasi internal: @/types/api/report.types.
- **src/lib/session/supervisor-report-session.ts** — Helper frontend pada area lib/session. Simbol: PersistedReportPhoto, readSupervisorReportDraft, removeSupervisorReportDraft, SupervisorReportDraft, supervisorReportDraftKey, writeSupervisorReportDraft. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/lib/utils.ts** — Helper frontend pada area lib. Simbol: tidak ada deklarasi export bernama yang terdeteksi. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/lib/utils/office-format.ts** — Helper frontend pada area lib/utils. Simbol: formatDateTimeId, formatIdDate, formatIdr, formatShortTimezone, formatTimeInTimezone, getTodayInJakarta. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/lib/utils/photo-exif.ts** — Helper frontend pada area lib/utils. Simbol: normalizeExifTimestamp, PhotoExifReadResult, readPhotoTakenAt. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/lib/utils/project-file.ts** — Helper frontend pada area lib/utils. Simbol: canPreviewProjectFile, openProjectFile. Relasi internal: @/lib/api/file.api, @/types/project-file.types.
- **src/lib/utils/project-status.ts** — Helper frontend pada area lib/utils. Simbol: projectStatusLabel. Relasi internal: @/types/api/project.types.
- **src/lib/utils/report-photo-queue.ts** — Helper frontend pada area lib/utils. Simbol: applyQueueItemPatch, buildReportPhotoInputs, prepareCancellableReportPhoto, prepareReportPhoto, prepareRetryItem, removeQueueItem, requireQueueReselection, restoreReportPhotoQueue. Relasi internal: @/lib/session/supervisor-report-session, @/lib/utils/photo-exif, @/lib/validation/upload.validation, @/types/api/report.types, @/types/api/upload.types.
- **src/lib/utils/role.ts** — Helper frontend pada area lib/utils. Simbol: COMMS_ALLOWED_ROLES, COMMS_MUTATION_ROLES, getRoleLabel, isCommsAllowedRole, isCommsMutationAllowedRole, isFieldRole, ROLE_LABELS. Relasi internal: @/types/api/auth.types.
- **src/lib/validation/agent-payment.validation.ts** — Skema/aturan validasi FE domain agent-payment. Simbol: agentContractFormSchema, AgentContractFormValues, agentInstallmentFormSchema, AgentInstallmentFormValues, agentOwnerNoteSchema, AgentVoidPaymentFormValues, agentVoidPaymentSchema, formatRupiahBigInt, +3 lainnya. Relasi internal: @/types/api/agent-payment.types.
- **src/lib/validation/area-access.ts** — Skema/aturan validasi FE domain area-access.ts. Simbol: AreaPermissions, filterAssignableSupervisors, ProjectReadOnlyState, resolveAreaPermissions. Relasi internal: @/lib/utils/role, @/types/api/auth.types, @/types/api/project.types.
- **src/lib/validation/area.validation.ts** — Skema/aturan validasi FE domain area. Simbol: areaFormSchema, AreaFormValues, assignSupervisorFormSchema, AssignSupervisorFormValues. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/lib/validation/auth.validation.ts** — Skema/aturan validasi FE domain auth. Simbol: LoginFormValues, loginSchema. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/lib/validation/comms.validation.ts** — Skema/aturan validasi FE domain comms. Simbol: ALLOWED_COMMS_ATTACHMENT_MIMES, canEditCommsEntry, COMMS_ATTACHMENT_ACCEPT, commsFormSchema, CommsFormValues, CommsPermissions, getCommsDirectionLabel, MAX_COMMS_ATTACHMENT_BYTES, +2 lainnya. Relasi internal: @/lib/utils/role, @/types/api/auth.types, @/types/api/comms.types, @/types/api/project.types.
- **src/lib/validation/dashboard.validation.ts** — Skema/aturan validasi FE domain dashboard. Simbol: calculateOnTimePercentage, resolveAreaStatusBadgeTone. Relasi internal: @/types/api/dashboard.types.
- **src/lib/validation/drawing.validation.ts** — Skema/aturan validasi FE domain drawing. Simbol: ALLOWED_DRAWING_MIMES, DrawingPermissions, MAX_DRAWING_BYTES, resolveDrawingPermissions, validateCompressedDrawingSize, validateDrawingFileType. Relasi internal: @/types/api/auth.types, @/types/api/drawing.types, @/types/api/project.types.
- **src/lib/validation/payment.validation.ts** — Skema/aturan validasi FE domain payment. Simbol: ALLOWED_PAYMENT_PROOF_MIMES, canAccessPayments, formatCurrencyIdr, getPayeeTypeLabel, MAX_PAYMENT_PROOF_BYTES, payeeFormSchema, PayeeFormValues, paymentRecordFormSchema, +2 lainnya. Relasi internal: @/types/api/auth.types, @/types/api/payment.types.
- **src/lib/validation/project-document.validation.ts** — Skema/aturan validasi FE domain project-document. Simbol: ALLOWED_PROJECT_DOCUMENT_MIMES, getDocumentTypeLabel, MAX_PROJECT_DOCUMENT_BYTES, PROJECT_DOCUMENT_ACCEPT, ProjectDocumentPermissions, resolveProjectDocumentPermissions, validateProjectDocumentFile. Relasi internal: @/types/api/auth.types, @/types/api/project-document.types, @/types/api/project.types.
- **src/lib/validation/project.validation.ts** — Skema/aturan validasi FE domain project. Simbol: ArchivedYearGroup, DAY_OF_WEEK_OPTIONS, groupArchivedProjectsByYear, ProjectArchiveActions, projectFormSchema, ProjectFormValues, resolveProjectArchiveActions, RestoreProjectFormValues, +2 lainnya. Relasi internal: @/types/api/auth.types, @/types/api/project.types.
- **src/lib/validation/report.validation.ts** — Skema/aturan validasi FE domain report. Simbol: buildDefaultReportValues, buildSubmitReportPayload, isPastProjectCutoff1700, NO_WORK_REASONS, reportFormSchema, ReportFormValues. Relasi internal: @/types/api/report.types.
- **src/lib/validation/upload.validation.ts** — Skema/aturan validasi FE domain upload. Simbol: ALLOWED_IMAGE_MIMES, canSubmitPhotoQueue, FileInputSummary, isSupportedImageMime, MAX_REPORT_PHOTOS, MIN_REPORT_PHOTOS, PhotoSelectionValidationResult, validateSelectedPhotoFiles. Relasi internal: @/types/api/upload.types.
- **src/lib/validation/user.validation.ts** — Skema/aturan validasi FE domain user. Simbol: memberFormSchema, MemberFormValues, resetPasswordFormSchema, ResetPasswordFormValues. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/stores/auth.store.ts** — Penyimpanan state global ringan: auth store. Simbol: ARCHISTUDIO_AUTH_STORAGE_KEY, AuthState, getDefaultRouteForRole, useAuthStore. Relasi internal: @/lib/api/file-cache, @/lib/utils/role, @/types/api/auth.types.
- **src/stores/sidebar-nav.store.ts** — Penyimpanan state global ringan: sidebar nav store. Simbol: isProjectRoutePath, resolveProjectSectionOpen, SidebarNavState, useSidebarNavStore. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/types/api/agent-payment.types.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: AgentContractStatus, AgentContractSummaryFields, AgentGlobalSummary, AgentListItem, AgentOwnerNoteItem, AgentPaymentEntryStatus, AgentPaymentItem, AgentPaymentMutationResult, +8 lainnya. Relasi internal: ./payment.types, @/types/api.
- **src/types/api/area.types.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: ActiveAssignmentInfo, AreaListItem, AssignmentHistoryItem, AssignSiteManagerPayload, AssignSupervisorPayload, CreateAreaPayload, SupervisorSummary, UpdateAreaPayload. Relasi internal: ./auth.types.
- **src/types/api/auth.types.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: AuthUserProfile, LoginPayload, LoginResponse, LogoutResponse, MeProfile, RefreshResponse, UserRole. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/types/api/comms.types.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: CommsActorSummary, CommsAttachmentPayload, CommsDirection, CommsEntryItem, CommsFilterParams, CreateCommsPayload, UpdateCommsPayload. Relasi internal: ./auth.types.
- **src/types/api/dashboard.types.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: AreaDailyStatusType, DashboardAreaStatusItem, DashboardKpiMetrics, DashboardPaymentOverview, DashboardProjectOverview, DashboardRecentActivityOverview, DashboardStatusFilter, DashboardSummaryResponse, +4 lainnya. Relasi internal: ./auth.types.
- **src/types/api/drawing.types.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: CreateDrawingPayload, DrawingFilterParams, DrawingItem, DrawingMimeType. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/types/api/expense.types.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: CreateExpensePayload, ExpenseCategory, ExpenseItem, ExpenseSummary. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/types/api/field-bootstrap.types.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: FieldBootstrap, FieldBootstrapArea. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/types/api/index.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: ApiErrorEnvelope, ApiErrorField, ApiResponse, PaginatedResponse, PaginationMeta. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/types/api/payment.types.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: CreatePayeePayload, CreatePaymentRecordPayload, PayeeType, PaymentPayeeItem, PaymentPayeeSummary, PaymentPeopleFilterParams, PaymentProofMime, PaymentProofPayload, +4 lainnya. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/types/api/project-document.types.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: CreateProjectDocumentPayload, ProjectDocumentFilterParams, ProjectDocumentItem. Relasi internal: ./upload.types.
- **src/types/api/project.types.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: ActiveProjectStatus, ArchivedProjectItem, ArchiveFilterParams, ArchiveType, CreateProjectPayload, PaginatedProjectsResponse, ProjectAreaSummary, ProjectDetail, +6 lainnya. Relasi internal: ./index.
- **src/types/api/report-lock.types.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: ListMyReportWorkItemsQuery, PaginatedSupervisorReportWorkItems, SupervisorAreaTaskStatus, SupervisorReportWorkAction, SupervisorReportWorkFilter, SupervisorReportWorkItem, SupervisorReportWorkStatus. Relasi internal: @/types/api.
- **src/types/api/report.types.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: ArchivedDailyReportListItem, DailyReportDetail, DailyReportListItem, DailyReportPhotoDto, ListArchivedReportsQuery, ListReportsQuery, PaginatedArchivedReportsResponse, PaginatedReportsResponse, +6 lainnya. Relasi internal: ./auth.types, ./project.types, @/types/api.
- **src/types/api/site-manager-report.types.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: CreateSiteManagerReportPayload, SiteManagerReportListItem, SiteManagerReportObligation. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/types/api/upload.types.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: CompletedStoredFile, PhotoQueueItem, ProjectDocumentType, SupportedImageMime, UploadFileDescriptor, UploadFileMime, UploadQueueStatus, UploadSessionPayload, +3 lainnya. Relasi internal: tidak ada import internal langsung yang terdeteksi.
- **src/types/api/user.types.ts** — Kontrak tipe TypeScript dan DTO pada area types/api. Simbol: CreateUserPayload, PaginatedUsersResponse, ResetPasswordPayload, ToggleStatusPayload, UpdateUserPayload, UserFilterParams, UserListItem, UserSummaryCount. Relasi internal: ./auth.types, ./index.
- **src/types/project-file.types.ts** — Kontrak tipe TypeScript dan DTO pada area types. Simbol: ProjectFilePreviewItem. Relasi internal: tidak ada import internal langsung yang terdeteksi.
