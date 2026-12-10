<script setup lang="ts">
import { useKhatamStore } from '~/composables/useKhatamStore'
import { usePrayerAndHijri, CITY_PRESETS } from '~/composables/usePrayerAndHijri'
import { useAnalytics } from '~/composables/useAnalytics'
import type { CalculationMethodKey } from '~/types/khatam'

const config = useRuntimeConfig()
const canonicalUrl = `${String(config.public.siteUrl || 'https://daily.thauba.com').replace(/\/$/, '')}/prayer`

useSeoMeta({
  title: 'Prayer Times & Hijri Calendar — Quran Daily',
  description:
    'Daily Salah prayer times, Hijri date, and upcoming Sunnah fasting days anchored to your Quran reading schedule.',
  ogTitle: 'Prayer Times & Hijri Calendar — Quran Daily',
  ogDescription:
    'Daily Salah prayer times, Hijri date, and upcoming Sunnah fasting days anchored to your Quran reading schedule.',
  ogUrl: canonicalUrl,
})

useHead({
  link: [{ rel: 'canonical', href: canonicalUrl }],
})

const { plan, updatePlan } = useKhatamStore()
const {
  settings,
  prayers,
  nextPrayer,
  hijri,
  upcomingFasts,
  locating,
  locationError,
  selectCity,
  detectLocation,
  updateSettings,
} = usePrayerAndHijri()
const { trackEvent } = useAnalytics()

function onDetectLocation() {
  detectLocation()
  trackEvent('prayer_location_detected')
}

function onSelectCity(city: (typeof CITY_PRESETS)[number]) {
  selectCity(city)
  trackEvent('prayer_city_selected', { city: city.name })
}

function onMethodChange(method: CalculationMethodKey) {
  updateSettings({ method })
  trackEvent('prayer_method_changed', { method })
}

function onToggleFasting() {
  const next = !plan.value.showFastingReminders
  updatePlan({ showFastingReminders: next })
  trackEvent('fasting_reminders_toggled', { enabled: next })
}

const CALC_METHODS: Array<{ key: CalculationMethodKey; label: string }> = [
  { key: 'MuslimWorldLeague', label: 'Muslim World League' },
  { key: 'UmmAlQura', label: 'Umm al-Qura (Makkah)' },
  { key: 'Karachi', label: 'University of Islamic Sciences, Karachi' },
  { key: 'Egyptian', label: 'Egyptian General Authority' },
  { key: 'NorthAmerica', label: 'ISNA (North America)' },
  { key: 'Dubai', label: 'Dubai' },
  { key: 'Singapore', label: 'Singapore / MUIS' },
  { key: 'MoonsightingCommittee', label: 'Moonsighting Committee' },
]
</script>

<template>
  <div class="stack-lg">
    <!-- Today's Prayer Schedule -->
    <section class="card stack">
      <div class="row-between">
        <div>
          <h1>Prayer Times</h1>
          <p class="muted">
            {{ settings.cityName }}: Next is {{ nextPrayer.label }} at {{ nextPrayer.formattedTime }} ({{ nextPrayer.countdown }})
          </p>
        </div>
        <span class="badge">{{ hijri.formatted }}</span>
      </div>

      <div class="prayer-grid">
        <div
          v-for="slot in prayers"
          :key="slot.key"
          class="prayer-slot"
          :class="{ 'prayer-slot--current': slot.isCurrent }"
          style="cursor: default;"
        >
          <strong>{{ slot.label }}</strong>
          <span class="num" style="font-size: var(--text-md); font-weight: 600;">
            {{ slot.formattedTime }}
          </span>
        </div>
      </div>
    </section>

    <!-- Offline Prayer Time Location & Calculation Settings -->
    <section class="card stack">
      <div class="row-between">
        <div>
          <h2>Prayer Times Location</h2>
          <p class="muted">
            Saved: <strong>{{ settings.cityName }}</strong> ({{ settings.latitude }}, {{ settings.longitude }}). Calculated offline with zero API calls.
          </p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" :disabled="locating" @click="onDetectLocation">
          {{ locating ? 'Locating…' : settings.cityName.startsWith('My Location') ? 'Update My Location' : 'Use My Location' }}
        </button>
      </div>

      <p v-if="locationError" class="muted">{{ locationError }}</p>

      <div class="row">
        <button
          v-for="city in CITY_PRESETS"
          :key="city.name"
          type="button"
          class="btn btn-sm"
          :class="{ 'btn-mint': settings.cityName === city.name }"
          @click="onSelectCity(city)"
        >
          {{ city.name }}
        </button>
      </div>

      <div class="grid-2">
        <div class="field-group">
          <label class="field-label" for="calc-method">Calculation Method</label>
          <select
            id="calc-method"
            class="select"
            :value="settings.method"
            @change="onMethodChange(($event.target as HTMLSelectElement).value as CalculationMethodKey)"
          >
            <option v-for="m in CALC_METHODS" :key="m.key" :value="m.key">
              {{ m.label }}
            </option>
          </select>
        </div>

        <div class="field-group">
          <label class="field-label" for="asr-madhab">Asr Juristic Method</label>
          <select
            id="asr-madhab"
            class="select"
            :value="settings.madhab"
            @change="updateSettings({ madhab: ($event.target as HTMLSelectElement).value as 'shafi' | 'hanafi' })"
          >
            <option value="shafi">Standard (Shafiʿī, Mālikī, Ḥanbalī)</option>
            <option value="hanafi">Ḥanafī</option>
          </select>
        </div>
      </div>
    </section>

    <!-- Upcoming Sunnah & Nafl Fasting Calendar -->
    <section class="card stack">
      <div class="row-between">
        <div>
          <h2>Sunnah &amp; Nafl Fasting Calendar</h2>
          <p class="muted">
            Reminds you a day prior on Sundays (for Monday), Wednesdays (for Thursday), the 12th (for Ayyām al-Bīḍ), and major Sunnah days like ʿArafah and ʿĀshūrāʾ.
          </p>
        </div>
        <button
          type="button"
          class="btn btn-sm"
          :class="{ 'btn-mint': plan.showFastingReminders }"
          @click="onToggleFasting"
        >
          {{ plan.showFastingReminders ? 'Reminders On' : 'Reminders Off' }}
        </button>
      </div>

      <table v-if="upcomingFasts.length" class="log-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Hijri</th>
            <th>Sunnah Fast</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="day in upcomingFasts" :key="day.dateIso">
            <td class="num">
              {{ day.weekdayShort }}, {{ day.gregorianShort }}
              <span v-if="day.isTomorrow" class="badge badge-accent" style="margin-left: var(--space-xs);">Tomorrow</span>
              <span v-else-if="day.isToday" class="badge badge-ok" style="margin-left: var(--space-xs);">Today</span>
            </td>
            <td class="num">{{ day.hijriShort }}</td>
            <td>{{ day.titles.join(', ') }}</td>
          </tr>
        </tbody>
      </table>
      <p v-else class="muted">No upcoming Nafl fast days in the next 14 days.</p>
    </section>
  </div>
</template>
