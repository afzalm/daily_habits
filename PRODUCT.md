# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

Everyday Muslims—both global English-speaking readers and Malayalam/Kerala readers—who want a calm, steady, guilt-free daily habit of completing the Quran (Khatam), reciting authentic daily Adhkār, and staying anchored to local prayer times and Sunnah fasting days.

## Product Purpose

Quran Daily is a free, ad-free, offline-first Daily Wird and Quran Khatam companion. It helps readers move steadily from Sūrah Al-Fātiḥah (Page 1) to Sūrah An-Nās (Page 604) by splitting their chosen pace across the five daily prayers, pairing recitation with contextual Morning, Evening, After-Prayer, and Before-Sleep Adhkār, and surfacing local prayer times, Hijri dates, and day-prior Sunnah fasting reminders.

Success means a reader can open the app in any quiet moment—at home, in the masjid, or traveling without connectivity—immediately see today's portion, read one Mushaf page at a time, and keep going consistently without friction or guilt.

## Positioning

Unlike general Islamic super-apps crowded with ads, social feeds, or mandatory accounts—and deliberately separate from Hifz/memorization tools (like `hifz-companion`)—Quran Daily combines prayer-anchored Khatam momentum, zero-API offline Quran and astronomical prayer computation, authentic Hisn al-Muslim Adhkār with self-hosted audio, and first-class English + Malayalam (`/ml`) support in one calm, private tool.

## Operating Context

- **Web PWA:** Live at `https://daily.thauba.com` (English) and `https://daily.thauba.com/ml` (Malayalam), installable to home screen for offline use.
- **Native Mobile:** Companion Android (`mobile/android/`) and iOS (`mobile/ios/`) apps sharing the same bundled Quran data, Arabic fonts, and Adhkār audio.
- **Daily Rituals:** Used briefly around each of the five daily prayers (Fajr, Dhuhr, Asr, Maghrib, Isha), during morning/evening Adhkār windows, before sleep, and the evening before Sunnah fasting days (Monday/Thursday, Ayyām al-Bīḍ, ʿArafah, ʿĀshūrāʾ).

## Capabilities and Constraints

- **Always free, ad-free, and private:** All reading progress, bookmarks, Khatam logs, Dhikr counts, and prayer location settings stay locally on the user's device with no mandatory login or paywall.
- **Offline-first, zero runtime API dependency:** All 114 chapters, 30 Juzs, 604 Mushaf pages, 6,236 verses, and 77,429 word-by-word meanings/transliterations are pre-bundled under `public/data/quran/`; all 42 Adhkār voice files are self-hosted under `public/audio/dhikr/`; prayer times and Hijri dates are calculated locally on device (`adhan`).
- **Reading & recitation modes:** Single-page book-view Mushaf with portion progress (`1/N`), Uthmani (Madani Hafs) and IndoPak (Nastaleeq) scripts, tap-a-word pronunciation and meaning, Calm Read, Listen Along (Qari audio), and optional on-device Voice Follow (`@tilawa/core`).
- **Flexible, non-punitive pacing:** 15-day, 30-day, 60-day, Custom (1–120 pages/day), and Open Pace presets with optional 5-prayer daily split; missed days never punish streaks and the bookmark simply resumes.
- **Bilingual web edition:** Full English (`/`) and Malayalam (`/ml`) UI, Adhkār translations, Hadith references, Hijri months, and Sunnah fasting reminders.
- **Scope boundary:** Keep separate from Hifz / Sabaq / Daura memorization workflows.
- **Undecided:** Whether Malayalam word-by-word/verse Quran translations will also be bundled into `public/data/quran/` in a future iteration, and whether additional languages beyond English and Malayalam will be added.

## Brand Commitments

- **Name:** Quran Daily (English) / ഖുർആൻ ഡെയ്‌ലി (Malayalam); domain `daily.thauba.com`.
- **Voice:** Calm, respectful, concise, and grounded in authentic Islamic terminology and verified Hadith/Quran references.

## Evidence on Hand

- `public/data/quran/` — Pre-bundled Quran Foundation dataset (chapters, 604 pages, Uthmani & IndoPak text, 77,429 word meanings/transliterations).
- `public/audio/dhikr/` — 42 self-hosted offline Adhkār and Duʿāʾ Khatm al-Qurʾān audio files.
- `app/data/adhkar.ts` & `app/data/adhkar.ml.ts` — 50 curated Adhkār items + Duʿāʾ Khatm al-Qurʾān with verified Hadith references in English and Malayalam.
- `app/utils/sunnahFasting.ts` — Offline Hijri conversion and Sunnah/Nafl fasting calendar logic with Hadith citations.
- `KHATAM_APP_IDEA.md` — Original product concept and roadmap notes.
- *Absences not to fabricate:* No user testimonials, press quotes, app-store ratings, or user-count metrics are on hand; never invent them.

## Product Principles

1. **Calm, ritual-first utility:** Every screen should serve the current prayer window, reading portion, or dhikr without clutter, ads, or social noise.
2. **Offline and private by default:** Core reading, Adhkār, and prayer/fasting schedules must work reliably offline with local device storage and zero login gates.
3. **Momentum without guilt:** Support consistent Khatam completion across flexible paces without punitive streaks or anxiety.
4. **Authentic and bilingual:** Preserve accurate Quran scripts, verified Hadith references, and natural English and Malayalam copy across all surfaces.

## Accessibility & Inclusion

- Support both light and dark reading environments (including dedicated night Mushaf reading), adjustable Arabic text sizing (`A-`/`A+`), keyboard navigation, screen-reader labels/states (`aria-pressed`, `aria-expanded`, semantic landmarks), reduced-motion preferences, and proper `lang="en"` / `lang="ml"` / `dir="rtl"` document semantics.
