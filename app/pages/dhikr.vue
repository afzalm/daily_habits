<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ADHKAR_ITEMS, KHATAM_DUA } from '~/data/adhkar'
import { useKhatamStore } from '~/composables/useKhatamStore'
import { usePrayerAndHijri } from '~/composables/usePrayerAndHijri'
import { useDhikrAudio } from '~/composables/useDhikrAudio'
import type { DhikrCategory } from '~/types/khatam'

const route = useRoute()
const router = useRouter()

const { getDhikrCount, incrementDhikr, resetDhikrCategory, categoryProgress } = useKhatamStore()
const { recommendedDhikrCategory } = usePrayerAndHijri()
const {
  playingId,
  isPlayingAll,
  currentRepeat,
  currentTarget,
  audioError,
  hasAudio,
  getEntry,
  togglePlay,
  playAll,
  stop: stopDhikrAudio,
} = useDhikrAudio()

function togglePlayAll() {
  playAll(items.value, (item) => {
    incrementDhikr(item.id, item.targetCount)
  })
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
          <button
            v-if="items.some((i) => hasAudio(i.id))"
            type="button"
            class="btn btn-sm"
            :class="isPlayingAll ? 'btn-mint' : 'btn-primary'"
            @click="togglePlayAll"
          >
            {{ isPlayingAll ? `Stop All (${currentRepeat}/${currentTarget})` : 'Play All' }}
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
        @click="incrementDhikr(item.id, item.targetCount)"
        @keydown.enter.prevent="incrementDhikr(item.id, item.targetCount)"
        @keydown.space.prevent="incrementDhikr(item.id, item.targetCount)"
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
                @click.stop="togglePlay(item.id)"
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
          <p class="arabic-text arabic-text--compact">{{ item.arabic }}</p>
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
