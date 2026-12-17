<script setup lang="ts">
import { ref, computed } from 'vue'
import { useKhatamStore } from '~/composables/useKhatamStore'
import { usePrayerAndHijri, CITY_PRESETS } from '~/composables/usePrayerAndHijri'
import { useAnalytics } from '~/composables/useAnalytics'
import { useAppLocale } from '~/composables/useAppLocale'
import type { CalculationMethodKey } from '~/types/khatam'

const config = useRuntimeConfig()
const { t, canonicalFor } = useAppLocale()
const seoUrls = computed(() => canonicalFor('/prayer', String(config.public.siteUrl || 'https://daily.thauba.com')))

useSeoMeta({
  title: () => t.value.seo.prayerTitle,
  description: () => t.value.seo.prayerDesc,
  ogTitle: () => t.value.seo.prayerTitle,
  ogDescription: () => t.value.seo.prayerDesc,
  ogUrl: () => seoUrls.value.canonical,
})

useHead({
  link: () => [
    { rel: 'canonical', href: seoUrls.value.canonical },
    { rel: 'alternate', hreflang: 'en', href: seoUrls.value.enUrl },
    { rel: 'alternate', hreflang: 'ml', href: seoUrls.value.mlUrl },
    { rel: 'alternate', hreflang: 'x-default', href: seoUrls.value.enUrl },
  ],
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
const showSettings = ref(false)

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

const CALC_METHOD_KEYS: CalculationMethodKey[] = [
  'MuslimWorldLeague',
  'UmmAlQura',
  'Karachi',
  'Egyptian',
  'NorthAmerica',
  'Dubai',
  'Singapore',
  'MoonsightingCommittee',
]
</script>

<template>
  <div class="stack-lg">
    <!-- Today's Prayer Schedule -->
    <section class="card stack">
      <div class="row-between">
        <div class="heading-block">
          <h1>{{ t.prayer.title }}</h1>
          <p class="muted">
            {{ t.nextPrayerLine(settings.cityName, nextPrayer.label, nextPrayer.formattedTime, nextPrayer.countdown) }}
          </p>
        </div>
        <div class="row" style="gap: var(--space-xs);">
          <span class="badge">{{ hijri.formatted }}</span>
          <button
            type="button"
            class="btn btn-sm"
            :class="{ 'btn-mint': showSettings }"
            :aria-expanded="showSettings"
            aria-controls="prayer-settings-panel"
            @click="showSettings = !showSettings"
          >
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            <span>{{ showSettings ? t.prayer.close : t.prayer.settings }}</span>
          </button>
        </div>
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

    <!-- Collapsible Prayer Time Location & Calculation Settings -->
    <section v-if="showSettings" id="prayer-settings-panel" class="card stack">
      <div class="row-between">
        <div class="heading-block">
          <h2>{{ t.prayer.settingsTitle }}</h2>
          <p class="muted">
            {{ t.prayer.savedLocation(settings.cityName, settings.latitude, settings.longitude) }}
          </p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" :disabled="locating" @click="onDetectLocation">
          {{ locating ? t.prayer.locating : settings.cityName.startsWith('My Location') ? t.prayer.updateMyLocation : t.prayer.useMyLocation }}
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
          <label class="field-label" for="calc-method">{{ t.prayer.calcMethodLabel }}</label>
          <select
            id="calc-method"
            class="select"
            :value="settings.method"
            @change="onMethodChange(($event.target as HTMLSelectElement).value as CalculationMethodKey)"
          >
            <option v-for="mKey in CALC_METHOD_KEYS" :key="mKey" :value="mKey">
              {{ t.prayer.calcMethods[mKey] }}
            </option>
          </select>
        </div>

        <div class="field-group">
          <label class="field-label" for="asr-madhab">{{ t.prayer.asrMadhabLabel }}</label>
          <select
            id="asr-madhab"
            class="select"
            :value="settings.madhab"
            @change="updateSettings({ madhab: ($event.target as HTMLSelectElement).value as 'shafi' | 'hanafi' })"
          >
            <option value="shafi">{{ t.prayer.madhabShafi }}</option>
            <option value="hanafi">{{ t.prayer.madhabHanafi }}</option>
          </select>
        </div>
      </div>
    </section>

    <!-- Upcoming Sunnah & Nafl Fasting Calendar -->
    <section class="card stack">
      <div class="row-between">
        <div class="heading-block">
          <h2>{{ t.prayer.fastingTitle }}</h2>
          <p class="muted">
            {{ t.prayer.fastingSubtitle }}
          </p>
        </div>
        <button
          type="button"
          class="btn btn-sm"
          :class="{ 'btn-mint': plan.showFastingReminders }"
          :aria-pressed="plan.showFastingReminders"
          @click="onToggleFasting"
        >
          {{ plan.showFastingReminders ? t.prayer.remindersOn : t.prayer.remindersOff }}
        </button>
      </div>

      <table v-if="upcomingFasts.length" class="log-table">
        <thead>
          <tr>
            <th>{{ t.prayer.colDate }}</th>
            <th>{{ t.prayer.colHijri }}</th>
            <th>{{ t.prayer.colSunnahFast }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="day in upcomingFasts" :key="day.dateIso">
            <td class="num">
              <div class="log-date-cell">
                <span class="log-nowrap">{{ day.weekdayShort }}, {{ day.gregorianShort }}</span>
                <span v-if="day.isTomorrow" class="badge badge-accent">{{ t.prayer.tomorrowBadge }}</span>
                <span v-else-if="day.isToday" class="badge badge-ok">{{ t.prayer.todayBadge }}</span>
              </div>
            </td>
            <td class="num log-nowrap">{{ day.hijriShort }}</td>
            <td>{{ day.titles.join(', ') }}</td>
          </tr>
        </tbody>
      </table>
      <p v-else class="muted">{{ t.prayer.noUpcomingFasts }}</p>
    </section>
  </div>
</template>
