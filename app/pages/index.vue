<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useKhatamStore, TOTAL_MUSHAF_PAGES } from '~/composables/useKhatamStore'
import { usePrayerAndHijri } from '~/composables/usePrayerAndHijri'
import { useQuranBundle } from '~/composables/useQuranBundle'
import { useDhikrAudio } from '~/composables/useDhikrAudio'
import { useAnalytics } from '~/composables/useAnalytics'
import { useAppLocale } from '~/composables/useAppLocale'
import { KHATAM_DUA } from '~/data/adhkar'
import { KHATAM_DUA_ML } from '~/data/adhkar.ml'

const config = useRuntimeConfig()
const { isMl, t, localePath, canonicalFor } = useAppLocale()
const seoUrls = computed(() => canonicalFor('/', String(config.public.siteUrl || 'https://daily.thauba.com')))

useSeoMeta({
  title: () => t.value.seo.homeTitle,
  description: () => t.value.seo.homeDesc,
  ogTitle: () => t.value.seo.homeTitle,
  ogDescription: () => t.value.seo.homeDesc,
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
const sliceJuzLabel = computed(() => {
  const m = sliceInfo.value.juzLabel.match(/\d+/)
  return m ? t.value.read.juzLabel(Number(m[0])) : sliceInfo.value.juzLabel
})
const slicePagesLabel = computed(() =>
  t.value.read.pagesRangeLabel(todaySliceStart.value, todaySliceEnd.value)
)

const dhikrLabel = computed(() => {
  if (recommendedDhikrCategory.value === 'morning') return t.value.home.dhikrMorning
  if (recommendedDhikrCategory.value === 'evening') return t.value.home.dhikrEvening
  if (recommendedDhikrCategory.value === 'bedtime') return t.value.home.dhikrBedtime
  return t.value.home.dhikrAfterPrayer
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
        <span class="badge badge-card">{{ t.home.khatamCompleteBadge }}</span>
        <span class="badge badge-ok num">{{ t.home.pagesOf604(TOTAL_MUSHAF_PAGES, TOTAL_MUSHAF_PAGES) }}</span>
      </div>
      <h1>{{ t.home.khatamCompletedTitle }}</h1>
      <p class="lead">
        {{ t.home.khatamCompletedLead }}
      </p>
      <div class="card-muted stack">
        <p class="arabic-text arabic-text--compact">{{ KHATAM_DUA.arabic }}</p>
        <p class="muted">{{ isMl ? KHATAM_DUA_ML.translation : KHATAM_DUA.translation }}</p>
      </div>
      <div class="row">
        <button
          v-if="hasDhikrAudio('khatam-dua')"
          type="button"
          class="btn"
          @click="toggleDhikrAudio('khatam-dua')"
        >
          {{ dhikrPlayingId === 'khatam-dua' ? t.home.stopDua : t.home.listenDua }}
        </button>
        <button type="button" class="btn btn-mint" @click="onRecordKhatam">
          {{ t.home.logKhatamNext }}
        </button>
      </div>
    </section>

    <!-- Hero: Today's Khatam Portion -->
    <section v-else class="card hero-khatam">
      <div class="stack">
        <div class="row-between">
          <div class="row">
            <span class="badge badge-accent">{{ sliceJuzLabel }}</span>
            <span class="badge num">{{ slicePagesLabel }}</span>
            <span v-if="hijri.sunnahNote" class="badge badge-ok">{{ hijri.sunnahNote }}</span>
          </div>
          <span class="badge num">{{ t.home.percentComplete(progressPercent) }}</span>
        </div>

        <div class="stack" style="gap: var(--space-xs);">
          <h1>{{ t.home.heroTitle }}</h1>
          <p class="lead muted">{{ t.home.heroLead }}</p>
          <p class="muted" style="font-weight: 500; color: var(--color-ink-2);">
            <strong>{{ sliceInfo.rangeLabel }}</strong>
            <template v-if="todayRemainingPages > 0">
              · {{ t.home.pagesLeftToday(todayRemainingPages, todayTargetPages) }}
            </template>
            <template v-else>
              · {{ t.home.todayGoalComplete(todayTargetPages) }}
            </template>
          </p>
        </div>

        <div class="hero-khatam-progress stack" style="gap: var(--space-2xs);">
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
              {{ t.home.pagesReadOfTotal(pagesCompleted, TOTAL_MUSHAF_PAGES) }}
            </span>
            <span v-if="estimatedDaysLeft !== null" class="muted num" style="color: var(--color-accent-ink);">
              {{ t.home.daysRemaining(estimatedDaysLeft) }}
            </span>
            <span v-else class="muted" style="color: var(--color-accent-ink);">{{ t.home.openPace }}</span>
          </div>
        </div>

        <div class="row">
          <NuxtLink
            :to="localePath(`/read?page=${todaySliceStart}&count=1&portion=${todaySliceStart}-${todaySliceEnd}`)"
            class="btn btn-primary"
          >
            {{ t.home.openTodaysPortion }}
          </NuxtLink>
          <button type="button" class="btn btn-mint" @click="completeCurrentSlice">
            {{ t.home.markPagesDone(Math.max(1, todaySliceEnd - todaySliceStart + 1)) }}
          </button>
        </div>
      </div>

      <div class="hero-khatam-media-wrap">
        <div class="hero-khatam-media">
          <img
            src="/images/hero-mushaf-tasbeeh.jpg"
            alt="Open Quran Mushaf beside wooden and amber tasbeeh beads in warm morning light"
          />
        </div>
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
              {{ rem.timing === 'tomorrow' ? t.home.fastPrepareTonight : rem.timing === 'today' ? t.home.fastToday : t.home.fastSeason }}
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
          <h2>{{ t.home.prayerRhythmTitle }}</h2>
          <p class="muted">
            {{ t.nextPrayerLine(settings.cityName, nextPrayer.label, nextPrayer.formattedTime, nextPrayer.countdown) }}
          </p>
        </div>
        <div class="row">
          <span v-if="plan.splitAcrossPrayers" class="badge num">
            {{ t.home.pagesPerPrayer(pagesPerPrayer) }}
          </span>
          <NuxtLink :to="localePath('/prayer')" class="btn btn-sm">{{ t.home.timesAndFasting }}</NuxtLink>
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
              {{ todayPrayerSlotsDone.includes(slot.key) ? t.home.done : slot.formattedTime }}
            </span>
          </div>
          <span
            v-if="plan.splitAcrossPrayers"
            class="muted num"
            style="font-size: var(--text-xs); color: inherit; opacity: 0.85;"
          >
            {{ t.home.pagesCount(pagesPerPrayer) }}
          </span>
          <span
            v-else
            class="muted"
            style="font-size: var(--text-xs); color: inherit; opacity: 0.85;"
          >
            {{ slot.isCurrent ? t.home.statusCurrent : slot.isPassed ? t.home.statusPassed : t.home.statusUpcoming }}
          </span>
        </button>
      </div>
    </section>

    <!-- Daily Dhikr + Popular Offline Surahs -->
    <div class="grid-2">
      <section class="card-hill stack">
        <div class="row-between">
          <h3>{{ dhikrLabel }}</h3>
          <span class="badge badge-card num">{{ t.home.doneOfTotal(dhikrProgress.done, dhikrProgress.total) }}</span>
        </div>
        <p class="muted">
          {{ t.home.dhikrCardDesc }}
        </p>
        <div class="row">
          <NuxtLink :to="localePath(`/dhikr?tab=${recommendedDhikrCategory}`)" class="btn btn-primary btn-sm">
            {{ t.home.openDhikr(dhikrLabel) }}
          </NuxtLink>
          <NuxtLink
            :to="localePath(recommendedDhikrCategory === 'after-prayer' ? '/dhikr?tab=morning' : '/dhikr?tab=after-prayer')"
            class="btn btn-sm"
          >
            {{ recommendedDhikrCategory === 'after-prayer' ? t.home.morningAdhkar : t.home.afterPrayer }}
          </NuxtLink>
        </div>
      </section>

      <section class="card-sugar stack">
        <div class="row-between">
          <h3>{{ t.home.frequentSurahs }}</h3>
          <span class="badge badge-card">{{ t.home.offlineMushaf }}</span>
        </div>
        <p class="muted">
          {{ t.home.frequentSurahsDesc }}
        </p>
        <div class="row">
          <NuxtLink
            v-for="surah in popularSurahs"
            :key="surah.id"
            :to="localePath(`/read?page=${surah.pages[0]}&count=1`)"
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
          <div class="stat-label">{{ t.home.statPagesToday }}</div>
        </div>
        <div>
          <div class="stat-value num">{{ plan.currentPage <= TOTAL_MUSHAF_PAGES ? plan.currentPage : TOTAL_MUSHAF_PAGES }}</div>
          <div class="stat-label">{{ t.home.statCurrentPage }}</div>
        </div>
        <div>
          <div class="stat-value num">{{ todayPrayerSlotsDone.length }} / 5</div>
          <div class="stat-label">{{ t.home.statPrayersChecked }}</div>
        </div>
      </div>
      <NuxtLink :to="localePath('/plan')" class="btn btn-sm">{{ t.home.adjustKhatamPlan }}</NuxtLink>
    </section>
  </div>
</template>
