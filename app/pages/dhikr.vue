<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ADHKAR_ITEMS, KHATAM_DUA } from '~/data/adhkar'
import { ADHKAR_ML, KHATAM_DUA_ML } from '~/data/adhkar.ml'
import { useKhatamStore } from '~/composables/useKhatamStore'
import { usePrayerAndHijri } from '~/composables/usePrayerAndHijri'
import { useDhikrAudio } from '~/composables/useDhikrAudio'
import { useAnalytics } from '~/composables/useAnalytics'
import { useAppLocale } from '~/composables/useAppLocale'
import type { DhikrCategory } from '~/types/khatam'

const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()
const { isMl, t, localePath, canonicalFor } = useAppLocale()
const seoUrls = computed(() => canonicalFor('/dhikr', String(config.public.siteUrl || 'https://daily.thauba.com')))

useSeoMeta({
  title: () => t.value.seo.dhikrTitle,
  description: () => t.value.seo.dhikrDesc,
  ogTitle: () => t.value.seo.dhikrTitle,
  ogDescription: () => t.value.seo.dhikrDesc,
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

const { plan, updatePlan, getDhikrCount, incrementDhikr, resetDhikrCategory, categoryProgress } = useKhatamStore()
const { recommendedDhikrCategory } = usePrayerAndHijri()
const { trackEvent } = useAnalytics()

function adjustFont(delta: number) {
  const next = Math.min(3.2, Math.max(1.5, Number((plan.value.arabicFontRem + delta).toFixed(2))))
  updatePlan({ arabicFontRem: next })
}
const {
  playingId,
  isPlayingAll,
  currentRepeat,
  currentTarget,
  checkpoint,
  audioError,
  hasAudio,
  getEntry,
  togglePlay,
  playAll,
  clearCheckpoint,
  stop: stopDhikrAudio,
} = useDhikrAudio()

const hasResumeCheckpoint = computed(
  () => Boolean(checkpoint.value && checkpoint.value.category === activeTab.value && !isPlayingAll.value)
)

function startPlayAll(fromStart = false) {
  if (isPlayingAll.value) {
    stopDhikrAudio(true)
    return
  }
  if (fromStart) {
    clearCheckpoint()
    trackEvent('dhikr_play_all_started', { category: activeTab.value })
    playAll(items.value, (item) => {
      incrementDhikr(item.id, item.targetCount)
    })
    return
  }
  const resume = hasResumeCheckpoint.value ? checkpoint.value : null
  trackEvent(resume ? 'dhikr_play_all_resumed' : 'dhikr_play_all_started', { category: activeTab.value })
  playAll(
    items.value,
    (item) => {
      incrementDhikr(item.id, item.targetCount)
    },
    resume
  )
}

const TABS = computed<Array<{ id: DhikrCategory; label: string }>>(() => [
  { id: 'morning', label: t.value.dhikr.tabs.morning },
  { id: 'evening', label: t.value.dhikr.tabs.evening },
  { id: 'after-prayer', label: t.value.dhikr.tabs.afterPrayer },
  { id: 'bedtime', label: t.value.dhikr.tabs.bedtime },
  { id: 'sunnah-habits', label: t.value.dhikr.tabs.sunnahHabits },
])

const VALID_TABS: DhikrCategory[] = ['morning', 'evening', 'after-prayer', 'bedtime', 'sunnah-habits']

function dhikrTitle(item: (typeof ADHKAR_ITEMS)[number]) {
  return isMl.value ? ADHKAR_ML[item.id]?.title || item.title : item.title
}

function dhikrTranslation(item: (typeof ADHKAR_ITEMS)[number]) {
  return isMl.value ? ADHKAR_ML[item.id]?.translation || item.translation : item.translation
}

function dhikrReference(item: (typeof ADHKAR_ITEMS)[number]) {
  return isMl.value ? ADHKAR_ML[item.id]?.reference || item.reference : item.reference
}

function resolveInitialTab(): DhikrCategory {
  const q = String(route.query.tab || '')
  if (VALID_TABS.includes(q as DhikrCategory)) return q as DhikrCategory
  return recommendedDhikrCategory.value
}

const activeTab = ref<DhikrCategory>(resolveInitialTab())
const searchQuery = ref('')

watch(
  () => route.query.tab,
  (val) => {
    const q = String(val || '')
    if (VALID_TABS.includes(q as DhikrCategory)) {
      activeTab.value = q as DhikrCategory
    }
  }
)

function selectTab(tab: DhikrCategory) {
  stopDhikrAudio()
  activeTab.value = tab
  searchQuery.value = ''
  router.replace({ query: { tab } })
  trackEvent('dhikr_tab_changed', { category: tab })
}

function onDhikrTap(id: string, target: number) {
  incrementDhikr(id, target)
  trackEvent('dhikr_tapped', { id, category: activeTab.value })
}

function onListenItem(id: string) {
  togglePlay(id)
  trackEvent('dhikr_audio_played', { id, category: activeTab.value })
}

const isSearching = computed(() => searchQuery.value.trim().length > 0)

const items = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) {
    return ADHKAR_ITEMS.filter((i) => i.category === activeTab.value)
  }
  return ADHKAR_ITEMS.filter((i) => {
    const ml = ADHKAR_ML[i.id]
    return (
      i.title.toLowerCase().includes(q) ||
      i.translation.toLowerCase().includes(q) ||
      i.transliteration.toLowerCase().includes(q) ||
      i.reference.toLowerCase().includes(q) ||
      Boolean(ml && (ml.title.toLowerCase().includes(q) || ml.translation.toLowerCase().includes(q)))
    )
  })
})

const matchesKhatamDua = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return false
  return (
    KHATAM_DUA.title.toLowerCase().includes(q) ||
    KHATAM_DUA.translation.toLowerCase().includes(q) ||
    q.includes('khatam') ||
    q.includes('khatm') ||
    q.includes('dua')
  )
})

const progress = computed(() => categoryProgress(activeTab.value))
</script>

<template>
  <div class="stack-lg">
    <section class="card stack">
      <div class="row-between">
        <div class="heading-block">
          <h1>{{ t.dhikr.title }}</h1>
          <p class="muted">
            {{ t.dhikr.subtitle }}
          </p>
        </div>

        <div class="row">
          <template v-if="items.some((i) => hasAudio(i.id))">
            <button
              v-if="isPlayingAll"
              type="button"
              class="btn btn-sm btn-mint"
              @click="startPlayAll()"
            >
              {{ t.dhikr.stopAll(currentRepeat, currentTarget) }}
            </button>
            <template v-else-if="hasResumeCheckpoint && checkpoint">
              <button
                type="button"
                class="btn btn-sm btn-primary"
                @click="startPlayAll(false)"
              >
                {{ t.dhikr.continueAll(checkpoint.repeat, checkpoint.target) }}
              </button>
              <button
                type="button"
                class="btn btn-sm"
                @click="startPlayAll(true)"
              >
                {{ t.dhikr.playFromStart }}
              </button>
            </template>
            <button
              v-else
              type="button"
              class="btn btn-sm btn-primary"
              @click="startPlayAll(true)"
            >
              {{ t.dhikr.playAll }}
            </button>
          </template>
          <button type="button" class="btn btn-sm" :aria-label="t.read.decreaseFontAria" @click="adjustFont(-0.15)">
            A-
          </button>
          <button type="button" class="btn btn-sm" :aria-label="t.read.increaseFontAria" @click="adjustFont(0.15)">
            A+
          </button>
          <span class="badge badge-ok num">{{ t.home.doneOfTotal(progress.done, progress.total) }}</span>
          <button type="button" class="btn btn-sm" @click="resetDhikrCategory(activeTab)">
            {{ t.dhikr.resetSet }}
          </button>
        </div>
      </div>

      <label class="visually-hidden" for="dhikr-search">{{ t.dhikr.searchLabel }}</label>
      <input
        id="dhikr-search"
        v-model="searchQuery"
        type="search"
        class="input"
        :placeholder="t.dhikr.searchPlaceholder"
      />

      <div v-if="!isSearching" class="segmented" role="tablist" aria-label="Adhkar set">
        <button
          v-for="tab in TABS"
          :key="tab.id"
          type="button"
          role="tab"
          class="seg-btn"
          :class="{ 'seg-btn--active': activeTab === tab.id }"
          :aria-selected="activeTab === tab.id"
          @click="selectTab(tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>

      <p v-if="audioError" class="muted">{{ audioError }}</p>
    </section>

    <!-- Searchable Dua Khatm al-Quran match -->
    <section v-if="matchesKhatamDua" class="card-hill stack">
      <div class="row-between">
        <h2>{{ isMl ? KHATAM_DUA_ML.title : KHATAM_DUA.title }}</h2>
        <div class="row">
          <button
            v-if="hasAudio('khatam-dua')"
            type="button"
            class="btn btn-sm"
            :class="{ 'btn-primary': playingId === 'khatam-dua' }"
            @click="togglePlay('khatam-dua')"
          >
            {{ playingId === 'khatam-dua' ? t.read.stop : t.read.listen }}
          </button>
          <NuxtLink :to="localePath('/read?page=604&count=1#dua-khatam')" class="btn btn-sm btn-primary">
            {{ t.dhikr.openAfterAnNas }}
          </NuxtLink>
        </div>
      </div>
      <p class="arabic-text arabic-text--compact">{{ KHATAM_DUA.arabic }}</p>
      <p v-if="!isMl" class="muted">{{ KHATAM_DUA.transliteration }}</p>
      <p>{{ isMl ? KHATAM_DUA_ML.translation : KHATAM_DUA.translation }}</p>
    </section>

    <section class="stack">
      <div
        v-for="item in items"
        :key="item.id"
        role="button"
        tabindex="0"
        class="dhikr-tap"
        :class="{ 'dhikr-tap--done': getDhikrCount(item.id) >= item.targetCount }"
        @click="onDhikrTap(item.id, item.targetCount)"
        @keydown.enter.prevent="onDhikrTap(item.id, item.targetCount)"
        @keydown.space.prevent="onDhikrTap(item.id, item.targetCount)"
      >
        <div class="stack" style="gap: var(--space-xs); flex: 1; min-width: 0;">
          <div class="dhikr-card-head">
            <strong class="dhikr-card-title">{{ dhikrTitle(item) }}</strong>
            <div class="dhikr-card-actions">
              <button
                v-if="hasAudio(item.id)"
                type="button"
                class="btn btn-sm"
                :class="{ 'btn-primary': playingId === item.id }"
                :aria-label="playingId === item.id ? `${t.read.stop} ${dhikrTitle(item)}` : `${t.read.listen} ${dhikrTitle(item)}`"
                @click.stop="onListenItem(item.id)"
              >
                {{ playingId === item.id ? t.read.stop : t.read.listen }}
              </button>
              <span class="badge badge-card num">
                {{ getDhikrCount(item.id) }} / {{ item.targetCount }}
              </span>
            </div>
          </div>
          <p v-if="item.bismillah" class="bismillah" dir="rtl">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <p class="arabic-text" :style="{ fontSize: `${plan.arabicFontRem}rem` }">
            {{ item.arabic }}
          </p>
          <p class="muted">{{ dhikrTranslation(item) }}</p>
          <div class="row-between">
            <span class="stat-label">{{ dhikrReference(item) }}</span>
            <span v-if="getEntry(item.id)?.source !== 'chirp3hd' && getEntry(item.id)?.label" class="stat-label">
              {{ t.dhikr.voiceLabel(getEntry(item.id)?.label || '') }}
            </span>
          </div>
        </div>
      </div>

      <p v-if="!items.length && !matchesKhatamDua" class="card-muted muted">
        {{ t.dhikr.noMatches(searchQuery) }}
      </p>
    </section>
  </div>
</template>
