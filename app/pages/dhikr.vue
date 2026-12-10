<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ADHKAR_ITEMS, KHATAM_DUA } from '~/data/adhkar'
import { useKhatamStore } from '~/composables/useKhatamStore'
import { usePrayerAndHijri } from '~/composables/usePrayerAndHijri'
import { useDhikrAudio } from '~/composables/useDhikrAudio'
import { useAnalytics } from '~/composables/useAnalytics'
import type { DhikrCategory } from '~/types/khatam'

const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()
const canonicalUrl = `${String(config.public.siteUrl || 'https://daily.thauba.com').replace(/\/$/, '')}/dhikr`

useSeoMeta({
  title: 'Morning, Evening & After-Prayer Adhkar — Quran Daily',
  description:
    'Authentic morning (Sabah), evening (Masa), after-prayer Adhkar, and Khatam al-Quran Dua with Arabic text, transliteration, and audio.',
  ogTitle: 'Morning, Evening & After-Prayer Adhkar — Quran Daily',
  ogDescription:
    'Authentic morning, evening, and after-prayer Adhkar with Arabic text, transliteration, and audio.',
  ogUrl: canonicalUrl,
})

useHead({
  link: [{ rel: 'canonical', href: canonicalUrl }],
})

useSeoMeta({
  title: 'Daily Adhkār & Hisn al-Muslim Audio — Quran Daily',
  description:
    'Recite and listen to authentic morning Adhkār, evening Adhkār, after-prayer Dhikr, and Khatam Duā with Arabic text, transliteration, English translation, Hadith references, and Play All audio.',
  ogTitle: 'Daily Adhkār & Hisn al-Muslim Audio — Quran Daily',
  ogDescription:
    'Authentic morning, evening, and after-prayer Adhkār with HD audio, Play All mode, tap counters, and verified Hadith references.',
  ogUrl: 'https://daily.thauba.com/dhikr',
})
useHead({
  link: [{ rel: 'canonical', href: 'https://daily.thauba.com/dhikr' }],
})

const { plan, updatePlan, getDhikrCount, incrementDhikr, resetDhikrCategory, categoryProgress } = useKhatamStore()
const { recommendedDhikrCategory } = usePrayerAndHijri()
const { trackEvent } = useAnalytics()

function adjustFont(delta: number) {
  const next = Math.min(2.6, Math.max(1.35, Number((plan.value.arabicFontRem + delta).toFixed(2))))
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

const TABS: Array<{ id: DhikrCategory; label: string }> = [
  { id: 'morning', label: 'Morning (Ṣabāḥ)' },
  { id: 'evening', label: 'Evening (Masāʾ)' },
  { id: 'after-prayer', label: 'After Prayer' },
  { id: 'bedtime', label: 'Before Sleep' },
  { id: 'sunnah-habits', label: 'Sunnah Habits' },
]

const VALID_TABS = TABS.map((t) => t.id)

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
  return ADHKAR_ITEMS.filter(
    (i) =>
      i.title.toLowerCase().includes(q) ||
      i.translation.toLowerCase().includes(q) ||
      i.transliteration.toLowerCase().includes(q) ||
      i.reference.toLowerCase().includes(q)
  )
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
        <div>
          <h1>Daily Adhkār</h1>
          <p class="muted">
            Tap any card as you recite. Counts reset gently each morning.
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
              Stop All ({{ currentRepeat }}/{{ currentTarget }})
            </button>
            <template v-else-if="hasResumeCheckpoint && checkpoint">
              <button
                type="button"
                class="btn btn-sm btn-primary"
                @click="startPlayAll(false)"
              >
                Continue ({{ checkpoint.repeat }}/{{ checkpoint.target }})
              </button>
              <button
                type="button"
                class="btn btn-sm"
                @click="startPlayAll(true)"
              >
                Play from Start
              </button>
            </template>
            <button
              v-else
              type="button"
              class="btn btn-sm btn-primary"
              @click="startPlayAll(true)"
            >
              Play All
            </button>
          </template>
          <button type="button" class="btn btn-sm" aria-label="Decrease Arabic font size" @click="adjustFont(-0.15)">
            A-
          </button>
          <button type="button" class="btn btn-sm" aria-label="Increase Arabic font size" @click="adjustFont(0.15)">
            A+
          </button>
          <span class="badge badge-ok num">{{ progress.done }} / {{ progress.total }} done</span>
          <button type="button" class="btn btn-sm" @click="resetDhikrCategory(activeTab)">
            Reset Set
          </button>
        </div>
      </div>

      <label class="visually-hidden" for="dhikr-search">Search Adhkār and Duʿāʾ</label>
      <input
        id="dhikr-search"
        v-model="searchQuery"
        type="search"
        class="input"
        placeholder="Search Adhkār, Āyat al-Kursī, sleep, or Duʿāʾ Khatm al-Qurʾān…"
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
        <h2>{{ KHATAM_DUA.title }}</h2>
        <div class="row">
          <button
            v-if="hasAudio('khatam-dua')"
            type="button"
            class="btn btn-sm"
            :class="{ 'btn-primary': playingId === 'khatam-dua' }"
            @click="togglePlay('khatam-dua')"
          >
            {{ playingId === 'khatam-dua' ? 'Stop' : 'Listen' }}
          </button>
          <NuxtLink to="/read?page=604&count=1#dua-khatam" class="btn btn-sm btn-primary">
            Open After Sūrah An-Nās
          </NuxtLink>
        </div>
      </div>
      <p class="arabic-text arabic-text--compact">{{ KHATAM_DUA.arabic }}</p>
      <p class="muted">{{ KHATAM_DUA.transliteration }}</p>
      <p>{{ KHATAM_DUA.translation }}</p>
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
          <div class="row-between">
            <strong>{{ item.title }}</strong>
            <div class="row">
              <button
                v-if="hasAudio(item.id)"
                type="button"
                class="btn btn-sm"
                :class="{ 'btn-primary': playingId === item.id }"
                :aria-label="playingId === item.id ? `Stop ${item.title}` : `Listen to ${item.title}`"
                @click.stop="onListenItem(item.id)"
              >
                {{ playingId === item.id ? 'Stop' : 'Listen' }}
              </button>
              <span class="badge badge-card num">
                {{ getDhikrCount(item.id) }} / {{ item.targetCount }}
              </span>
            </div>
          </div>
          <p v-if="item.bismillah" class="bismillah" dir="rtl">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <p class="arabic-text arabic-text--compact" :style="{ fontSize: `${Math.max(1.25, plan.arabicFontRem - 0.25)}rem` }">
            {{ item.arabic }}
          </p>
          <p class="muted">{{ item.translation }}</p>
          <div class="row-between">
            <span class="stat-label">{{ item.reference }}</span>
            <span v-if="getEntry(item.id)?.source !== 'chirp3hd' && getEntry(item.id)?.label" class="stat-label">
              Voice: {{ getEntry(item.id)?.label }}
            </span>
          </div>
        </div>
      </div>

      <p v-if="!items.length && !matchesKhatamDua" class="card-muted muted">
        No matching Adhkār found for "{{ searchQuery }}".
      </p>
    </section>
  </div>
</template>
