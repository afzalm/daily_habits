<script setup lang="ts">
import { ref } from 'vue'
import { useKhatamStore, PACE_PRESETS, TOTAL_MUSHAF_PAGES } from '~/composables/useKhatamStore'
import { useAnalytics } from '~/composables/useAnalytics'

const config = useRuntimeConfig()
const canonicalUrl = `${String(config.public.siteUrl || 'https://daily.thauba.com').replace(/\/$/, '')}/plan`

useSeoMeta({
  title: 'Quran Khatam Planner (30-Day & Custom) — Quran Daily',
  description:
    'Plan a 30-day, 15-day, 60-day, or custom Quran Khatam anchored to the 5 daily prayers. Track pages per prayer, bookmarks, and completed Khatams offline.',
  ogTitle: 'Quran Khatam Planner — Quran Daily',
  ogDescription:
    'Finish the Quran at your own pace with prayer-anchored daily reading targets (30-day, 15-day, 60-day, or custom).',
  ogUrl: canonicalUrl,
})

useHead({
  link: [{ rel: 'canonical', href: canonicalUrl }],
})

const {
  plan,
  khatamLog,
  pagesPerPrayer,
  setPacePreset,
  updatePlan,
  setBookmarkPage,
} = useKhatamStore()

const customPagesInput = ref(plan.value.pagesPerDay)
const bookmarkInput = ref(Math.min(TOTAL_MUSHAF_PAGES, plan.value.currentPage))
const { trackEvent } = useAnalytics()

function selectPace(id: Parameters<typeof setPacePreset>[0]) {
  setPacePreset(id)
  trackEvent('khatam_pace_changed', { preset: id })
}

function applyCustomPages() {
  setPacePreset('custom', customPagesInput.value)
  trackEvent('khatam_pace_changed', { preset: 'custom', pages: customPagesInput.value })
}

function applyBookmark() {
  setBookmarkPage(bookmarkInput.value)
  trackEvent('khatam_bookmark_moved', { page: bookmarkInput.value })
}

function togglePrayerSplit() {
  const next = !plan.value.splitAcrossPrayers
  updatePlan({ splitAcrossPrayers: next })
  trackEvent('khatam_prayer_split_toggled', { enabled: next })
}
</script>

<template>
  <div class="stack-lg">
    <!-- Khatam Pacing Planner -->
    <section class="card stack">
      <div class="heading-block">
        <h1>Khatam Plan</h1>
        <p class="muted">
          Choose a steady rhythm from Al-Fātiḥah to An-Nās. Missed days never punish you; your bookmark simply continues from where you left off.
        </p>
      </div>

      <div class="row">
        <button
          v-for="preset in PACE_PRESETS"
          :key="preset.id"
          type="button"
          class="btn btn-sm"
          :class="{ 'btn-primary': plan.preset === preset.id }"
          @click="selectPace(preset.id)"
        >
          {{ preset.label }}
        </button>
      </div>

      <div v-if="plan.preset === 'custom'" class="field-group">
        <label class="field-label" for="custom-pages">Pages per day (1–120)</label>
        <div class="form-inline">
          <input
            id="custom-pages"
            v-model.number="customPagesInput"
            type="number"
            min="1"
            max="120"
            class="input"
            style="width: 140px;"
          />
          <button type="button" class="btn btn-sm btn-primary" @click="applyCustomPages">
            Apply
          </button>
        </div>
      </div>

      <div class="card-muted row-between">
        <div class="heading-block">
          <strong>Split daily target across the 5 prayers</strong>
          <p class="muted">
            Currently {{ plan.pagesPerDay }} pages per day ({{ pagesPerPrayer }} pages around each prayer).
          </p>
        </div>
        <button
          type="button"
          class="btn btn-sm"
          :class="{ 'btn-mint': plan.splitAcrossPrayers }"
          :aria-pressed="plan.splitAcrossPrayers"
          @click="togglePrayerSplit"
        >
          {{ plan.splitAcrossPrayers ? 'Enabled' : 'Off' }}
        </button>
      </div>

      <div class="field-group">
        <label class="field-label" for="bookmark-page">Current Mushaf bookmark (Page 1–604)</label>
        <div class="form-inline">
          <input
            id="bookmark-page"
            v-model.number="bookmarkInput"
            type="number"
            min="1"
            :max="TOTAL_MUSHAF_PAGES"
            class="input"
            style="width: 160px;"
          />
          <button type="button" class="btn btn-sm" @click="applyBookmark">
            Move Bookmark
          </button>
        </div>
      </div>
    </section>

    <!-- Khatam Completion Log -->
    <section class="card stack">
      <div class="row-between">
        <h2>Khatam Log</h2>
        <div class="row">
          <span class="badge num">{{ khatamLog.length }} completed</span>
          <NuxtLink to="/read?page=604&count=1#dua-khatam" class="btn btn-sm">
            Duʿāʾ Khatm al-Qurʾān
          </NuxtLink>
        </div>
      </div>

      <p v-if="!khatamLog.length" class="muted">
        Your completed Khatams will be recorded here once you reach Sūrah An-Nās (Page 604), where Duʿāʾ Khatm al-Qurʾān awaits.
      </p>

      <table v-else class="log-table">
        <thead>
          <tr>
            <th>Khatam</th>
            <th>Started</th>
            <th>Completed</th>
            <th class="num">Days</th>
            <th>Pace</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in khatamLog" :key="entry.id">
            <td class="num">#{{ entry.number }}</td>
            <td class="num">{{ entry.startedAt }}</td>
            <td class="num">{{ entry.completedAt }}</td>
            <td class="num">{{ entry.totalDays }}</td>
            <td>{{ entry.preset }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>
