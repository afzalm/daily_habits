---
name: Quran Daily
description: Warm grained-paper and tactile card-stock design system for an intimate, offline-first daily Quran Khatam, Adhkār, and prayer companion.
colors:
  saffron-gold: "oklch(87% 0.175 96)"
  saffron-deep: "oklch(72% 0.16 92)"
  sage-mint: "oklch(82% 0.15 152)"
  sage-mint-deep: "oklch(48% 0.12 155)"
  cobalt-focus: "oklch(50% 0.17 250)"
  grained-ivory: "oklch(97% 0.012 95)"
  ivory-tinted: "oklch(94.5% 0.018 95)"
  ivory-recessed: "oklch(91% 0.022 95)"
  card-ivory: "oklch(98.8% 0.007 95)"
  meadow-hill: "oklch(94.5% 0.03 118)"
  sky-sugar: "oklch(89% 0.035 236)"
  deep-slate-ink: "oklch(20% 0.014 255)"
  slate-ink-secondary: "oklch(29% 0.014 255)"
  slate-muted: "oklch(47% 0.014 255)"
  paper-rule: "oklch(87% 0.016 95)"
  card-edge: "oklch(83% 0.04 88)"
  madani-paper: "oklch(98.2% 0.016 90)"
  madani-frame: "oklch(72% 0.06 82)"
  night-paper: "oklch(18% 0.014 255)"
  night-mushaf: "oklch(15.5% 0.016 255)"
  error-crimson: "oklch(52% 0.19 27)"
  success-leaf: "oklch(50% 0.12 150)"
typography:
  display:
    fontFamily: "Chillax, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 4vw + 0.5rem, 3.5rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Chillax, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 2vw + 0.75rem, 2.25rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Chillax, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 0.75vw + 0.875rem, 1.45rem)"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Chillax, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  label:
    fontFamily: "Chillax, ui-rounded, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0em"
  arabic-mushaf:
    fontFamily: "Scheherazade New, IndoPakNastaleeq, UthmanicHafs, Amiri Quran, serif"
    fontSize: "2.15rem"
    fontWeight: 400
    lineHeight: 2.38
    letterSpacing: "0em"
  malayalam-body:
    fontFamily: "Noto Sans Malayalam, Chillax, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
rounded:
  input: "14px"
  stock: "16px"
  card: "24px"
  pill: "999px"
spacing:
  3xs: "2px"
  2xs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  2xl: "64px"
  3xl: "96px"
components:
  button-primary:
    backgroundColor: "{colors.saffron-gold}"
    textColor: "{colors.deep-slate-ink}"
    rounded: "{rounded.stock}"
    padding: "0 24px"
    height: "44px"
  button-mint:
    backgroundColor: "{colors.sage-mint}"
    textColor: "{colors.deep-slate-ink}"
    rounded: "{rounded.stock}"
    padding: "0 24px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.card-ivory}"
    textColor: "{colors.deep-slate-ink}"
    rounded: "{rounded.stock}"
    padding: "0 24px"
    height: "44px"
  button-small:
    backgroundColor: "{colors.card-ivory}"
    textColor: "{colors.deep-slate-ink}"
    rounded: "{rounded.input}"
    padding: "0 12px"
    height: "36px"
  card-surface:
    backgroundColor: "{colors.card-ivory}"
    textColor: "{colors.deep-slate-ink}"
    rounded: "{rounded.card}"
    padding: "24px"
  input-field:
    backgroundColor: "{colors.card-ivory}"
    textColor: "{colors.deep-slate-ink}"
    rounded: "{rounded.input}"
    padding: "8px 12px"
    height: "40px"
  badge-pill:
    backgroundColor: "{colors.ivory-tinted}"
    textColor: "{colors.slate-ink-secondary}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
---

# Design System: Quran Daily

## Overview

**Creative North Star: "The Pocket Mushaf"**

Quran Daily feels like opening a well-kept pocket Mushaf on a quiet desk: warm grained ivory paper, softly rounded card-stock controls that depress gently under the thumb, and book-proportioned Arabic pages centered on one leaf at a time. The visual world borrows tactile warmth from printed books rather than glossy consumer apps, keeping every surface calm enough for Fajr stillness and focused enough for quick five-minute sessions between prayers.

Rather than competing with Arabic calligraphy through heavy chrome, gradients, or neon dark themes, the interface lets paper tone and hairline borders organize the page. Controls announce themselves through physical card-stock edges and warm Saffron Gold or Sage Mint accents, then recede the moment the reader enters the Mushaf leaf.

**Key Characteristics:**
- Warm grained-paper canvas (`--grain` and `--fibre` SVG noise overlays) across light and dark modes.
- Tactile card-stock buttons with a physical bottom edge (`--edge`) that lifts on hover and presses flush on tap.
- Book-proportioned single-page Mushaf leaf (`720px` max width) with traditional double frame, cartouche header, and Arabic-digit ayah rosettes.
- Calm multi-script typography uniting Chillax (English), Noto Sans Malayalam (`/ml`), and authentic calligraphic Arabic faces (`Scheherazade New`, `UthmanicHafs`, `IndoPakNastaleeq`, `Amiri Quran`, `Noto Naskh Arabic`).

## Colors

The palette is warm, paper-first, and high-contrast, built in OKLCH so light and dark themes retain perceptual legibility without harsh pure-black or pure-white glare.

### Primary
- **Saffron Gold** (`oklch(87% 0.175 96)`): Hero Khatam card fill, primary call-to-action buttons, active mobile tab pill, current prayer slot highlight, and selected Mushaf word/ayah focus. Always paired with **Deep Slate Ink** (`oklch(20% 0.014 255)`)—never white text—for strong contrast in both light and dark modes.
- **Saffron Deep** (`oklch(72% 0.16 92)`): Pressed bottom edge and border accent for Saffron Gold surfaces, sticky word inspector, and global audio bar.

### Secondary
- **Sage Mint** (`oklch(82% 0.15 152)` in light; `oklch(42% 0.1 152)` in dark): Completion actions (`Mark Pages Done`), active toggle states (`Enabled`, `Reminders On`), and positive status badges (`Fast Today`, `Portion 1/4`).
- **Sage Mint Deep** (`oklch(48% 0.12 155)` in light; `oklch(64% 0.12 155)` in dark): Progress bar fill, completed prayer-slot and dhikr-card borders, and pressed edge on mint buttons.
- **Meadow Hill** (`oklch(94.5% 0.03 118)` in light; `oklch(24% 0.025 140)` in dark): Soft tinted surface for Adhkār cards, Sunnah fasting reminders, and completed Dhikr states.
- **Sky Sugar** (`oklch(89% 0.035 236)` in light; `oklch(25% 0.03 245)` in dark): Secondary calm surface for Frequent Surahs quick-launch card.

### Tertiary
- **Cobalt Focus** (`oklch(50% 0.17 250)`): Dedicated keyboard `:focus-visible` ring and input focus outline so focus states never blend into Saffron Gold or Sage Mint.

### Neutral
- **Grained Ivory** (`oklch(97% 0.012 95)` in light; `oklch(18% 0.014 255)` in dark): Root page paper canvas.
- **Card Ivory** (`oklch(98.8% 0.007 95)` in light; `oklch(21% 0.014 255)` in dark): Elevated card, topbar, input, and secondary button fill.
- **Ivory Tinted / Recessed** (`oklch(94.5% 0.018 95)` / `oklch(91% 0.022 95)` in light; `oklch(22% ...)` / `oklch(26% ...)` in dark): Muted inner containers, segmented control tracks, inactive prayer slots, and progress track background.
- **Deep Slate Ink / Secondary / Muted** (`oklch(20% ...)` / `oklch(29% ...)` / `oklch(47% ...)` in light; `oklch(95% ...)` / `oklch(84% ...)` / `oklch(68% ...)` in dark): Primary copy, badge text, and supporting metadata.
- **Paper Rule & Card Edge** (`oklch(87% 0.016 95)` / `oklch(83% 0.04 88)` in light; `oklch(32% ...)` / `oklch(14% ...)` in dark): `1px` hairline dividers and pressed bottom edge on neutral card-stock buttons.
- **Mushaf Paper Themes:** Four dedicated book surfaces—Madani Paper (`oklch(98.2% 0.016 90)`), Classic Parchment (`oklch(93.5% 0.036 84)`), IndoPak Framed (`oklch(98.6% 0.01 120)`), and Night Sanctuary (`oklch(15.5% 0.016 255)`).

### Named Rules
**The Dark Ink on Gold Rule.** Saffron Gold surfaces (`card-accent`, `btn-primary`, `badge-accent`, `prayer-slot--current`, active `mobile-tab`) must always render **Deep Slate Ink** (`--color-accent-ink`), even in dark theme, so contrast never drops below WCAG AA.

## Typography

**Display & Body Font (English):** `Chillax` with `ui-rounded, ui-sans-serif, system-ui, sans-serif` fallback—warm, softly geometric letterforms that pair naturally with rounded card-stock surfaces.
**Malayalam Edition Font (`/ml`):** `Noto Sans Malayalam` (400–700) with zero negative tracking (`--tracking-display: 0`), `line-height: 1.3`, and `word-break: keep-all` on headings so Malayalam conjuncts never clip or split mid-word.
**Arabic Mushaf & Adhkār Fonts:** `Scheherazade New` (default), self-hosted `UthmanicHafs` (`UthmanicHafs1Ver18.woff2`), self-hosted `IndoPakNastaleeq` (`IndoPakNastaleeq.woff2`), `Amiri Quran`, and `Noto Naskh Arabic`—set generously (`2.15rem` default, user-adjustable `1.5rem–3.2rem`) with open line height (`2.35–2.65`) for clear diacritics.
**Tabular Numerals:** All counters, prayer times, page numbers, Hijri dates, and Khatam table columns apply `font-variant-numeric: tabular-nums` (`.num`).

### Hierarchy
- **Display (`h1`)** (`600`, `clamp(2.25rem, 4vw + 0.5rem, 3.5rem)` in EN / `clamp(1.65rem, 2.6vw + 0.5rem, 2.45rem)` in ML, `line-height: 1.1`, `-0.025em` tracking, `max-width: 24ch`): Hero and page headings.
- **Headline (`h2`)** (`600`, `clamp(1.5rem, 2vw + 0.75rem, 2.25rem)` in EN / `clamp(1.3rem, 1.6vw + 0.6rem, 1.75rem)` in ML, `line-height: 1.1`, `max-width: 34ch`): Major card section titles.
- **Title (`h3`)** (`600`, `clamp(1.125rem, 0.75vw + 0.875rem, 1.45rem)`, `line-height: 1.25`, `max-width: 44ch`): Secondary card headings and modal titles.
- **Body (`p`)** (`400`, `1rem`, `line-height: 1.55`, `text-wrap: pretty`; `.muted` at `0.875rem`, `max-width: 62ch` in `.heading-block`): Descriptions, translations, and guidance copy.
- **Label (`.field-label`, `.stat-label`, `.badge`)** (`600`, `0.8125rem`): Form labels, metadata chips, and table headers.
- **Arabic Mushaf (`.mushaf-body`, `.arabic-text`)** (`400`, `2.15rem` desktop / `1.9rem` mobile, `line-height: 2.38`, `direction: rtl`): Continuous justified Quran text and Adhkār passages.

### Named Rules
**The Script-Respectful Tracking Rule.** Tight negative display tracking (`-0.025em`) applies only to Latin headings; Arabic and Malayalam (`html[lang="ml"]`) always use `0` letter-spacing so ligatures and vowel marks remain intact.

## Layout

- **App Shell (`.app-shell`):** Centered single-column container (`max-width: 1080px`) with responsive horizontal gutters (`24px` desktop, `18px` below `60rem`, `14px` below `40rem`) and generous bottom clearance (`96px` desktop; `92px + safe-area-inset-bottom` mobile for the fixed tab bar, expanding when the global audio bar is active).
- **Mushaf Reading Column (`.mushaf-toolbar`, `.mushaf-leaf`, `.word-inspector`):** Narrowed to a book-proportioned `720px` max width centered inside the app shell.
- **Grids:**
  - `.prayer-grid`: 5 equal columns on desktop (`repeat(5, minmax(0, 1fr))`), collapsing to `repeat(auto-fit, minmax(110px, 1fr))` below `44rem`.
  - `.grid-2`: 2 equal columns (`16px` gap), collapsing to 1 column below `48rem`.
  - `.summary-stats`: 3-column stat bar that stays 3-up across desktop and mobile (`390px`).
- **Spacing Rhythm:** Vertical stacks use `24px` (`--space-lg`) between major sections (`.stack-lg`), `16px` (`--space-md`) inside cards (`.stack`), `8px`–`12px` (`--space-xs`/`--space-sm`) within control groups, and `4px` (`--space-2xs`) between a heading and its supporting subtitle (`.heading-block`).

## Elevation & Depth

**Tactile Card-Stock** elevation uses two distinct, restrained mechanisms: softly lifted paper cards resting on the grained canvas, and interactive buttons given a physical pressed bottom edge (`--edge`) rather than blurry glow shadows. Inside cards, hierarchy is flat and tonal (`.card-muted`, `.prayer-slot`, `.segmented`) separated by `1px` hairline rules.

### Shadow Vocabulary
- **Card Ambient Lift (`--shadow-card`):** `0 1px 2px oklch(20% 0.014 255 / 0.06), 0 12px 28px -14px oklch(20% 0.014 255 / 0.22)` — used on topbar, primary cards, modals, sticky word inspector, and global audio bar.
- **Card-Stock Button Edge:** `inset 0 0 0 1px var(--color-rule), 0 var(--edge) 0 0 var(--color-edge)` (`--edge: 5px` default, `7px` hover with `translate: 0 -2px`, `1px` active with `translate: 0 4px`; small buttons use `4px` / `5px` / `1px`).
- **Mushaf Leaf Depth:** `inset 0 0 28px color-mix(in oklab, var(--leaf-frame) 16%, transparent), 0 2px 6px color-mix(in oklab, var(--color-ink) 8%, transparent), 0 18px 36px -18px color-mix(in oklab, var(--color-ink) 26%, transparent)` — soft book-page vignette plus grounded drop shadow.

### Named Rules
**The Pressed Edge Rule.** Interactive buttons convey affordance through a crisp bottom card-stock edge (`--edge`) and vertical press translation—never soft neon glows or zero-offset colored halos.

## Shapes

Every radius steps down cleanly from outer container to inner control so nested elements stay concentric:
- **Outer Cards & Topbar (`--radius-card`):** Gently rounded `24px` on desktop, tightening to `16px` below `48rem` so mobile cards don't waste corner space.
- **Buttons, Inner Panels & Mushaf Leaf (`--radius-stock`):** `16px` radius for primary buttons, `.card-muted`, `.prayer-slot`, `.dhikr-tap`, and `.mushaf-leaf`.
- **Inputs, Small Buttons & Nav Tabs (`--radius-input`):** `14px` radius for `.input`, `.select`, `.btn-sm`, `.nav-link`, `.seg-btn`, and `.mobile-tab`.
- **Badges, Cartouches & Progress Tracks (`--radius-pill`):** Full `999px` pill radius for `.badge`, `.progress-track`, `.mushaf-surah-cartouche`, and `.mushaf-ayah-end` rosettes.
- **Borders:** `1px` hairline (`--rule-hair`) using `--color-rule` for neutral containers; `2px` frame border with double-line inset shadow inside `.mushaf-leaf-inner`, and `2px solid var(--color-accent-deep)` on floating sticky utilities (`.word-inspector`, `.global-audio-inner`).

## Components

### Card-Stock Buttons (`.btn`, `.btn-primary`, `.btn-mint`, `.btn-sm`)
*Tactile paper-stock buttons with a physical bottom edge that lifts on hover and presses down on click.*
- **Shape & Padding:** `16px` radius, `min-height: 44px`, `0 24px` horizontal padding (`.btn-sm`: `14px` radius, `min-height: 36px`, `0 12px` padding, `0.8125rem` bold).
- **Variants:** Default (`Card Ivory` + `--color-edge`), Primary (`Saffron Gold` + `--color-accent-deep`), Mint (`Sage Mint` + `--color-mint-deep`).
- **States:** Hover lifts `2px` (`--edge: 7px`), active presses down `4px` (`--edge: 1px`), disabled drops to `opacity: 0.45` with `cursor: not-allowed`, keyboard focus shows `2px solid var(--color-focus)` with `2px` offset. In Malayalam (`html[lang="ml"]`), buttons allow graceful multi-line wrapping with `max-width: 100%`.

### Surface Cards (`.card`, `.card-accent`, `.card-hill`, `.card-sugar`, `.card-muted`)
*Warm paper sheets that group each daily ritual without nested box clutter.*
- **Shape & Padding:** `24px` radius (`16px` mobile), `24px` padding (`16px` mobile), `1px` hairline border, grained paper background, `--shadow-card`. `.card-muted` uses `16px` radius and `16px` padding with flat tonal fill (`--color-paper-2`) and no shadow.

### Badges & Pills (`.badge`, `.badge-accent`, `.badge-ok`, `.badge-card`)
*Compact tabular-numeral status chips for Juz, page range, portion (`1/4`), Hijri date, and countdowns.*
- **Shape & Padding:** `999px` pill radius, `4px 12px` padding, `0.8125rem` semibold, `1px` border.

### Form Inputs & Selects (`.input`, `.select`, `.form-inline`)
*Quiet ivory fields with crisp focus rings and inline action alignment.*
- **Shape & Padding:** `14px` radius, `min-height: 40px`, `8px 12px` padding, `1px solid var(--color-rule)` border on `Card Ivory`.
- **States:** Hover deepens border to `--color-muted`; `:focus-visible` switches border to `--color-focus` with a soft translucent outer ring.

### Segmented Control (`.segmented`, `.seg-btn`, `.seg-btn--active`)
*Recessed paper tray for mutually exclusive tabs (Adhkār sets, reading mode, Arabic script).*
- **Shape & Padding:** `16px` tray radius on `--color-paper-2` with `4px` inset padding; buttons have `14px` radius, `min-height: 36px`, and active state raises to `Card Ivory` with `1px` inset rule.

### Navigation (`.topbar`, `.nav-link`, `.mobile-tabbar`)
*Desktop card topbar with left/right route groups; native-feel blurred bottom tab bar below `48rem`.*
- **Desktop:** Sticky-free rounded card header with brand mark (`خ`), Hijri/countdown badges, language switcher (`മലയാളം`/`English`), theme toggle, and two-group primary nav.
- **Mobile (`<= 48rem`):** Sticky compact topbar + fixed 5-column frosted bottom tab bar (`backdrop-filter: blur(14px)`, `48px` touch targets, Saffron Gold active pill).

### Signature Component: Printed Mushaf Leaf (`.mushaf-leaf`, `.mushaf-leaf-inner`)
*Book-proportioned Arabic reading page centered at `720px` with traditional double border, RTL running header (`الجزء` + `سورة`), sculpted surah cartouche, interactive tap-a-word spans, and Arabic-digit ayah end rosettes.*
- **States:** Word hover tints softly with `34%` Saffron Gold; selected word highlights in full Saffron Gold + Deep Slate Ink and opens the sticky `.word-inspector` card; active Qari/voice ayah highlights in Saffron Gold.

### Tactile Prayer Slots & Dhikr Cards (`.prayer-slot`, `.dhikr-tap`)
*Full-card tap targets that shift from recessed paper to Saffron Gold (current prayer) or Meadow Hill + Sage Mint Deep border (completed).*

## Do's and Don'ts

### Do:
- **Do** preserve the warm grained-paper surfaces (`--grain`, `--color-paper`, `--color-card`) and `1px` hairline rules across all new screens and states.
- **Do** use **Deep Slate Ink** (`--color-accent-ink`) on every Saffron Gold surface (`--color-accent`), in both light and dark modes.
- **Do** keep tabular numerals (`.num`) on all prayer times, Hijri dates, page numbers, percentages, and dhikr counters.
- **Do** respect `html[lang="ml"]` typography rules (`--tracking-display: 0`, `line-height: 1.3`, `word-break: keep-all`) and Arabic `direction: rtl` with generous line height (`2.35+`).
- **Do** keep `prefers-reduced-motion` support intact and use transform-only progress bar animations (`scaleX`).

### Don't:
- **Don't** introduce pure `#000000` / `#ffffff` backgrounds, glossy glassmorphism cards, gradient text, or zero-offset neon glow shadows.
- **Don't** place white text on Saffron Gold (`--color-accent`) or use negative letter-spacing on Arabic or Malayalam text.
- **Don't** replace card-stock buttons with flat unstyled links for primary actions, or nest shadowed cards inside shadowed cards (use `.card-muted` for inner containers).
- **Don't** clutter the Mushaf reading column beyond `720px` or stack multiple Mushaf pages by default when opening today's portion (keep single-page book view with `Portion 1/N`).
