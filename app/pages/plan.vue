<script setup lang="ts">
import { ref, computed } from 'vue'
import { useKhatamStore, PACE_PRESETS, TOTAL_MUSHAF_PAGES } from '~/composables/useKhatamStore'
import { useAnalytics } from '~/composables/useAnalytics'
import { useAppLocale } from '~/composables/useAppLocale'

const config = useRuntimeConfig()
const { t, localePath, canonicalFor } = useAppLocale()
const seoUrls = computed(() => canonicalFor('/plan', String(config.public.siteUrl || 'https://daily.thauba.com')))

useSeoMeta({
  title: () => t.value.seo.planTitle,
  description: () => t.value.seo.planDesc,
  ogTitle: () => t.value.seo.planTitle,
  ogDescription: () => t.value.seo.planDesc,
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
        <h1>{{ t.plan.title }}</h1>
        <p class="muted">
          {{ t.plan.subtitle }}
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
          {{ t.plan.presets[preset.id] }}
        </button>
      </div>

      <div v-if="plan.preset === 'custom'" class="field-group">
        <label class="field-label" for="custom-pages">{{ t.plan.customPagesLabel }}</label>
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
            {{ t.plan.apply }}
          </button>
        </div>
      </div>

      <div class="card-muted row-between">
        <div class="heading-block">
          <strong>{{ t.plan.splitTitle }}</strong>
          <p class="muted">
            {{ t.plan.splitDesc(plan.pagesPerDay, pagesPerPrayer) }}
          </p>
        </div>
        <button
          type="button"
          class="btn btn-sm"
          :class="{ 'btn-mint': plan.splitAcrossPrayers }"
          :aria-pressed="plan.splitAcrossPrayers"
          @click="togglePrayerSplit"
        >
          {{ plan.splitAcrossPrayers ? t.plan.enabled : t.plan.off }}
        </button>
      </div>

      <div class="field-group">
        <label class="field-label" for="bookmark-page">{{ t.plan.bookmarkLabel }}</label>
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
            {{ t.plan.moveBookmark }}
          </button>
        </div>
      </div>
    </section>

    <!-- Khatam Completion Log -->
    <section class="card stack">
      <div class="row-between">
        <h2>{{ t.plan.logTitle }}</h2>
        <div class="row">
          <span class="badge num">{{ t.plan.completedCount(khatamLog.length) }}</span>
          <NuxtLink :to="localePath('/read?page=604&count=1#dua-khatam')" class="btn btn-sm">
            {{ t.plan.khatamDuaLink }}
          </NuxtLink>
        </div>
      </div>

      <p v-if="!khatamLog.length" class="muted">
        {{ t.plan.emptyLog }}
      </p>

      <table v-else class="log-table">
        <thead>
          <tr>
            <th>{{ t.plan.colKhatam }}</th>
            <th>{{ t.plan.colStarted }}</th>
            <th>{{ t.plan.colCompleted }}</th>
            <th class="num">{{ t.plan.colDays }}</th>
            <th>{{ t.plan.colPace }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in khatamLog" :key="entry.id">
            <td class="num">#{{ entry.number }}</td>
            <td class="num">{{ entry.startedAt }}</td>
            <td class="num">{{ entry.completedAt }}</td>
            <td class="num">{{ entry.totalDays }}</td>
            <td>{{ t.plan.presets[entry.preset] || entry.preset }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>
