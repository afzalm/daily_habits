<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useKhatamStore, TOTAL_MUSHAF_PAGES } from '~/composables/useKhatamStore'
import { usePrayerAndHijri } from '~/composables/usePrayerAndHijri'
import { useQuranBundle } from '~/composables/useQuranBundle'
import { useDhikrAudio } from '~/composables/useDhikrAudio'
import { useAnalytics } from '~/composables/useAnalytics'
import { KHATAM_DUA } from '~/data/adhkar'

const config = useRuntimeConfig()
const canonicalUrl = `${String(config.public.siteUrl || 'https://daily.thauba.com').replace(/\/$/, '')}/`

useSeoMeta({
  title: 'Quran Daily — Daily Quran Khatam, Prayer Rhythm & Adhkar',
  description:
    'Calm, offline-first Quran Khatam and daily Wird companion with prayer-anchored pacing, Hijri calendar context, and morning, evening, and after-prayer Adhkar.',
  ogTitle: 'Quran Daily — Daily Quran Khatam, Prayer Rhythm & Adhkar',
  ogDescription:
    'Calm, offline-first Quran Khatam and daily Wird companion with prayer-anchored pacing, Hijri calendar context, and daily Adhkar.',
  ogUrl: canonicalUrl,
})

useHead({
  link: [{ rel: 'canonical', href: canonicalUrl }],
})

const {
  plan,
  justCompletedKhatam,
  pagesCompleted,
  progressPercent,
  todayDonePages,
  todayTargetPages,
  todayRemainingPages,
  pagesPerPrayer,
  todaySliceStart,
  todaySliceEnd,
  todayPrayerSlotsDone,
  estimatedDaysLeft,
  markPagesComplete,
  togglePrayerSlot,
  recordKhatamAndStartNext,
  categoryProgress,
} = useKhatamStore()

const { settings, prayers, nextPrayer, recommendedDhikrCategory, hijri, fastingReminders } = usePrayerAndHijri()
const { chapters, ensureIndexLoaded, describeRange } = useQuranBundle()
const { playingId: dhikrPlayingId, hasAudio: hasDhikrAudio, togglePlay: toggleDhikrAudio } = useDhikrAudio()
const { trackEvent } = useAnalytics()

onMounted(() => {
  ensureIndexLoaded()
})

const sliceInfo = computed(() => describeRange(todaySliceStart.value, todaySliceEnd.value))

const dhikrLabel = computed(() => {
  if (recommendedDhikrCategory.value === 'morning') return 'Morning Adhkār'
  if (recommendedDhikrCategory.value === 'evening') return 'Evening Adhkār'
  if (recommendedDhikrCategory.value === 'bedtime') return 'Before Sleep Adhkār'
  return 'After-Prayer Adhkār'
})

const dhikrProgress = computed(() => categoryProgress(recommendedDhikrCategory.value))

const popularSurahIds = [1, 18, 36, 55, 56, 67]
const popularSurahs = computed(() =>
  popularSurahIds
    .map((id) => chapters.value.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
)

function completeCurrentSlice() {
  const count = Math.max(1, todaySliceEnd.value - todaySliceStart.value + 1)
  markPagesComplete(count)
  trackEvent('khatam_portion_marked', { pages: count, page: todaySliceStart.value })
}

function onTogglePrayerSlot(key: Parameters<typeof togglePrayerSlot>[0]) {
  togglePrayerSlot(key)
  trackEvent('prayer_slot_toggled', { prayer: key })
}

function onRecordKhatam() {
  recordKhatamAndStartNext()
  trackEvent('khatam_completed_logged')
}
</script>

<template>
  <div class="stack-lg">
    <!-- Khatam Completion Milestone -->
    <section v-if="justCompletedKhatam || pagesCompleted >= TOTAL_MUSHAF_PAGES" class="card-accent stack">
      <div class="row-between">
        <span class="badge badge-card">Khatam Complete</span>
        <span class="badge badge-ok num">604 / 604 pages</span>
      </div>
      <h1>Alḥamdulillāh: Khatam Completed</h1>
      <p class="lead">
        You have reached Sūrah An-Nās. Recite Duʿāʾ Khatm al-Qurʾān and record this completion in your Khatam log.
      </p>
      <div class="card-muted stack">
        <p class="arabic-text arabic-text--compact">{{ KHATAM_DUA.arabic }}</p>
        <p class="muted">{{ KHATAM_DUA.translation }}</p>
      </div>
      <div class="row">
        <button
          v-if="hasDhikrAudio('khatam-dua')"
          type="button"
          class="btn"
          @click="toggleDhikrAudio('khatam-dua')"
        >
          {{ dhikrPlayingId === 'khatam-dua' ? 'Stop Duʿāʾ' : 'Listen to Duʿāʾ' }}
        </button>
        <button type="button" class="btn btn-mint" @click="onRecordKhatam">
          Log Khatam &amp; Start Next
        </button>
      </div>
    </section>

    <!-- Hero: Today's Khatam Portion -->
    <section v-else class="card-accent stack">
      <div class="row-between">
        <div class="row">
          <span class="badge badge-card">{{ sliceInfo.juzLabel }}</span>
          <span class="badge badge-card num">{{ sliceInfo.pagesLabel }}</span>
          <span v-if="hijri.sunnahNote" class="badge badge-ok">{{ hijri.sunnahNote }}</span>
        </div>
        <span class="badge badge-card num">{{ progressPercent }}% complete</span>
      </div>

      <div class="stack" style="gap: var(--space-xs);">
        <h1>Daily Tilāwa &amp; Adhkār</h1>
        <p class="lead">
          Daily Quran Recitation &amp; Prayers
        </p>
        <p class="muted" style="color: var(--color-accent-ink); font-weight: 500;">
          <strong>{{ sliceInfo.rangeLabel }}</strong>
          <template v-if="todayRemainingPages > 0">
            · {{ todayRemainingPages }} of {{ todayTargetPages }} pages left for today’s Khatam target.
          </template>
          <template v-else>
            · Today’s {{ todayTargetPages }}-page goal is complete. Keep reading at your own pace whenever you wish.
          </template>
        </p>
      </div>

      <div class="stack" style="gap: var(--space-2xs);">
        <div
          class="progress-track"
          role="progressbar"
          :aria-valuenow="progressPercent"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Overall Khatam progress"
        >
          <div class="progress-fill" :style="{ transform: `scaleX(${Math.max(0.01, progressPercent / 100)})` }" />
        </div>
        <div class="row-between">
          <span class="muted num" style="color: var(--color-accent-ink);">
            {{ pagesCompleted }} / {{ TOTAL_MUSHAF_PAGES }} pages read
          </span>
          <span v-if="estimatedDaysLeft !== null" class="muted num" style="color: var(--color-accent-ink);">
            {{ estimatedDaysLeft }} days remaining at current pace
          </span>
          <span v-else class="muted" style="color: var(--color-accent-ink);">Open pace</span>
        </div>
      </div>

      <div class="row">
        <NuxtLink
          :to="`/read?page=${todaySliceStart}&count=${Math.max(1, todaySliceEnd - todaySliceStart + 1)}`"
          class="btn"
        >
          Open Today’s Portion
        </NuxtLink>
        <button type="button" class="btn btn-mint" @click="completeCurrentSlice">
          Mark {{ Math.max(1, todaySliceEnd - todaySliceStart + 1) }} {{ todaySliceEnd === todaySliceStart ? 'Page' : 'Pages' }} Done
        </button>
      </div>
    </section>

    <!-- Day-Prior & Active Sunnah/Nafl Fasting Reminder -->
    <section
      v-if="plan.showFastingReminders && fastingReminders.length"
      class="card-hill stack"
      aria-label="Sunnah fasting reminder"
    >
      <div
        v-for="rem in fastingReminders"
        :key="rem.id"
        class="stack"
        style="gap: var(--space-2xs);"
      >
        <div class="row-between">
          <div class="row">
            <span class="badge" :class="rem.timing === 'tomorrow' ? 'badge-accent' : 'badge-ok'">
              {{ rem.timing === 'tomorrow' ? 'Prepare Tonight' : rem.timing === 'today' ? 'Fast Today' : 'Sunnah Season' }}
            </span>
            <strong>{{ rem.title }}</strong>
          </div>
          <span class="badge badge-card num">{{ rem.hijriLabel }}</span>
        </div>
        <p>{{ rem.subtitle }}</p>
        <p class="muted" style="font-size: var(--text-xs);">{{ rem.hadithNote }}</p>
      </div>
    </section>

    <!-- Prayer-Anchored Daily Rhythm -->
    <section class="card stack">
      <div class="row-between">
        <div class="heading-block">
          <h2>Prayer Rhythm</h2>
          <p class="muted">
            {{ settings.cityName }}: Next is {{ nextPrayer.label }} at {{ nextPrayer.formattedTime }} ({{ nextPrayer.countdown }})
          </p>
        </div>
        <div class="row">
          <span v-if="plan.splitAcrossPrayers" class="badge num">
            {{ pagesPerPrayer }} pages per prayer
          </span>
          <NuxtLink to="/prayer" class="btn btn-sm">Times &amp; Fasting</NuxtLink>
        </div>
      </div>

      <div class="prayer-grid">
        <button
          v-for="slot in prayers"
          :key="slot.key"
          type="button"
          class="prayer-slot"
          :aria-pressed="todayPrayerSlotsDone.includes(slot.key)"
          :class="{
            'prayer-slot--done': todayPrayerSlotsDone.includes(slot.key),
            'prayer-slot--current': slot.isCurrent && !todayPrayerSlotsDone.includes(slot.key),
          }"
          @click="onTogglePrayerSlot(slot.key)"
        >
          <div class="row-between" style="width: 100%;">
            <strong>{{ slot.label }}</strong>
            <span class="num" style="font-size: var(--text-xs);">
              {{ todayPrayerSlotsDone.includes(slot.key) ? 'Done' : slot.formattedTime }}
            </span>
          </div>
          <span
            v-if="plan.splitAcrossPrayers"
            class="muted num"
            style="font-size: var(--text-xs); color: inherit; opacity: 0.85;"
          >
            {{ pagesPerPrayer }} {{ pagesPerPrayer === 1 ? 'page' : 'pages' }}
          </span>
          <span
            v-else
            class="muted"
            style="font-size: var(--text-xs); color: inherit; opacity: 0.85;"
          >
            {{ slot.isCurrent ? 'Current' : slot.isPassed ? 'Passed' : 'Upcoming' }}
          </span>
        </button>
      </div>
    </section>

    <!-- Daily Dhikr + Popular Offline Surahs -->
    <div class="grid-2">
      <section class="card-hill stack">
        <div class="row-between">
          <h3>{{ dhikrLabel }}</h3>
          <span class="badge badge-card num">{{ dhikrProgress.done }} / {{ dhikrProgress.total }} done</span>
        </div>
        <p class="muted">
          Surfaced for your current prayer window. Tap through authentic morning, evening, and after-prayer Adhkār offline.
        </p>
        <div class="row">
          <NuxtLink :to="`/dhikr?tab=${recommendedDhikrCategory}`" class="btn btn-primary btn-sm">
            Open {{ dhikrLabel }}
          </NuxtLink>
          <NuxtLink
            :to="recommendedDhikrCategory === 'after-prayer' ? '/dhikr?tab=morning' : '/dhikr?tab=after-prayer'"
            class="btn btn-sm"
          >
            {{ recommendedDhikrCategory === 'after-prayer' ? 'Morning Adhkār' : 'After Prayer' }}
          </NuxtLink>
        </div>
      </section>

      <section class="card-sugar stack">
        <div class="row-between">
          <h3>Frequent Surahs</h3>
          <span class="badge badge-card">Offline Mushaf</span>
        </div>
        <p class="muted">
          Pre-bundled from Quran Foundation for instant reading with zero network requests.
        </p>
        <div class="row">
          <NuxtLink
            v-for="surah in popularSurahs"
            :key="surah.id"
            :to="`/read?page=${surah.pages[0]}&count=2`"
            class="btn btn-sm"
          >
            {{ surah.nameSimple }}
          </NuxtLink>
        </div>
      </section>
    </div>

    <!-- Today Summary Row -->
    <section class="card-muted row-between">
      <div class="summary-stats">
        <div>
          <div class="stat-value num">{{ todayDonePages }}</div>
          <div class="stat-label">Pages read today</div>
        </div>
        <div>
          <div class="stat-value num">{{ plan.currentPage <= TOTAL_MUSHAF_PAGES ? plan.currentPage : TOTAL_MUSHAF_PAGES }}</div>
          <div class="stat-label">Current Mushaf page</div>
        </div>
        <div>
          <div class="stat-value num">{{ todayPrayerSlotsDone.length }} / 5</div>
          <div class="stat-label">Prayer portions checked</div>
        </div>
      </div>
      <NuxtLink to="/plan" class="btn btn-sm">Adjust Khatam Plan</NuxtLink>
    </section>
  </div>
</template>
