export interface ChapterMeta {
  id: number
  nameSimple: string
  nameArabic: string
  translatedName: string
  versesCount: number
  revelationPlace: string
  bismillahPre: boolean
  pages: [number, number]
}

export interface JuzMeta {
  juzNumber: number
  verseMapping: Record<string, string>
  firstVerseId: number
  lastVerseId: number
  versesCount: number
}

export interface PageIndexEntry {
  /** Madani Mushaf page (1..604) */
  p: number
  /** Juz number (1..30) */
  j: number
  /** Hizb number (1..60) */
  h: number
  /** Starting Surah */
  s: number
  /** Starting Ayah */
  a: number
  /** Ending Surah */
  eS: number
  /** Ending Ayah */
  eA: number
  /** Verses count on this page */
  c: number
}

/** Compact word tuple: [textUthmani, textIndopak, englishMeaning, transliteration] */
export type CompactWordTuple = [string, string, string, string]

export interface CompactVerse {
  id: number
  /** verse_key e.g. "1:1" */
  k: string
  /** surah number */
  s: number
  /** ayah number */
  a: number
  /** page number */
  p: number
  /** juz number */
  j: number
  /** hizb number */
  h: number
  /** rub_el_hizb number */
  r: number
  /** Uthmani script */
  t: string
  /** IndoPak script */
  ti?: string
  /** Word-by-word tuples */
  w?: CompactWordTuple[]
}

export type QuranScript = 'uthmani' | 'indopak'
export type MushafStyle = 'madani' | 'parchment' | 'indopak' | 'night'
export type MushafFont = 'uthmani' | 'indopak' | 'amiri' | 'amiri-quran' | 'scheherazade' | 'noto-naskh'

export type KhatamPacePreset = '15d' | '30d' | '60d' | 'custom' | 'open'
export type ReadingMode = 'calm' | 'listen' | 'voice'
export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'
export type DhikrCategory = 'morning' | 'evening' | 'after-prayer' | 'bedtime' | 'sunnah-habits'

export interface KhatamPlan {
  preset: KhatamPacePreset
  /** Target pages per day (used for 15d=40, 30d=20, 60d=10, custom=N, open=4) */
  pagesPerDay: number
  /** Whether to split daily pages across the 5 daily prayers */
  splitAcrossPrayers: boolean
  /** Current Madani page bookmark (1..604). Represents the next page to read. */
  currentPage: number
  /** Pages completed today (keyed by YYYY-MM-DD) */
  dailyPagesCompleted: Record<string, number>
  /** Prayer slots checked off today (keyed by YYYY-MM-DD -> PrayerKey[]) */
  prayerSlotsDone: Record<string, PrayerKey[]>
  /** Current Khatam start date (YYYY-MM-DD) */
  startedAt: string
  /** Preferred reading mode */
  readingMode: ReadingMode
  /** Preferred Qari ID */
  reciterId: string
  /** Theme preference */
  theme: 'light' | 'dark'
  /** Arabic font size in rem */
  arabicFontRem: number
  /** Quran text script (Uthmani vs IndoPak) */
  script: QuranScript
  /** Mushaf page look (QuranFlash-inspired styles) */
  mushafStyle: MushafStyle
  /** Calligraphic Arabic font */
  mushafFont: MushafFont
  /** Show day-prior Sunnah/Nafl fasting reminders on Today */
  showFastingReminders: boolean
}

export interface KhatamLogEntry {
  id: string
  number: number
  startedAt: string
  completedAt: string
  totalDays: number
  preset: KhatamPacePreset
}

export type CalculationMethodKey =
  | 'MuslimWorldLeague'
  | 'UmmAlQura'
  | 'Egyptian'
  | 'Karachi'
  | 'NorthAmerica'
  | 'Dubai'
  | 'MoonsightingCommittee'
  | 'Singapore'

export interface PrayerSettings {
  cityName: string
  latitude: number
  longitude: number
  method: CalculationMethodKey
  madhab: 'shafi' | 'hanafi'
}

export interface PrayerSlotInfo {
  key: PrayerKey
  label: string
  time: Date
  formattedTime: string
  isCurrent: boolean
  isPassed: boolean
}

export interface DhikrItem {
  id: string
  category: DhikrCategory
  title: string
  bismillah?: boolean
  arabic: string
  transliteration: string
  translation: string
  reference: string
  targetCount: number
}
