import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { Coordinates, CalculationMethod, PrayerTimes, Madhab, Prayer } from 'adhan'
import {
  getHijriParts,
  getActionableFastingReminders,
  getUpcomingSunnahFasts,
} from '~/utils/sunnahFasting'
import { useAppLocale } from '~/composables/useAppLocale'
import type {
  CalculationMethodKey,
  DhikrCategory,
  PrayerKey,
  PrayerSettings,
  PrayerSlotInfo,
} from '~/types/khatam'

const STORAGE_KEY = 'khatam:prayer-settings:v1'

export interface CityPreset {
  name: string
  latitude: number
  longitude: number
  method: CalculationMethodKey
}

export const CITY_PRESETS: CityPreset[] = [
  { name: 'Makkah', latitude: 21.4225, longitude: 39.8262, method: 'UmmAlQura' },
  { name: 'Madinah', latitude: 24.4672, longitude: 39.6111, method: 'UmmAlQura' },
  { name: 'Kozhikode', latitude: 11.2588, longitude: 75.7804, method: 'MuslimWorldLeague' },
  { name: 'Mumbai', latitude: 19.076, longitude: 72.8777, method: 'Karachi' },
  { name: 'Dubai', latitude: 25.2048, longitude: 55.2708, method: 'Dubai' },
  { name: 'London', latitude: 51.5072, longitude: -0.1276, method: 'MuslimWorldLeague' },
  { name: 'New York', latitude: 40.7128, longitude: -74.006, method: 'NorthAmerica' },
  { name: 'Kuala Lumpur', latitude: 3.139, longitude: 101.6869, method: 'Singapore' },
  { name: 'Cairo', latitude: 30.0444, longitude: 31.2357, method: 'Egyptian' },
]

const DEFAULT_SETTINGS: PrayerSettings = {
  cityName: 'Makkah',
  latitude: 21.4225,
  longitude: 39.8262,
  method: 'UmmAlQura',
  madhab: 'shafi',
}

const settings = ref<PrayerSettings>({ ...DEFAULT_SETTINGS })
const now = ref<Date>(new Date())
const locating = ref(false)
const locationError = ref<string | null>(null)
let hydrated = false
let autoAttempted = false

function loadSettings(): boolean {
  if (typeof window === 'undefined') return false
  if (hydrated) return localStorage.getItem(STORAGE_KEY) !== null
  hydrated = true
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PrayerSettings>
      settings.value = { ...DEFAULT_SETTINGS, ...parsed }
      return true
    }
  } catch {
    // Ignore invalid storage
  }
  return false
}

function saveSettings() {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings.value))
  } catch {
    // Ignore storage quota errors
  }
}

function getCalculationParams(method: CalculationMethodKey, madhab: 'shafi' | 'hanafi') {
  const map: Record<CalculationMethodKey, () => ReturnType<typeof CalculationMethod.MuslimWorldLeague>> = {
    MuslimWorldLeague: () => CalculationMethod.MuslimWorldLeague(),
    UmmAlQura: () => CalculationMethod.UmmAlQura(),
    Egyptian: () => CalculationMethod.Egyptian(),
    Karachi: () => CalculationMethod.Karachi(),
    NorthAmerica: () => CalculationMethod.NorthAmerica(),
    Dubai: () => CalculationMethod.Dubai(),
    MoonsightingCommittee: () => CalculationMethod.MoonsightingCommittee(),
    Singapore: () => CalculationMethod.Singapore(),
  }
  const params = (map[method] || map.MuslimWorldLeague)()
  params.madhab = madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi
  return params
}

function formatClock(date: Date): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    }).format(date)
  } catch {
    return date.toTimeString().slice(0, 5)
  }
}

function formatDuration(ms: number): string {
  const totalMin = Math.max(0, Math.round(ms / 60000))
  const hours = Math.floor(totalMin / 60)
  const mins = totalMin % 60
  if (hours <= 0) return `${mins}m`
  if (mins === 0) return `${hours}h`
  return `${hours}h ${mins}m`
}

export function usePrayerAndHijri() {
  loadSettings()
  const { isMl, locale, t } = useAppLocale()

  let ticker: ReturnType<typeof setInterval> | null = null
  onMounted(() => {
    now.value = new Date()
    const hasSavedLocation = loadSettings()
    if (!hasSavedLocation && !autoAttempted) {
      autoAttempted = true
      detectLocation()
    }
    ticker = setInterval(() => {
      now.value = new Date()
    }, 30000)
  })
  onBeforeUnmount(() => {
    if (ticker) clearInterval(ticker)
  })

  const prayerTimesObj = computed(() => {
    const coords = new Coordinates(settings.value.latitude, settings.value.longitude)
    const params = getCalculationParams(settings.value.method, settings.value.madhab)
    return new PrayerTimes(coords, now.value, params)
  })

  const currentPrayerKey = computed<PrayerKey>(() => {
    const cur = prayerTimesObj.value.currentPrayer(now.value)
    if (cur === Prayer.Fajr) return 'fajr'
    if (cur === Prayer.Dhuhr) return 'dhuhr'
    if (cur === Prayer.Asr) return 'asr'
    if (cur === Prayer.Maghrib) return 'maghrib'
    if (cur === Prayer.Isha) return 'isha'
    return 'fajr'
  })

  const prayers = computed<PrayerSlotInfo[]>(() => {
    const pt = prayerTimesObj.value
    const cur = currentPrayerKey.value
    const labels = t.value.prayers
    const list: Array<{ key: PrayerKey; label: string; time: Date }> = [
      { key: 'fajr', label: labels.fajr, time: pt.fajr },
      { key: 'dhuhr', label: labels.dhuhr, time: pt.dhuhr },
      { key: 'asr', label: labels.asr, time: pt.asr },
      { key: 'maghrib', label: labels.maghrib, time: pt.maghrib },
      { key: 'isha', label: labels.isha, time: pt.isha },
    ]
    const nowMs = now.value.getTime()
    return list.map((item) => ({
      ...item,
      formattedTime: formatClock(item.time),
      isCurrent: item.key === cur,
      isPassed: item.time.getTime() <= nowMs,
    }))
  })

  const nextPrayer = computed(() => {
    const pt = prayerTimesObj.value
    const next = pt.nextPrayer(now.value)
    const labels = t.value.prayers
    const labelMap: Record<string, string> = {
      [Prayer.Fajr]: labels.fajr,
      [Prayer.Sunrise]: isMl.value ? 'സൂര്യോദയം' : 'Sunrise',
      [Prayer.Dhuhr]: labels.dhuhr,
      [Prayer.Asr]: labels.asr,
      [Prayer.Maghrib]: labels.maghrib,
      [Prayer.Isha]: labels.isha,
    }
    if (next && next !== Prayer.None) {
      const time = pt.timeForPrayer(next)
      if (time) {
        return {
          label: labelMap[next] || (isMl.value ? 'അടുത്ത നമസ്കാരം' : 'Next prayer'),
          time,
          formattedTime: formatClock(time),
          countdown: formatDuration(time.getTime() - now.value.getTime()),
        }
      }
    }
    // After Isha -> tomorrow's Fajr
    const tomorrow = new Date(now.value)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const coords = new Coordinates(settings.value.latitude, settings.value.longitude)
    const params = getCalculationParams(settings.value.method, settings.value.madhab)
    const tomorrowPt = new PrayerTimes(coords, tomorrow, params)
    return {
      label: labels.fajr,
      time: tomorrowPt.fajr,
      formattedTime: formatClock(tomorrowPt.fajr),
      countdown: formatDuration(tomorrowPt.fajr.getTime() - now.value.getTime()),
    }
  })

  const recommendedDhikrCategory = computed<DhikrCategory>(() => {
    const cur = prayerTimesObj.value.currentPrayer(now.value)
    if (cur === Prayer.Fajr || cur === Prayer.Sunrise) return 'morning'
    if (cur === Prayer.Asr || cur === Prayer.Maghrib) return 'evening'
    if (cur === Prayer.Isha) return 'bedtime'
    return 'after-prayer'
  })

  const tomorrowFajrFormatted = computed(() => {
    const tomorrow = new Date(now.value)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const coords = new Coordinates(settings.value.latitude, settings.value.longitude)
    const params = getCalculationParams(settings.value.method, settings.value.madhab)
    const tomorrowPt = new PrayerTimes(coords, tomorrow, params)
    return formatClock(tomorrowPt.fajr)
  })

  const hijri = computed(() => {
    const d = now.value
    const parts = getHijriParts(d, locale.value)
    const weekday = d.getDay() // 0 Sun .. 5 Fri
    const notes: string[] = []
    if (weekday === 5) notes.push(isMl.value ? 'ജുമുഅ: സൂറത്ത് അൽ-കഹ്ഫ്' : 'Jumuʿah: Sūrah Al-Kahf')
    if (parts.month === 9) notes.push(isMl.value ? 'റമളാൻ' : 'Ramadan')
    if (parts.month === 12 && parts.day <= 10) {
      notes.push(isMl.value ? 'ദുൽഹിജ്ജയിലെ അനുഗ്രഹീത 10 ദിനങ്ങൾ' : 'Blessed 10 days of Dhul-Ḥijjah')
    }
    if (parts.day >= 13 && parts.day <= 15 && !(parts.month === 12 && parts.day === 13)) {
      notes.push(isMl.value ? 'അയ്യാമുൽ ബീള് (വെളുത്ത ദിനങ്ങൾ)' : 'Ayyām al-Bīḍ (White Days)')
    }

    return {
      formatted: parts.formatted,
      dayNum: parts.day,
      monthNum: parts.month,
      sunnahNote: notes[0] || null,
      allNotes: notes,
    }
  })

  const fastingReminders = computed(() =>
    getActionableFastingReminders(now.value, tomorrowFajrFormatted.value, locale.value)
  )

  const upcomingFasts = computed(() => getUpcomingSunnahFasts(now.value, 14, locale.value))

  function updateSettings(patch: Partial<PrayerSettings>) {
    settings.value = { ...settings.value, ...patch }
    saveSettings()
  }

  function selectCity(preset: CityPreset) {
    updateSettings({
      cityName: preset.name,
      latitude: preset.latitude,
      longitude: preset.longitude,
      method: preset.method,
    })
  }

  function detectLocation() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      locationError.value = isMl.value
        ? 'ഈ ബ്രൗസറിൽ ലൊക്കേഷൻ ലഭ്യമല്ല. അടുത്തുള്ള നഗരം തിരഞ്ഞെടുക്കുക.'
        : 'Location is unavailable in this browser. Pick a nearby city instead.'
      return
    }
    locating.value = true
    locationError.value = null
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        let label = 'My Location'
        try {
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
          const city = tz.split('/').pop()?.replace(/_/g, ' ')
          if (city) label = `My Location (${city})`
        } catch {
          // Keep default label
        }
        updateSettings({
          cityName: label,
          latitude: Number(pos.coords.latitude.toFixed(4)),
          longitude: Number(pos.coords.longitude.toFixed(4)),
        })
        locating.value = false
      },
      () => {
        locationError.value = isMl.value
          ? 'ലൊക്കേഷൻ അനുമതി നിരസിച്ചു. പട്ടികയിൽ നിന്ന് ഒരു നഗരം തിരഞ്ഞെടുക്കുക.'
          : 'Location permission was declined. Choose a city from the list.'
        locating.value = false
      },
      { enableHighAccuracy: false, timeout: 8000 }
    )
  }

  return {
    settings,
    prayers,
    currentPrayerKey,
    nextPrayer,
    recommendedDhikrCategory,
    hijri,
    fastingReminders,
    upcomingFasts,
    locating,
    locationError,
    updateSettings,
    selectCity,
    detectLocation,
  }
}
