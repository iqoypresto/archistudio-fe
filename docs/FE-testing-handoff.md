# FE test handoff

## Scope

This pass adds and expands FE test files across shared utilities and components, core API/auth, app routes, Office, Site Manager, and Supervisor. Changes under `src` are test files only. No production code was changed to increase coverage.

## Verification state

Latest full run passed **345 test files / 1,818 tests**. Coverage is **97.14% statements, 92.95% branches, 96.09% functions, and 98.08% lines**. Coverage is not 100%.

`npm run typecheck` passed. `npm run lint` exited successfully with zero errors and four warnings, all from generated files under `coverage/`.

## Remaining coverage limits

Coverage remains below 100% where branches represent defensive states that normal UI cannot enter, such as a re-entry guard while a control is disabled, fallback values behind an authenticated-user invariant, and callbacks mounted only by an error or empty-state branch. The remaining uncovered total is 234 statements, 555 branches, 114 functions, and 127 lines. Tests for impossible states should not be used to claim a realistic user flow. Review exact uncovered lines from the coverage report before considering application changes.

Known examples from static review:

- Site Manager report user-ID fallback and submission re-entry guard are protected by auth/pending UI state; finance context render callback is only mounted on error/empty paths.
- Office finance export early returns are behind disabled controls; proof and attachment handlers are rendered only when their paths exist; missing author data violates the declared item contract.
- Supervisor editor/history re-entry and equality guards, disabled-control navigation guards, and defensive empty-name/date fallbacks may not be reachable through ordinary UI state.
- File-cache ref-count zero eviction path is filtered out before deletion candidates are selected.

These are source-level observations, not a complete list of uncovered branches. The latest run found no source file with executable statements at 0% statement coverage. Remaining 0% summary rows are type declarations or re-export shims, including `*.types.ts`, `shared/lib/cn.ts`, `ExpenseCategories.tsx`, and `manager-async-state.ts`; these have no local runtime body to exercise. Coverage JSON and HTML are generated under `coverage/`.

## Commands used

From the FE directory in PowerShell, the checks were run with:

```powershell
npm run test:coverage -- --maxWorkers=4 --reporter=dot
npm run lint
npm run typecheck
```

Application-code changes remain out of scope unless separately approved.

## Cleanup after testing

The generated FE and BE coverage directories were archived to `../../outputs/test-cleanup-2026-12-23/fe-coverage.zip` and `../../outputs/test-cleanup-2026-12-23/be-coverage.zip`, then removed from their original locations. Archive file counts and uncompressed sizes were checked before removal. The archives retain the original HTML reports and machine-readable coverage data. A manifest is saved alongside them. Running coverage again regenerates the directories referenced above.
