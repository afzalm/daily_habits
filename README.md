# daily_habits

**Khatam & Wird** — an offline-first Nuxt 4 PWA for daily Quran Khatam, prayer-anchored reading, Hijri & Sunnah fasting reminders, and self-hosted daily Adhkār.

Live at https://daily.thauba.com

## Highlights
- **Printed Mushaf Reader (`/read`):** Authentic book-proportioned Mushaf page with self-hosted `UthmanicHafs` & `IndoPakNastaleeq` fonts, 4 visual styles, tap-a-word pronunciation + English meaning, Calm Read, Listen Along, and optional Voice Follow.
- **Zero Runtime Quran API Calls:** All 114 chapters, 30 Juzs, 604 pages, 6,236 verses, and 77,429 word-by-word meanings/transliterations are pre-bundled under `public/data/quran/`.
- **Daily Adhkār (`/dhikr`):** Morning, Evening, After Prayer, Before Sleep, and Sunnah Habits with 42 self-hosted offline voice files under `public/audio/dhikr/`.
- **Prayer Rhythm & Sunnah Fasting (`/prayer`):** Offline astronomical prayer times (`adhan`), Hijri calendar, and day-prior Nafl/Sunnah fasting reminders.
- **Khatam Plan & Log (`/plan`):** 15/30/60/Custom/Open pacing, 5-prayer daily split, continuous bookmark, and Khatam completion log.

## Local Development
```bash
bun install
bun run dev
```
