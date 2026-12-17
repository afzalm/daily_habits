<script setup lang="ts">
import { computed } from 'vue'
import { useDhikrAudio } from '~/composables/useDhikrAudio'
import { useQariAudio } from '~/composables/useQariAudio'
import { useAppLocale } from '~/composables/useAppLocale'
import { ADHKAR_ML, KHATAM_DUA_ML } from '~/data/adhkar.ml'

const { isMl, t, localePath } = useAppLocale()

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
    if (isMl.value && dhikrId.value) {
      if (dhikrId.value === 'khatam-dua') return KHATAM_DUA_ML.title
      return ADHKAR_ML[dhikrId.value]?.title || dhikrTitle.value || t.value.audioBar.dailyAdhkar
    }
    return dhikrTitle.value || t.value.audioBar.dailyAdhkar
  }
  return currentVerseKey.value
    ? t.value.audioBar.quranRecitationAyah(currentVerseKey.value)
    : t.value.audioBar.quranRecitation
})

const secondaryMeta = computed(() => {
  if (activeMode.value === 'dhikr') {
    if (isPlayingAll.value) {
      return t.value.audioBar.playAllRepeat(currentRepeat.value, currentTarget.value)
    }
    return t.value.audioBar.playingAdhkar
  }
  return currentPageNum.value
    ? t.value.audioBar.mushafPage(currentPageNum.value)
    : t.value.audioBar.listenAlong
})

const targetRoute = computed(() => {
  if (activeMode.value === 'dhikr') {
    if (dhikrId.value === 'khatam-dua') return localePath('/read?page=604&count=1#dua-khatam')
    return localePath(dhikrCategory.value ? `/dhikr?tab=${dhikrCategory.value}` : '/dhikr')
  }
  return localePath(currentPageNum.value ? `/read?page=${currentPageNum.value}` : '/read')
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
  <aside v-if="isVisible" class="global-audio-bar" :aria-label="t.audioBar.ariaLabel">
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
          {{ t.audioBar.stop }}
        </button>
      </div>
    </div>
  </aside>
</template>
