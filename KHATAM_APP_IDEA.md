# Standalone Quran Khatam App — Concept & Product Notes

> **Status:** v1 Web/PWA Build (Flutter Native Planned for v2)  
> **Scope:** A calm, offline-first **Daily Wird & Quran Khatam** companion for anyone who wants to complete the Quran from *Al-Fātiḥah* (1:1) to *An-Nās* (114:6) anchored to their daily prayer rhythm, Hijri calendar context, and authentic morning/evening/after-prayer *Adhkār*—kept separate from Hifz / Sabaq / Daura memorization workflows.

---

## Product Roadmap

- **v1 (Web / Offline-First PWA — Current Build):**
  - Built on the same Nuxt 4 + Hallmark Hum (warm grained paper & card-stock) theme as `hifz-companion`.
  - **Khatam al-Quran (Hero):** Pacing planner (15 / 30 / 60 / Custom / Open Pace), optional 5-prayer daily split (e.g., 4 pages per prayer), continuous bookmark across 604 Madani pages / 30 Juz / 114 Surahs, Calm Read + Listen Along + optional Voice Follow (`@tilawa/core`), and Khatam Completion Log + Duʿāʾ Khatm al-Qurʾān.
  - **Prayer Times, Hijri & Sunnah Fasting Reminders (Offline):** Astronomical prayer times computed locally via `adhan` (zero API calls), Hijri date, and **day-prior Nafl/Sunnah fasting reminders** (Sundays for Monday, Wednesdays for Thursday, day before *Ayyām al-Bīḍ* 13–15, *ʿArafah*, *Tāsūʿāʾ & ʿĀshūrāʾ*, first 9 days of Dhul-Ḥijjah, Six Days of Shawwāl, and Shaʿbān, with tomorrow's Fajr/Suhoor cutoff time and automatic exclusion of Eid & Tashrīq days).
  - **Daily Dhikr (*Adhkār*):** Curated Morning, Evening, and After-Prayer *Adhkār* with a tactile counter, surfaced contextually around the current prayer window.
  - **Local Quran Foundation Bundle:** Chapters, 30 Juz boundaries, full Uthmani + IndoPak text, and all 77,429 word-by-word meanings & transliterations pre-synced from Quran Foundation API v4 into static JSON (`public/data/quran/`) so runtime reading and word meanings require **zero API calls**.
  - **Tap-a-Word Pronunciation & Meaning:** Tap any word in the Mushaf to play its word-by-word pronunciation audio (cached offline) and inspect its transliteration and English meaning.
  - **Multiple Mushaf Styles & Scripts (QuranFlash-inspired):** Switch between Uthmani (Madani) and IndoPak (South Asian) scripts, 4 calligraphic Arabic fonts (*Amiri*, *Amiri Quran*, *Scheherazade New*, *Noto Naskh Arabic*), and 4 page looks (*Madani Paper*, *Classic Parchment*, *IndoPak Framed*, *Night Sanctuary*).
- **v2 (Native Flutter App — Future):**
  - Reliable local Adhan notifications, lock-screen / home-screen widgets, and native magnetometer Qibla compass for travel.

---

## Why a Separate App

Hifz (memorization) and Khatam (cover-to-cover reading/recitation) serve different mental models:

- **Hifz Companion** is built around small repeated portions (5–10 ayahs), memory testing, *Luqmah* hints, and Ustad classroom tracking.()
- **Khatam App** is built around **momentum, daily consistency, and completion**—moving steadily from Juz 1 to Juz 30 without memorization pressure.

Keeping it as its own lightweight app avoids cluttering the Hifz/Daura tool and lets the Khatam experience stay calm, focused, and ritual-driven.

---

## Core Features

### 1. Pacing & Daily Target Planner
- Choose a completion rhythm:
  - **15 Days** (2 Juz / day)
  - **30 Days** (1 Juz / day — classic Ramadan pace)
  - **60 Days** (½ Juz / day)
  - **100+ Days / Custom** (pages, *Rukūʿ*, or ayahs per day)
  - **Open Pace** (no deadline, just continuous progress)
- Automatically calculates today's slice (e.g., *Juz 4 · Āl-ʿImrān 93 – An-Nisāʾ 23*) and adjusts gently if a day is missed.

### 2. Continuous Bookmark & Progress
- Single clear progress bar (`0% → 100%` across 30 Juz / 114 Surahs / 6,236 Ayahs).
- Resumes at the exact last ayah/page with zero setup.
- Tracks current **Juz**, **Hizb / Rubʿ**, **Surah**, and **Ayah**.

### 3. Three Low-Friction Reading Modes
1. **Calm Read (Default):** Clean Mushaf text with one-tap **Mark Portion Complete**—works in silence, masjids, or while traveling without needing a microphone.
2. **Listen Along:** Auto-advancing Qari audio with ayah-by-ayah highlight for listening/following.
3. **Voice Follow (Optional `@tilawa/core`):** On-device voice tracking to follow along and catch skipped lines/ayahs for users who want active recitation verification.

### 4. Khatam Completion & History
- Milestone celebration on reaching *An-Nās* (114:6).
- Optional **Duʿāʾ Khatm al-Qurʾān** view at completion.
- **Khatam Log:** Records completed Khatams (Khatam #1, #2, … with start date, finish date, and total days) and lets the user start the next Khatam with one tap.

---

## Reusable Building Blocks from `hifz-companion`

If built later as its own repo/app, it can reuse:
- Quran text & Surah/Juz metadata (`useQuranData` + Juz boundaries)
- Qari audio streaming & offline caching (`useQariAudio`)
- Optional `@tilawa/core` voice tracking (`useTilawaMemorization` + 1-week TTL model cache)
- Offline-first PWA shell & warm grained paper typography
