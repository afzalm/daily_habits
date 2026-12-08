<script setup lang="ts">
import { computed } from 'vue'
import { useDhikrAudio } from '~/composables/useDhikrAudio'
import { useQariAudio } from '~/composables/useQariAudio'

const {
  playingId: dhikrId,
  playingTitle: dhikrTitle,
  playingCategory: dhikrCategory,
  isPlayingAll,
  currentRepeat,
  currentTarget,
  stop: stopDhikr,
} = useDhikrAudio()

const {
  isPlaying: isPlayingQari,
  currentVerseKey,
  currentPageNum,
  stop: stopQari,
} = useQariAudio()

const isVisible = computed(() => Boolean(dhikrId.value || isPlayingQari.value))

const activeMode = computed<'dhikr' | 'qari'>(() => (dhikrId.value ? 'dhikr' : 'qari'))

const primaryTitle = computed(() => {
  if (activeMode.value === 'dhikr') {
    return dhikrTitle.value || 'Daily Adhkār'
  }
  return currentVerseKey.value ? `Quran Recitation · Ayah ${currentVerseKey.value}` : 'Quran Recitation'
})

const secondaryMeta = computed(() => {
  if (activeMode.value === 'dhikr') {
    if (isPlayingAll.value) {
      return `Play All · Repeat ${currentRepeat.value} of ${currentTarget.value}`
    }
    return 'Playing Adhkār'
  }
  return currentPageNum.value ? `Mushaf Page ${currentPageNum.value}` : 'Listen Along'
})

const targetRoute = computed(() => {
  if (activeMode.value === 'dhikr') {
    if (dhikrId.value === 'khatam-dua') return '/read?page=604&count=1#dua-khatam'
    return dhikrCategory.value ? `/dhikr?tab=${dhikrCategory.value}` : '/dhikr'
  }
  return currentPageNum.value ? `/read?page=${currentPageNum.value}` : '/read'
})

function stopActive() {
  if (activeMode.value === 'dhikr') {
    stopDhikr(true)
  } else {
    stopQari()
  }
}
</script>

<template>
  <aside v-if="isVisible" class="global-audio-bar" aria-label="Audio player">
    <div class="global-audio-inner">
      <NuxtLink :to="targetRoute" class="global-audio-info">
        <span class="global-audio-dot" aria-hidden="true" />
        <div class="stack" style="gap: 1px; min-width: 0;">
          <strong class="global-audio-title">{{ primaryTitle }}</strong>
          <span class="muted" style="font-size: var(--text-xs);">{{ secondaryMeta }}</span>
        </div>
      </NuxtLink>

      <div class="row" style="gap: var(--space-xs); flex-shrink: 0;">
        <button type="button" class="btn btn-primary btn-sm" @click="stopActive">
          Stop
        </button>
      </div>
    </div>
  </aside>
</template>
