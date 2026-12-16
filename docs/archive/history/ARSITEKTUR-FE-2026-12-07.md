> **Dokumen historis.** Periksa `docs/README.md` dan spesifikasi aktif `00`–`07` sebelum menggunakannya untuk implementasi; path, auth, alur laporan dan status dapat berubah sesudah dokumen ini dibuat.

# Peta Arsitektur Frontend ArchiStudio

> Snapshot inspeksi: 7 Desember 2026
> Cakupan: repositori mandiri di folder fe/; fokus pada struktur, batas modul, alur data, dan hubungan antarfile. Dokumen ini tidak mengubah perilaku aplikasi.

## 1. Ringkasan

Frontend adalah aplikasi web Next.js 16 App Router dengan React 19 dan TypeScript strict. Aplikasi membagi pengalaman pengguna menjadi Office desktop, Field untuk Supervisor, dan Site Manager, lalu memakai komponen domain yang terpisah dari definisi route.

| Area | Teknologi / tanggung jawab |
| --- | --- |
| Routing dan render | Next.js App Router, route groups, layout bertingkat, dynamic routes |
| Server state | TanStack React Query; cache, loading, retry, dan invalidasi data server |
| Session state | Zustand di src/stores/auth.store.ts; token, profil aktif, dan hidrasi dari localStorage |
| HTTP | Axios di src/lib/api/axios.ts; bearer token, refresh bersama, dan konversi error |
| Form dan validasi | React Hook Form, Zod, skema di src/lib/validation/ |
| UI dan styling | Tailwind CSS 4, komponen shadcn/Base UI di src/components/ui/, CSS global |
| Pengujian | Node.js built-in test runner melalui npm test |

fe/ dan be/ merupakan dua repositori Git terpisah. Frontend hanya mengakses layanan backend lewat HTTP; frontend tidak mengimpor Prisma atau mengakses database.

## 2. Gambaran alur modul

~~~text
src/app route page
  -> komponen halaman pada src/components/<surface>/<domain>
  -> hook pada src/hooks
  -> API module pada src/lib/api
  -> axios instance + interceptor autentikasi
  -> /api/v1/{office|field}/... di Backend
  -> DTO TypeScript pada src/types/api

Form:
komponen form -> React Hook Form + skema Zod FE -> hook mutation
  -> API module -> backend memvalidasi ulang input -> response/error envelope
~~~

Hubungan penting:

1. File page.tsx adalah adaptor route: memilih komponen dan parameter URL, bukan tempat utama untuk seluruh fitur.
2. Komponen domain merangkai tabel, form, dialog, preview, dan state interaksi. Mereka umumnya mengambil data melalui custom hook.
3. Hook menghubungkan siklus komponen dengan query atau mutation React Query dan modul API.
4. API module mengemas endpoint dan tipe request/response. Modul ini memakai apiSurfacePath agar path Office dan Field tidak tercampur.
5. axios.ts mengambil token langsung dari auth store, menyatukan permintaan refresh yang bersamaan, mencoba ulang request yang gagal karena token kedaluwarsa, lalu melempar ApiError.
6. types/api/ mendeskripsikan kontrak data yang dikonsumsi FE. Validasi FE membantu UX; validasi otoritatif tetap dilakukan BE.

## 3. Routing, layout, dan akses pengguna

Folder dalam kurung adalah Next.js Route Groups; nama grup tidak menjadi segmen URL.

| Route group | Fungsi | Layout / shell |
| --- | --- | --- |
| src/app/(auth)/ | Login | Layout autentikasi tanpa shell Office/Field |
| src/app/(office)/ | Dashboard, project, member, finance, laporan, pembayaran, arsip | AuthBootstrap(scope="office") lalu OfficeAppShell |
| src/app/(field)/ | Home Supervisor, project, laporan harian, history, finance, comms, drawing | AuthBootstrap(scope="field") lalu FieldAppShell |
| src/app/(site-manager)/ | Home, project, laporan Site Manager, laporan Supervisor, history, finance | AuthBootstrap(scope="site-manager") lalu SiteManagerAppShell |
| src/app/(project)/ | Rute kompatibilitas project lama dan wildcard project | Layout/adaptor project bersama |

src/app/layout.tsx adalah root layout. File ini mengatur metadata, font Inter/Plus Jakarta Sans/JetBrains Mono, globals.css, AppProviders, dan script splash guard. src/app/page.tsx mengarahkan pemeriksaan sesi awal melalui AuthBootstrap.

Rute penting:

| URL | Halaman / komponen utama |
| --- | --- |
| /login | LoginFormCard |
| /office/dashboard | DashboardContent |
| /office/projects dan detail project | ProjectListContent, ProjectDetailContent, atau konten dokumen/comms/drawing sesuai subroute |
| /office/reports dan detail | Daftar serta detail laporan Office |
| /office/site-manager-reports dan detail | OfficeSiteManagerReportListView dan detail Site Manager |
| /office/finance | ExpensePage |
| /field/home | SupervisorHomeContent |
| /field/projects dan detail | SupervisorProjectContent dan detail project Supervisor |
| /field/reports dan /field/reports/new | FieldReportsContent, DailyReportFormShell |
| /field/history | FieldHistoryContent |
| /field/finance | ExpensePage |
| /site-manager/home | SiteManagerHomeContent |
| /site-manager/projects | SiteManagerProjectList |
| /site-manager/reports dan detail / new | Komponen laporan Site Manager |
| /site-manager/supervisor-reports | Daftar dan detail laporan Supervisor untuk Site Manager |

Route Office di luar prefix /office, seperti /dashboard, /members, /archive, dan /reports, berfungsi sebagai jalur kompatibilitas/redirect. Route project legacy memakai LegacyProjectRedirect atau WorkspaceRouteSlot untuk mempertahankan pemetaan URL dan konten bersama.

AuthBootstrap menghidrasi auth store, menjalankan query profil pengguna (/auth/me), membersihkan sesi untuk kondisi autentikasi yang tidak sah, lalu memilih redirect berdasarkan scope dan role. Tiga AppShell memisahkan navigasi dan presentasi: Office memakai sidebar/breadcrumb, Field memakai shell mobile dan bottom navigation, Site Manager memakai shell dan navigasi mobile sendiri.

## 4. Pengelolaan state dan request

### 4.1 State

- **Server state:** React Query dikelola oleh AppProviders. Default query memakai stale time 30 detik, retry satu kali, dan tidak refetch saat window fokus. Ketika identitas user berubah, query dibatalkan dan cache query serta cache file dibersihkan.
- **Session state:** auth.store.ts menyimpan access token, refresh token, profil, dan status hidrasi. Penyimpanan persisten menggunakan key archistudio.auth.v1.
- **Navigasi:** sidebar-nav.store.ts menyimpan state navigasi sidebar Office.
- **Draft laporan:** use-supervisor-report-draft.hooks.ts dan supervisor-report-session.ts mendukung pemulihan draft/sesi lokal pada alur laporan.
- **Antrean foto:** hook upload dan report-photo-queue.ts mendukung antrean, metadata foto, serta status upload sebelum laporan dikirim.

### 4.2 Batas API dan penanganan error

api-surface.ts mendefinisikan permukaan office dan field. Request domain menyusun endpoint melalui helper tersebut; backend menambahkan namespace yang sama di bawah /api/v1. Akses Site Manager menggunakan route web /site-manager/..., sementara operasi API-nya berada pada surface /field.

api-error.ts menerjemahkan response backend ke ApiError yang membawa kode, pesan, status HTTP, dan field error bila tersedia. Komponen UI memakai error ini untuk toast, pesan validasi, atau AsyncStateView. file.api.ts, file-cache.ts, use-stored-file-url.hooks.ts, dan StoredFileImage.tsx membentuk alur pembacaan file yang terpisah dari URL penyimpanan langsung.

### 4.3 Contoh alur laporan Supervisor

1. Route laporan baru memilih DailyReportFormShell.
2. Shell menyatukan editor, jenis laporan, field kerja/tidak bekerja, antrean foto, ringkasan/review, dan kontrol pengiriman.
3. Skema report.validation.ts memeriksa payload di browser dan tipe payload tersedia di types/api/report.types.ts.
4. Hook laporan/upload mengorkestrasi pembuatan sesi upload, pengiriman foto, dan submit laporan melalui report.api.ts serta upload.api.ts.
5. axios.ts memasang bearer token dan menangani refresh token.
6. Backend memvalidasi ulang payload, memeriksa hak akses dan sesi upload, lalu mengembalikan response yang dibaca sebagai tipe API FE.

## 5. Tanggung jawab direktori src/

| Direktori | Tanggung jawab | File/hubungan penting |
| --- | --- | --- |
| src/app/ | Route, layout, loading state, metadata, CSS global | layout.tsx membungkus provider global; setiap page.tsx menghubungkan URL dengan komponen domain |
| src/components/auth/ | Login, bootstrap sesi, fallback auth, splash | Dipakai oleh route auth dan layout berbasis role |
| src/components/layout/ | Shell, sidebar, breadcrumb, bottom nav, header dan navigasi | Shell menggunakan auth store, route config, serta project hooks |
| src/components/providers/ | Provider React Query dan toaster global | AppProviders.tsx |
| src/components/ui/ | Primitive dan pola tampilan bersama | Button, form controls, dialog, table, pagination, async/empty/error state |
| src/components/field/ | Pengalaman Supervisor/field | Subfolder home, project, report, dan finance |
| src/components/site-manager/ | Pengalaman Site Manager | Home, project, laporan, riwayat, kewajiban laporan |
| src/components/office/ | Pengalaman admin/Owner | Subfolder dashboard, project, member, report, payment, agent payment |
| src/components/project/ | Fitur project lintas surface | Comms, dokumen keluar, drawing |
| src/components/shared/ | Slot komponen bersama untuk workspace | WorkspaceRouteSlot.tsx |
| src/components/routing/ | Adaptor rute lama | LegacyProjectRedirect.tsx |
| src/hooks/ | Query/mutation dan stateful workflow per fitur | Tiap domain menghubungkan komponen ke API module |
| src/lib/api/ | HTTP client, endpoint per domain, API error/surface, cache file | Satu modul API per domain layanan |
| src/lib/validation/ | Skema Zod FE dan parsing/validasi input | Digunakan oleh form dan hook; kontrak harus sejalan dengan BE |
| src/lib/utils/ | Format, role, status project, file, EXIF, antrean foto | Helper murni yang dapat dipakai lintas fitur |
| src/lib/routing/ | Utilitas path project lama dan query laporan Office | Dipakai oleh adaptor navigasi/route |
| src/lib/session/ | Utilitas sesi laporan lokal | Terkait draft/sesi alur laporan Supervisor |
| src/lib/motion/ | Konfigurasi animasi | Dipakai komponen yang memiliki transisi |
| src/stores/ | State global ringan | auth.store.ts, sidebar-nav.store.ts |
| src/types/api/ | DTO, enum dan tipe kontrak API per domain | Dipakai API module, hooks, dan komponen |
| src/types/ | Tipe non-API khusus UI/domain | project-file.types.ts |

### 5.1 Peta komponen domain

| Kelompok | Isi dan hubungan |
| --- | --- |
| components/field/home/ | Bootstrap skeleton, ringkasan, quick actions, laporan, task card, analisis mingguan |
| components/field/project/ | Daftar/detail project, kartu file, preview dialog, canvas PDF/gambar |
| components/field/report/ | Editor dan form, validasi jenis laporan, antrean foto, riwayat/filter, review, konfirmasi, submit/success |
| components/field/finance/ | ExpensePage menggabungkan form expense dan ringkasan/riwayat; dipakai beberapa surface |
| components/office/dashboard/ | Filter, KPI, status sistem, tabel area, keterlambatan, kesiapan/export PDF |
| components/office/project/ | Daftar/tabel/kartu, detail, area, assignment, lifecycle project, archive/restore |
| components/office/member/ | Filter, tabel/kartu anggota, form, toggle status, reset password |
| components/office/report/ | Filter, daftar, detail laporan, galeri foto, preview, export PDF harian/periodik |
| components/office/payment/ | Workspace pembayaran freelance/payee, record, bukti, ringkasan |
| components/office/agent-payment/ | Workspace Agent, kontrak, cicilan, catatan Owner, void transaksi |
| components/project/comms/ | Filter dan formulir komunikasi, baris entry, lampiran; dipakai di workspace project |
| components/project/document-out/ | Daftar dan penghapusan dokumen keluar |
| components/project/drawing/ | Galeri, preview dan pengarsipan gambar |
| components/site-manager/report/ | Form, detail, history, kewajiban, serta daftar laporan Supervisor |
| components/ui/ | Reusable controls, data table/pagination, status, media tersimpan, dan async state |

## 6. Konfigurasi dan aset di luar src/

- package.json dan package-lock.json: dependensi dan perintah dev/build/lint/typecheck/test.
- tsconfig.json: strict TypeScript, alias @/* ke src/*.
- next.config.ts: header keamanan/CSP report-only, rewrite proxy API untuk URL relatif, konfigurasi cache/prefetch, dan bundle analyzer.
- eslint.config.mjs: Next Core Web Vitals dan aturan TypeScript.
- components.json: alias dan konfigurasi generator komponen UI.
- .env.example: contoh variabel URL API publik; file .env.local lokal tidak dimasukkan.
- .nvmrc, .gitignore: versi Node dan pengecualian file.
- public/: logo, ilustrasi/hero, ikon bawaan, dan login-splash-guard.js.
- scripts/: skrip pengumpulan/penggabungan hasil audit Lighthouse/remediation.
- docs/: catatan desain dan implementasi FE yang sudah ada ditambah dokumen ini.
- tests/: test per kapabilitas (auth, data management, upload/laporan, routing, PDF, dashboard) serta helper/mock.

## 7. Catatan konsistensi dokumentasi

README FE masih menyebut report-revision.test.mts, tetapi file tersebut tidak ada dalam inventaris test yang terlacak saat pemeriksaan. Beberapa dokumen perencanaan historis masih memuat istilah revisi. Untuk status fitur saat ini, gunakan route, hook, API, tipe, serta skema BE terkini sebagai sumber kebenaran; perbarui README/catatan lama terpisah bila akan dijadikan dokumentasi resmi.

## 8. Batas inventaris

Lampiran memuat semua file yang terlacak Git di repositori FE pada saat pemeriksaan. Direktori dependency, cache, hasil build, dan file lokal yang diabaikan Git tidak dimasukkan. Path di bawah adalah inventaris, sedangkan uraian bagian 2–6 menjelaskan hubungan dan fungsi arsitekturalnya.

## Lampiran A — inventaris file FE

- .env.example
- .gitignore
- .nvmrc
- AGENTS.md
- README.md
- components.json
- docs/login-splash-motion.md
- docs/project-page-wireframe.svg
- docs/supervisor-direct-submit.md
- docs/supervisor-mobile-redesign-plan.md
- eslint.config.mjs
- next.config.ts
- package-lock.json
- package.json
- public/brand/archistudio-logo.webp
- public/brand/supervisor-home-building-monoline.png
- public/brand/supervisor-home-hero-02.webp
- public/brand/supervisor-home-hero-03.webp
- public/brand/supervisor-home-hero.webp
- public/file.svg
- public/globe.svg
- public/login-splash-guard.js
- public/next.svg
- public/vercel.svg
- public/window.svg
- scripts/merge-remediation-results.mjs
- scripts/remediation-lighthouse.mjs
- src/app/(auth)/layout.tsx
- src/app/(auth)/login/page.tsx
- src/app/(field)/field/finance/page.tsx
- src/app/(field)/field/history/page.tsx
- src/app/(field)/field/home/page.tsx
- src/app/(field)/field/page.tsx
- src/app/(field)/field/projects/[projectId]/comms/in/page.tsx
- src/app/(field)/field/projects/[projectId]/comms/out/page.tsx
- src/app/(field)/field/projects/[projectId]/comms/page.tsx
- src/app/(field)/field/projects/[projectId]/drawings/page.tsx
- src/app/(field)/field/projects/[projectId]/page.tsx
- src/app/(field)/field/projects/page.tsx
- src/app/(field)/field/reports/[reportId]/page.tsx
- src/app/(field)/field/reports/[reportId]/success/page.tsx
- src/app/(field)/field/reports/new/page.tsx
- src/app/(field)/field/reports/page.tsx
- src/app/(field)/field/tasks/page.tsx
- src/app/(field)/layout.tsx
- src/app/(field)/loading.tsx
- src/app/(office)/archive/page.tsx
- src/app/(office)/dashboard/page.tsx
- src/app/(office)/hr/agent/payment/page.tsx
- src/app/(office)/hr/freelance/payment/page.tsx
- src/app/(office)/layout.tsx
- src/app/(office)/loading.tsx
- src/app/(office)/members/page.tsx
- src/app/(office)/office/archive/page.tsx
- src/app/(office)/office/dashboard/page.tsx
- src/app/(office)/office/finance/page.tsx
- src/app/(office)/office/hr/agent/payment/page.tsx
- src/app/(office)/office/hr/freelance/payment/page.tsx
- src/app/(office)/office/members/page.tsx
- src/app/(office)/office/page.tsx
- src/app/(office)/office/projects/[projectId]/comms/in/page.tsx
- src/app/(office)/office/projects/[projectId]/comms/out/page.tsx
- src/app/(office)/office/projects/[projectId]/document-in/comms/page.tsx
- src/app/(office)/office/projects/[projectId]/document-in/reports/daily/page.tsx
- src/app/(office)/office/projects/[projectId]/document-in/reports/monthly/page.tsx
- src/app/(office)/office/projects/[projectId]/document-out/page.tsx
- src/app/(office)/office/projects/[projectId]/drawings/page.tsx
- src/app/(office)/office/projects/[projectId]/layout.tsx
- src/app/(office)/office/projects/[projectId]/page.tsx
- src/app/(office)/office/projects/page.tsx
- src/app/(office)/office/reports/[reportId]/page.tsx
- src/app/(office)/office/reports/page.tsx
- src/app/(office)/office/site-manager-reports/[reportId]/page.tsx
- src/app/(office)/office/site-manager-reports/page.tsx
- src/app/(office)/reports/[reportId]/page.tsx
- src/app/(office)/reports/page.tsx
- src/app/(project)/layout.tsx
- src/app/(project)/loading.tsx
- src/app/(project)/projects/[projectId]/[[...segments]]/page.tsx
- src/app/(project)/projects/page.tsx
- src/app/(site-manager)/layout.tsx
- src/app/(site-manager)/site-manager/finance/page.tsx
- src/app/(site-manager)/site-manager/history/page.tsx
- src/app/(site-manager)/site-manager/home/page.tsx
- src/app/(site-manager)/site-manager/loading.tsx
- src/app/(site-manager)/site-manager/page.tsx
- src/app/(site-manager)/site-manager/projects/page.tsx
- src/app/(site-manager)/site-manager/reports/[reportId]/page.tsx
- src/app/(site-manager)/site-manager/reports/new/page.tsx
- src/app/(site-manager)/site-manager/reports/page.tsx
- src/app/(site-manager)/site-manager/supervisor-reports/[reportId]/page.tsx
- src/app/(site-manager)/site-manager/supervisor-reports/page.tsx
- src/app/favicon.ico
- src/app/globals.css
- src/app/layout.tsx
- src/app/page.tsx
- src/components/ShinyText.jsx
- src/components/auth/ArchiStudioMark.tsx
- src/components/auth/AuthBootstrap.tsx
- src/components/auth/AuthBootstrapFallback.tsx
- src/components/auth/LoginFormCard.tsx
- src/components/auth/LoginSplashLayer.tsx
- src/components/auth/LoginSplashOverlay.tsx
- src/components/field/finance/ExpenseFormCard.tsx
- src/components/field/finance/ExpensePage.tsx
- src/components/field/finance/ExpenseSummaryAndHistory.tsx
- src/components/field/home/SupervisorHomeBootstrapSkeleton.tsx
- src/components/field/home/SupervisorHomeContent.tsx
- src/components/field/home/SupervisorHomeQuickActions.tsx
- src/components/field/home/SupervisorHomeReportList.tsx
- src/components/field/home/SupervisorHomeTaskCard.tsx
- src/components/field/home/SupervisorHomeWeeklyAnalysis.tsx
- src/components/field/project/ImageDocumentCanvas.tsx
- src/components/field/project/PdfDocumentCanvas.tsx
- src/components/field/project/ProjectFileCard.tsx
- src/components/field/project/ProjectFilePreviewDialog.tsx
- src/components/field/project/SupervisorProjectContent.tsx
- src/components/field/project/SupervisorProjectDetail.tsx
- src/components/field/project/SupervisorProjectDetailContent.tsx
- src/components/field/project/SupervisorProjectEmptyIllustration.tsx
- src/components/field/project/SupervisorProjectList.tsx
- src/components/field/report/DailyReportEditor.tsx
- src/components/field/report/DailyReportFormShell.tsx
- src/components/field/report/FieldHistoryContent.tsx
- src/components/field/report/FieldHistoryControls.tsx
- src/components/field/report/FieldHistoryFilterSheet.tsx
- src/components/field/report/FieldHistoryReportList.tsx
- src/components/field/report/FieldHistoryResults.tsx
- src/components/field/report/FieldReportCard.tsx
- src/components/field/report/FieldReportsContent.tsx
- src/components/field/report/NewReportInformation.tsx
- src/components/field/report/NoWorkReportFields.tsx
- src/components/field/report/PhotoUploadQueue.tsx
- src/components/field/report/ReportConfirmations.tsx
- src/components/field/report/ReportFooter.tsx
- src/components/field/report/ReportObligationCard.tsx
- src/components/field/report/ReportReview.tsx
- src/components/field/report/ReportStepIndicator.tsx
- src/components/field/report/ReportSubmitBar.tsx
- src/components/field/report/ReportSuccessOverlay.tsx
- src/components/field/report/ReportTypeSwitch.tsx
- src/components/field/report/ReportUploadExitDialog.tsx
- src/components/field/report/SubmissionScreen.tsx
- src/components/field/report/WorkReportFields.tsx
- src/components/field/report/field-history-date.utils.ts
- src/components/field/report/field-history.types.ts
- src/components/layout/AuthCardShell.tsx
- src/components/layout/FieldAppShell.tsx
- src/components/layout/FieldBottomNavigation.tsx
- src/components/layout/FieldMainPageContent.tsx
- src/components/layout/FieldMainPageLayout.tsx
- src/components/layout/FieldMainPageTitle.tsx
- src/components/layout/FieldPageBackButton.tsx
- src/components/layout/FieldPageHeader.tsx
- src/components/layout/FloatingAddProjectButton.tsx
- src/components/layout/OfficeAppShell.tsx
- src/components/layout/OfficeSidebar.tsx
- src/components/layout/ProjectNavList.tsx
- src/components/layout/ProjectNavigation.tsx
- src/components/layout/ProjectSwitcher.tsx
- src/components/layout/RouteLoadingSkeleton.tsx
- src/components/layout/SiteManagerAppShell.tsx
- src/components/layout/SiteManagerBottomNavigation.tsx
- src/components/layout/SupervisorMainMenu.tsx
- src/components/layout/WorkspaceBreadcrumbs.tsx
- src/components/layout/field-bottom-nav.config.ts
- src/components/layout/floating-add-project.helpers.ts
- src/components/layout/workspace-nav.config.ts
- src/components/office/agent-payment/AgentContractFormModal.tsx
- src/components/office/agent-payment/AgentInstallmentFormModal.tsx
- src/components/office/agent-payment/AgentInstallmentList.tsx
- src/components/office/agent-payment/AgentInstallmentRow.tsx
- src/components/office/agent-payment/AgentListPanel.tsx
- src/components/office/agent-payment/AgentOwnerNotesPanel.tsx
- src/components/office/agent-payment/AgentPaymentWorkspace.tsx
- src/components/office/agent-payment/AgentSummaryCards.tsx
- src/components/office/agent-payment/AgentVoidPaymentDialog.tsx
- src/components/office/dashboard/DashboardAreaMobileList.tsx
- src/components/office/dashboard/DashboardAreaTable.tsx
- src/components/office/dashboard/DashboardContent.tsx
- src/components/office/dashboard/DashboardFilterBar.tsx
- src/components/office/dashboard/DashboardInfoDialog.tsx
- src/components/office/dashboard/DashboardKpiCards.tsx
- src/components/office/dashboard/DashboardPanelToolbars.tsx
- src/components/office/dashboard/DashboardSystemOverviewPanel.tsx
- src/components/office/dashboard/DashboardSystemStatusBanner.tsx
- src/components/office/dashboard/PdfExportDialog.tsx
- src/components/office/dashboard/PdfExportReadinessPanel.tsx
- src/components/office/dashboard/SupervisorLatenessTable.tsx
- src/components/office/member/ConfirmToggleStatusDialog.tsx
- src/components/office/member/MemberContent.tsx
- src/components/office/member/MemberFilters.tsx
- src/components/office/member/MemberFormModal.tsx
- src/components/office/member/MemberMobileCard.tsx
- src/components/office/member/MemberTable.tsx
- src/components/office/member/ResetPasswordModal.tsx
- src/components/office/payment/PaymentPayeeFormModal.tsx
- src/components/office/payment/PaymentPayeeList.tsx
- src/components/office/payment/PaymentProofField.tsx
- src/components/office/payment/PaymentRecordFormModal.tsx
- src/components/office/payment/PaymentRecordList.tsx
- src/components/office/payment/PaymentRecordRows.tsx
- src/components/office/payment/PaymentSummaryCards.tsx
- src/components/office/payment/PaymentWorkspaceContent.tsx
- src/components/office/project/ArchiveYearTable.tsx
- src/components/office/project/AreaCard.tsx
- src/components/office/project/AreaFormModal.tsx
- src/components/office/project/AssignSiteManagerModal.tsx
- src/components/office/project/AssignSupervisorModal.tsx
- src/components/office/project/AssignmentHistoryDrawer.tsx
- src/components/office/project/ConfirmArchiveProjectDialog.tsx
- src/components/office/project/ConfirmCompleteProjectDialog.tsx
- src/components/office/project/ProjectArchiveContent.tsx
- src/components/office/project/ProjectDetailContent.tsx
- src/components/office/project/ProjectDetailHeader.tsx
- src/components/office/project/ProjectFilters.tsx
- src/components/office/project/ProjectFormModal.tsx
- src/components/office/project/ProjectLifecycleDialogs.tsx
- src/components/office/project/ProjectListContent.tsx
- src/components/office/project/ProjectMobileCard.tsx
- src/components/office/project/ProjectScheduleSection.tsx
- src/components/office/project/ProjectTable.tsx
- src/components/office/project/RestoreProjectDialog.tsx
- src/components/office/project/RoutineHolidaysField.tsx
- src/components/office/report/FieldReportDetailView.tsx
- src/components/office/report/FieldReportPhotoGallery.tsx
- src/components/office/report/MonthYearSelect.tsx
- src/components/office/report/OfficeReportFilters.tsx
- src/components/office/report/OfficeReportListContent.tsx
- src/components/office/report/OfficeReportTable.tsx
- src/components/office/report/OfficeSiteManagerReportViews.tsx
- src/components/office/report/PeriodPdfExportContent.tsx
- src/components/office/report/PeriodPdfSummaryCard.tsx
- src/components/office/report/PeriodReportPreviewPanel.tsx
- src/components/office/report/ReportDetailContent.tsx
- src/components/office/report/ReportDetailIdentity.tsx
- src/components/office/report/ReportDetailSectionCard.tsx
- src/components/office/report/ReportDetailSkeleton.tsx
- src/components/office/report/ReportDetailView.tsx
- src/components/office/report/ReportFilterControls.tsx
- src/components/office/report/ReportNarrativeCards.tsx
- src/components/office/report/ReportPdfExportControl.tsx
- src/components/office/report/ReportPhotoGallery.tsx
- src/components/office/report/ReportPhotoPreviewDialog.tsx
- src/components/office/report/ReportSummaryCard.tsx
- src/components/office/report/SingleReportPdfButton.tsx
- src/components/project/comms/CommsAttachmentField.tsx
- src/components/project/comms/CommsContent.tsx
- src/components/project/comms/CommsEntryRow.tsx
- src/components/project/comms/CommsFiltersBar.tsx
- src/components/project/comms/CommsFormModal.tsx
- src/components/project/comms/FieldCommsDocumentsContent.tsx
- src/components/project/document-out/ConfirmDeleteDocumentDialog.tsx
- src/components/project/document-out/DocumentOutContent.tsx
- src/components/project/document-out/DocumentOutList.tsx
- src/components/project/drawing/ConfirmArchiveDrawingDialog.tsx
- src/components/project/drawing/DrawingGalleryContent.tsx
- src/components/project/drawing/DrawingPreviewModal.tsx
- src/components/project/drawing/FieldDrawingListContent.tsx
- src/components/providers/AppProviders.tsx
- src/components/routing/LegacyProjectRedirect.tsx
- src/components/shared/WorkspaceRouteSlot.tsx
- src/components/site-manager/home/SiteManagerHomeContent.tsx
- src/components/site-manager/project/SiteManagerProjectList.tsx
- src/components/site-manager/report/SiteManagerObligationList.tsx
- src/components/site-manager/report/SiteManagerReportDetail.tsx
- src/components/site-manager/report/SiteManagerReportForm.tsx
- src/components/site-manager/report/SiteManagerReportHistory.tsx
- src/components/site-manager/report/SupervisorReportList.tsx
- src/components/ui/AsyncStateView.tsx
- src/components/ui/EmptyState.tsx
- src/components/ui/ErrorState.tsx
- src/components/ui/ModalContextStrip.tsx
- src/components/ui/PageHeader.tsx
- src/components/ui/PageInfoDialog.tsx
- src/components/ui/PaginationPageSizeSelect.tsx
- src/components/ui/PasswordInput.tsx
- src/components/ui/SegmentedControl.tsx
- src/components/ui/ServerDataTable.tsx
- src/components/ui/ServerPagination.tsx
- src/components/ui/StatusBadge.tsx
- src/components/ui/StatusIndicator.tsx
- src/components/ui/StoredFileImage.tsx
- src/components/ui/UnderlineTabsNav.tsx
- src/components/ui/accordion.tsx
- src/components/ui/aspect-ratio.tsx
- src/components/ui/badge.tsx
- src/components/ui/button-group.tsx
- src/components/ui/button.tsx
- src/components/ui/card.tsx
- src/components/ui/combobox.tsx
- src/components/ui/dialog.tsx
- src/components/ui/input-group.tsx
- src/components/ui/input.tsx
- src/components/ui/label.tsx
- src/components/ui/pagination.tsx
- src/components/ui/select.tsx
- src/components/ui/sheet.tsx
- src/components/ui/sidebar-context.tsx
- src/components/ui/sidebar.tsx
- src/components/ui/skeleton.tsx
- src/components/ui/sonner.tsx
- src/components/ui/table.tsx
- src/components/ui/tabs.tsx
- src/components/ui/textarea.tsx
- src/hooks/agent-payment.hooks.ts
- src/hooks/area.hooks.ts
- src/hooks/auth.hooks.ts
- src/hooks/comms.hooks.ts
- src/hooks/dashboard.hooks.ts
- src/hooks/drawing.hooks.ts
- src/hooks/expense.hooks.ts
- src/hooks/field-bootstrap.hooks.ts
- src/hooks/payment.hooks.ts
- src/hooks/project-document.hooks.ts
- src/hooks/project.hooks.ts
- src/hooks/report-lock.hooks.ts
- src/hooks/report.hooks.ts
- src/hooks/site-manager-report.hooks.ts
- src/hooks/upload-queue.hooks.ts
- src/hooks/use-debounced-value.hooks.ts
- src/hooks/use-stored-file-url.hooks.ts
- src/hooks/use-supervisor-report-draft.hooks.ts
- src/hooks/user.hooks.ts
- src/lib/api/agent-payment.api.ts
- src/lib/api/api-error.ts
- src/lib/api/api-surface.ts
- src/lib/api/area.api.ts
- src/lib/api/auth.api.ts
- src/lib/api/axios.ts
- src/lib/api/comms.api.ts
- src/lib/api/dashboard.api.ts
- src/lib/api/drawing.api.ts
- src/lib/api/expense.api.ts
- src/lib/api/field-bootstrap.api.ts
- src/lib/api/file-cache.ts
- src/lib/api/file.api.ts
- src/lib/api/payment.api.ts
- src/lib/api/pdf-export.api.ts
- src/lib/api/project-document.api.ts
- src/lib/api/project.api.ts
- src/lib/api/report-lock.api.ts
- src/lib/api/report.api.ts
- src/lib/api/site-manager-report.api.ts
- src/lib/api/upload.api.ts
- src/lib/api/user.api.ts
- src/lib/motion/animation.config.ts
- src/lib/routing/legacy-project-path.ts
- src/lib/routing/office-report-query.ts
- src/lib/session/supervisor-report-session.ts
- src/lib/utils.ts
- src/lib/utils/office-format.ts
- src/lib/utils/photo-exif.ts
- src/lib/utils/project-file.ts
- src/lib/utils/project-status.ts
- src/lib/utils/report-photo-queue.ts
- src/lib/utils/role.ts
- src/lib/validation/agent-payment.validation.ts
- src/lib/validation/area-access.ts
- src/lib/validation/area.validation.ts
- src/lib/validation/auth.validation.ts
- src/lib/validation/comms.validation.ts
- src/lib/validation/dashboard.validation.ts
- src/lib/validation/drawing.validation.ts
- src/lib/validation/payment.validation.ts
- src/lib/validation/project-document.validation.ts
- src/lib/validation/project.validation.ts
- src/lib/validation/report.validation.ts
- src/lib/validation/upload.validation.ts
- src/lib/validation/user.validation.ts
- src/stores/auth.store.ts
- src/stores/sidebar-nav.store.ts
- src/types/api/agent-payment.types.ts
- src/types/api/area.types.ts
- src/types/api/auth.types.ts
- src/types/api/comms.types.ts
- src/types/api/dashboard.types.ts
- src/types/api/drawing.types.ts
- src/types/api/expense.types.ts
- src/types/api/field-bootstrap.types.ts
- src/types/api/index.ts
- src/types/api/payment.types.ts
- src/types/api/project-document.types.ts
- src/types/api/project.types.ts
- src/types/api/report-lock.types.ts
- src/types/api/report.types.ts
- src/types/api/site-manager-report.types.ts
- src/types/api/upload.types.ts
- src/types/api/user.types.ts
- src/types/project-file.types.ts
- tests/area-management.test.mts
- tests/auth-foundation.test.mts
- tests/comms-management.test.mts
- tests/daily-report-submission.test.mts
- tests/dashboard-and-pdf.test.mts
- tests/drawing-and-document.test.mts
- tests/floating-add-project.test.mts
- tests/helpers/http-mock.helper.mts
- tests/multi-area-assignment.test.mts
- tests/paket-b-office-and-agent.test.mts
- tests/payment-management.test.mts
- tests/period-pdf-export.test.mts
- tests/project-archive.test.mts
- tests/project-management.test.mts
- tests/register-alias.mjs
- tests/report-photo-exif.test.mts
- tests/sidebar-navigation.test.mts
- tests/stored-file-cache.test.mts
- tests/surface-routing.test.mts
- tests/upload-and-lock.test.mts
- tests/user-member.test.mts
- tsconfig.json
