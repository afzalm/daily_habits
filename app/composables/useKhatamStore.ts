import { ref, computed } from 'vue'
import type {
  DhikrCategory,
  KhatamLogEntry,
  KhatamPacePreset,
  KhatamPlan,
  PrayerKey,
} from '~/types/khatam'
import { ADHKAR_ITEMS } from '~/data/adhkar'

const PLAN_KEY = 'khatam:plan:v1'
const LOG_KEY = 'khatam:log:v1'
const DHIKR_KEY = 'khatam:dhikr:v1'

export const TOTAL_MUSHAF_PAGES = 604

export function todayIsoDate(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const PACE_PRESETS: Array<{
  id: KhatamPacePreset
  label: string
  pagesPerDay: number
  summary: string
}> = [
  { id: '15d', label: '15 Days', pagesPerDay: 40, summary: '2 Juz per day (8 pages per prayer)' },
  { id: '30d', label: '30 Days', pagesPerDay: 20, summary: '1 Juz per day (4 pages per prayer)' },
  { id: '60d', label: '60 Days', pagesPerDay: 10, summary: 'Half Juz per day (2 pages per prayer)' },
  { id: 'custom', label: 'Custom', pagesPerDay: 5, summary: 'Choose your own daily page count' },
  { id: 'open', label: 'Open Pace', pagesPerDay: 4, summary: 'No deadline, steady daily reading' },
]

function defaultPlan(): KhatamPlan {
  return {
    preset: '30d',
    pagesPerDay: 20,
    splitAcrossPrayers: true,
    currentPage: 1,
    dailyPagesCompleted: {},
    prayerSlotsDone: {},
    startedAt: todayIsoDate(),
    readingMode: 'calm',
    reciterId: 'Husary_128kbps',
    theme: 'light',
    arabicFontRem: 1.85,
    script: 'uthmani',
    mushafStyle: 'madani',
    mushafFont: 'scheherazade',
    showFastingReminders: true,
  }
}

interface DailyDhikrStore {
  date: string
  counts: Record<string, number>
}

const plan = ref<KhatamPlan>(defaultPlan())
const khatamLog = ref<KhatamLogEntry[]>([])
const dhikrState = ref<DailyDhikrStore>({ date: todayIsoDate(), counts: {} })
const justCompletedKhatam = ref(false)
let hydrated = false

function applyTheme(theme: 'light' | 'dark') {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('data-theme', theme)
}

function hydrateStore() {
  if (hydrated || typeof window === 'undefined') return
  hydrated = true
  try {
    const rawPlan = localStorage.getItem(PLAN_KEY)
    if (rawPlan) {
      plan.value = { ...defaultPlan(), ...(JSON.parse(rawPlan) as Partial<KhatamPlan>) }
    }
    const rawLog = localStorage.getItem(LOG_KEY)
    if (rawLog) {
      khatamLog.value = JSON.parse(rawLog) as KhatamLogEntry[]
    }
    const rawDhikr = localStorage.getItem(DHIKR_KEY)
    const today = todayIsoDate()
    if (rawDhikr) {
      const parsed = JSON.parse(rawDhikr) as DailyDhikrStore
      if (parsed.date === today) {
        dhikrState.value = parsed
      } else {
        dhikrState.value = { date: today, counts: {} }
      }
    }
  } catch {
    // Fallback to defaults
  }
  applyTheme(plan.value.theme)
}

function persistPlan() {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(PLAN_KEY, JSON.stringify(plan.value))
  } catch {
    // Ignore storage quota errors
  }
}

function persistLog() {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify(khatamLog.value))
  } catch {
    // Ignore
  }
}

function persistDhikr() {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(DHIKR_KEY, JSON.stringify(dhikrState.value))
  } catch {
    // Ignore
  }
}

export function useKhatamStore() {
  hydrateStore()

  const today = computed(() => todayIsoDate())
  const pagesCompleted = computed(() => Math.max(0, Math.min(TOTAL_MUSHAF_PAGES, plan.value.currentPage - 1)))
  const pagesRemaining = computed(() => Math.max(0, TOTAL_MUSHAF_PAGES - pagesCompleted.value))
  const progressPercent = computed(() =>
    Math.min(100, Math.round((pagesCompleted.value / TOTAL_MUSHAF_PAGES) * 1000) / 10)
  )

  const todayDonePages = computed(() => plan.value.dailyPagesCompleted[today.value] || 0)
  const todayTargetPages = computed(() => Math.max(1, plan.value.pagesPerDay))
  const todayRemainingPages = computed(() => Math.max(0, todayTargetPages.value - todayDonePages.value))
  const pagesPerPrayer = computed(() => Math.max(1, Math.ceil(todayTargetPages.value / 5)))

  const todaySliceStart = computed(() => Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, plan.value.currentPage)))
  const todaySliceEnd = computed(() => {
    const chunk = plan.value.splitAcrossPrayers
      ? Math.min(pagesPerPrayer.value, Math.max(1, todayRemainingPages.value || pagesPerPrayer.value))
      : Math.max(1, todayRemainingPages.value || todayTargetPages.value)
    return Math.min(TOTAL_MUSHAF_PAGES, todaySliceStart.value + chunk - 1)
  })

  const todayPrayerSlotsDone = computed<PrayerKey[]>(() => plan.value.prayerSlotsDone[today.value] || [])

  const estimatedDaysLeft = computed(() => {
    if (plan.value.preset === 'open') return null
    return Math.ceil(pagesRemaining.value / Math.max(1, plan.value.pagesPerDay))
  })

  function updatePlan(patch: Partial<KhatamPlan>) {
    plan.value = { ...plan.value, ...patch }
    if (patch.theme) applyTheme(patch.theme)
    persistPlan()
  }

  function setPacePreset(preset: KhatamPacePreset, customPages?: number) {
    const found = PACE_PRESETS.find((p) => p.id === preset)
    const pagesPerDay =
      preset === 'custom'
        ? Math.max(1, Math.min(120, customPages ?? plan.value.pagesPerDay))
        : found?.pagesPerDay ?? 20
    updatePlan({ preset, pagesPerDay })
  }

  function toggleTheme() {
    updatePlan({ theme: plan.value.theme === 'light' ? 'dark' : 'light' })
  }

  function markPagesComplete(pageCount: number, prayerKey?: PrayerKey) {
    const count = Math.max(1, Math.round(pageCount))
    const key = todayIsoDate()
    const nextDaily = { ...plan.value.dailyPagesCompleted }
    nextDaily[key] = (nextDaily[key] || 0) + count

    const nextSlots = { ...plan.value.prayerSlotsDone }
    if (prayerKey) {
      const existing = nextSlots[key] || []
      if (!existing.includes(prayerKey)) {
        nextSlots[key] = [...existing, prayerKey]
      }
    }

    const nextPage = plan.value.currentPage + count
    if (nextPage > TOTAL_MUSHAF_PAGES) {
      updatePlan({
        currentPage: TOTAL_MUSHAF_PAGES + 1,
        dailyPagesCompleted: nextDaily,
        prayerSlotsDone: nextSlots,
      })
      justCompletedKhatam.value = true
    } else {
      updatePlan({
        currentPage: nextPage,
        dailyPagesCompleted: nextDaily,
        prayerSlotsDone: nextSlots,
      })
    }
  }

  function setBookmarkPage(page: number) {
    const safe = Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, Math.round(page)))
    justCompletedKhatam.value = false
    updatePlan({ currentPage: safe })
  }

  function togglePrayerSlot(prayerKey: PrayerKey) {
    const key = todayIsoDate()
    const existing = plan.value.prayerSlotsDone[key] || []
    const nextSlots = { ...plan.value.prayerSlotsDone }
    if (existing.includes(prayerKey)) {
      nextSlots[key] = existing.filter((p) => p !== prayerKey)
      updatePlan({ prayerSlotsDone: nextSlots })
    } else {
      markPagesComplete(pagesPerPrayer.value, prayerKey)
    }
  }

  function recordKhatamAndStartNext() {
    const start = new Date(plan.value.startedAt || todayIsoDate())
    const finish = new Date()
    const totalDays = Math.max(1, Math.round((finish.getTime() - start.getTime()) / 86400000) + 1)
    const entry: KhatamLogEntry = {
      id: `${Date.now()}`,
      number: khatamLog.value.length + 1,
      startedAt: plan.value.startedAt,
      completedAt: todayIsoDate(),
      totalDays,
      preset: plan.value.preset,
    }
    khatamLog.value = [entry, ...khatamLog.value]
    persistLog()

    justCompletedKhatam.value = false
    updatePlan({
      currentPage: 1,
      startedAt: todayIsoDate(),
    })
  }

  function getDhikrCount(id: string): number {
    if (dhikrState.value.date !== todayIsoDate()) {
      dhikrState.value = { date: todayIsoDate(), counts: {} }
    }
    return dhikrState.value.counts[id] || 0
  }

  function incrementDhikr(id: string, target: number) {
    const todayKey = todayIsoDate()
    if (dhikrState.value.date !== todayKey) {
      dhikrState.value = { date: todayKey, counts: {} }
    }
    const cur = dhikrState.value.counts[id] || 0
    if (cur >= target) return
    dhikrState.value = {
      date: todayKey,
      counts: { ...dhikrState.value.counts, [id]: cur + 1 },
    }
    persistDhikr()
  }

  function resetDhikrCategory(category: DhikrCategory) {
    const nextCounts = { ...dhikrState.value.counts }
    for (const item of ADHKAR_ITEMS) {
      if (item.category === category) {
        delete nextCounts[item.id]
      }
    }
    dhikrState.value = { date: todayIsoDate(), counts: nextCounts }
    persistDhikr()
  }

  function categoryProgress(category: DhikrCategory): { done: number; total: number } {
    const items = ADHKAR_ITEMS.filter((i) => i.category === category)
    const done = items.filter((i) => getDhikrCount(i.id) >= i.targetCount).length
    return { done, total: items.length }
  }

  return {
    plan,
    khatamLog,
    justCompletedKhatam,
    pagesCompleted,
    pagesRemaining,
    progressPercent,
    todayDonePages,
    todayTargetPages,
    todayRemainingPages,
    pagesPerPrayer,
    todaySliceStart,
    todaySliceEnd,
    todayPrayerSlotsDone,
    estimatedDaysLeft,
    updatePlan,
    setPacePreset,
    toggleTheme,
    markPagesComplete,
    setBookmarkPage,
    togglePrayerSlot,
    recordKhatamAndStartNext,
    getDhikrCount,
    incrementDhikr,
    resetDhikrCategory,
    categoryProgress,
  }
}
