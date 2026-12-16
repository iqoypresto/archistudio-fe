# Design: ArchiStudio Internal Office

The locked system. Every Hallmark run reads this first and Office pages share it. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Scope: app screen
- Theme: custom (vibe: "crisp architectural obsidian monochrome")
- Axes: dark obsidian / geometric sans + mono / high-contrast neutral ink · Posture: Restrained
- Audience & Mode: Internal Office (`OWNER` & `ADMIN`), Dark Mode only (no Light Mode toggle, no colourful pill badges)

## Tokens
`archistudio-frontend/src/app/globals.css` (`:root` + `@theme inline`) is the source of truth. OKLCH primary values with Hex/RGBA fallbacks:
```css
:root {
  color-scheme: dark;
  /* Surface Ladder (strict lightness ascent; never invert inside cards) */
  --canvas: oklch(15.5% 0.006 260);           /* #0c0d10 */
  --sidebar: oklch(17.5% 0.007 260);          /* #101115 */
  --surface: oklch(20.2% 0.008 260);          /* #15171c */
  --surface-elevated: oklch(23.8% 0.010 260); /* #1c1f26 */
  --surface-input: oklch(23.8% 0.010 260);    /* #1c1f26 */
  --surface-active: oklch(27.5% 0.012 260);   /* #242831 */
  /* Primary CTA & Ink */
  --primary: oklch(95.5% 0.005 260);          /* #f0f1f4 */
  --primary-hover: oklch(100% 0 0);           /* #ffffff */
  --primary-foreground: oklch(15.5% 0.006 260); /* #0c0d10 (~17.5:1) */
  --text-primary: oklch(96.4% 0.004 260);     /* #f3f4f6 */
  --text-secondary: oklch(79.0% 0.016 260);   /* #b7bcc8 */
  --text-muted: oklch(67.2% 0.022 260);       /* #8f96a6 (>= 5.6:1 AA) */
  /* Borders & Focus */
  --border: rgba(255, 255, 255, 0.10);
  --border-subtle: rgba(255, 255, 255, 0.06);
  --ring: rgba(240, 241, 244, 0.35);
  /* Calibrated Dark-Mode Status Tokens (no loud pill badges) */
  --status-success-fg: oklch(78.0% 0.088 158);  /* #79c99e */
  --status-success-bg: rgba(121, 201, 158, 0.11);
  --status-warning-fg: oklch(81.5% 0.105 82);   /* #e5be73 */
  --status-warning-bg: rgba(229, 190, 115, 0.11);
  --status-danger-fg: oklch(73.8% 0.112 20);    /* #ef8f8f */
  --status-danger-bg: rgba(239, 143, 143, 0.11);
  --status-info-fg: oklch(76.5% 0.082 258);     /* #93b4e8 */
  --status-info-bg: rgba(147, 180, 232, 0.11);
  --status-muted-fg: oklch(67.2% 0.022 260);    /* #8f96a6 */
  --status-muted-bg: oklch(23.8% 0.010 260);    /* #1c1f26 */
  /* Dark-Mode Data-Viz Palette (Finance Proportion Bar) */
  --dv-1: oklch(87.5% 0.014 260); /* #d4d8e2 Material / perlengkapan */
  --dv-2: oklch(71.5% 0.055 256); /* #8fa6c9 Transportasi / bensin */
  --dv-3: oklch(73.2% 0.062 164); /* #83b8a2 Makan */
  --dv-4: oklch(77.0% 0.068 82);  /* #cbb07a Penginapan */
  --dv-5: oklch(55.5% 0.026 262); /* #6c7385 Lainnya */
  /* Typography, Shape & Motion */
  --font-sans: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
  --radius: 0.5rem;
  --shadow-card: none;
  --dur-micro: 120ms;
  --dur-short: 180ms;
}
```

## Surface Ladder & Floor
- **Surface ladder:** `--canvas` -> `--sidebar` (preserved floating `rounded-3xl` sidebar per `develop`) -> `--surface` -> `--surface-elevated` / `--surface-input` -> `--surface-active`. Never place `bg-canvas/40` or darker panels inside `bg-surface`.
- **No card-in-a-card (Gate 4):** Inside page content `--surface` containers, sub-panels, metric strips, and `<EmptyState bare>` / `<ErrorState bare>` use hairline dividers (`divide-border`, `gap-px bg-border`), never nested bordered cards. *(Exception by explicit user approval: the Office floating `rounded-3xl` sidebar chrome preserves its `develop` header/footer structure.)*
- **No tracked-caps labels (Gate 67):** Table headers, sidebar group labels, and section labels use `text-xs font-medium text-text-muted`, sentence case, untracked.
- **Clean copy & metadata (Gates 19, 63, F2):** Never chain 2+ middle dots (`· ·`), never glue arrows to link text (`Detail →`), never use en/em-dash (`–`/`—`) in UI copy or empty table cells (use `-` or `s.d.`), use real ellipsis (`…`).
- **Motion & media discipline (Gates 10a, 11):** Never `transition-all` or `transition-[width]`; explicit properties only (`color, background-color, border-color, opacity, transform`). Never scale/zoom images on hover.
- **Document hygiene (Gates 34, 75, F3, F16):** `overflow-x: clip` on `html, body`; `text-wrap: balance` on `h1, h2, h3`; `caret-color: var(--primary)`; `scrollbar-color: var(--surface-active) var(--canvas)`; narrative text capped at `max-w-[65ch]`; minimum readable size `12px` (`text-xs`).

## Controls & Typography
- **Primary:** `--primary` (`#f0f1f4`) fill, `--primary-foreground` (`#0c0d10`) text (~17.5:1), hover `--primary-hover` (`#ffffff`), `font-semibold`, `rounded-lg`.
- **Secondary / Outline:** `--surface-elevated` fill, `1px solid var(--border)`, `--text-primary` text, hover `--surface-active`.
- **Destructive:** `--status-danger-bg` fill, `border-status-danger-fg/25`, `--status-danger-fg` text.
- **Link:** `text-text-primary underline underline-offset-4 hover:text-primary-hover` (>= 15:1 contrast; never dark muted ink).
- **Sizes & Focus:** Standard controls `h-11 md:h-9` (44px mobile / 36px desktop); desktop row icon actions `h-8 w-8` with mandatory Indonesian `title`, `aria-label`, and instant `focus-visible:ring-2 focus-visible:ring-ring`; mobile cards keep labelled buttons `min-h-11`.
- **Typography:** Max 2 families: `Plus Jakarta Sans` (UI/headings) and `JetBrains Mono` (`tabular-nums` for report numbers `LH/...`, project/area codes, timestamps, currency).

## Motion
- Character: `brisk / restrained` — state transitions only, zero decorative entrance choreography.
- Durations: `--dur-micro` (`120ms`) for hover/focus/press states; `--dur-short` (`180ms`) for drawers and accordions. Under `prefers-reduced-motion: reduce`, transitions and animations end immediately.

## Exports
- Mapped directly in `archistudio-frontend/src/app/globals.css` via `:root` and Tailwind v4 `@theme inline` (`--color-surface-elevated`, `--color-border-subtle`, `--color-dv-1`..`--color-dv-5`, plus shadcn variable aliases pointing to Office tokens). Line 1 of `globals.css` carries the Hallmark `--scope app` stamp.

## Variants / Exclusions
- **Out of scope (DO NOT TOUCH):** All Field & Site Manager light-mode classes, tokens, and shells remain isolated and untouched: `.supervisor-mobile`, `.supervisor-mobile.project-mobile-shell`, `.report-form-theme`, `.field-bottom-navigation`, `.supervisor-main-menu-panel`, `FieldAppShell`, `SiteManagerReportHistory`, and `surface="field"` views.
