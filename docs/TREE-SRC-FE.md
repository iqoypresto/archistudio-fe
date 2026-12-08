# Tree source FE aktif

Snapshot ringkas 8 Desember 2026. [Inventaris file rinci 7 Desember](history/TREE-SRC-FE-2026-12-07.md) mencerminkan struktur **sebelum** refactor dan tidak boleh dipakai sebagai peta import aktif.

```text
src/
├── app/
│   ├── (auth)/login/
│   ├── (office)/office/{dashboard,projects,reports,site-manager-reports,archive,finance,members,hr}/
│   ├── (fields)/fields/supervisor/{home,projects,reports,history,finance}/
│   ├── (fields)/fields/site-manager/{home,projects,reports,supervisor-reports,history,finance}/
│   └── auth/             # AuthBootstrap dan fallback
├── core/
│   ├── api/              # http-client, error, file/upload client
│   ├── auth/             # store, API, hook, role
│   └── types/
├── shared/                # UI, navigasi, helper presentasi
└── workspaces/
    ├── office/            # fitur dan shell Office
    └── fields/
        ├── supervisor/    # fitur dan shell SPV
        └── site-manager/  # fitur dan shell SM
```

Untuk daftar file persis pada checkout, gunakan `rg --files src` di repo FE. Route yang benar ada di [06](06-ui-design.md), hubungan lintas layer ada di [ARSITEKTUR-FE](ARSITEKTUR-FE.md). Pohon ini sengaja tidak menyalin ratusan nama file yang cepat usang.
