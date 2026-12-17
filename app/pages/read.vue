<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useKhatamStore, TOTAL_MUSHAF_PAGES } from '~/composables/useKhatamStore'
import { useQuranBundle, type MushafPageGroup } from '~/composables/useQuranBundle'
import { useQariAudio, RECITERS } from '~/composables/useQariAudio'
import { useDhikrAudio } from '~/composables/useDhikrAudio'
import { useVoiceFollow } from '~/composables/useVoiceFollow'
import { useAnalytics } from '~/composables/useAnalytics'
import { useAppLocale } from '~/composables/useAppLocale'
import { KHATAM_DUA } from '~/data/adhkar'
import { KHATAM_DUA_ML } from '~/data/adhkar.ml'
import type {
  CompactVerse,
  CompactWordTuple,
  MushafFont,
  MushafStyle,
  QuranScript,
  ReadingMode,
} from '~/types/khatam'

const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()
const { isMl, t, localePath, canonicalFor } = useAppLocale()
const seoUrls = computed(() => canonicalFor('/read', String(config.public.siteUrl || 'https://daily.thauba.com')))

useSeoMeta({
  title: () => t.value.seo.readTitle,
  description: () => t.value.seo.readDesc,
  ogTitle: () => t.value.seo.readTitle,
  ogDescription: () => t.value.seo.readDesc,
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
  todaySliceStart,
  todaySliceEnd,
  updatePlan,
  markPagesComplete,
  setBookmarkPage,
} = useKhatamStore()

const {
  loading,
  error,
  chapters,
  ensureIndexLoaded,
  loadPageRange,
  getChapter,
  describeRange,
} = useQuranBundle()

const {
  isPlaying,
  isPlayingWord,
  currentVerseKey,
  audioError,
  playbackRate,
  playVerses,
  playWordAudio,
  stop: stopAudio,
  stopWord,
} = useQariAudio()

const {
  playingId: dhikrPlayingId,
  hasAudio: hasDhikrAudio,
  togglePlay: toggleDhikrAudio,
} = useDhikrAudio()

const {
  isListening,
  statusText: voiceStatus,
  matchedVerseKey,
  micError,
  start: startVoice,
  stop: stopVoice,
} = useVoiceFollow()

const { trackEvent } = useAnalytics()

interface SelectedWordState {
  verseKey: string
  surah: number
  ayah: number
  position: number
  uthmani: string
  indopak: string
  meaning: string
  transliteration: string
}

const MUSHAF_STYLE_IDS: MushafStyle[] = ['madani', 'parchment', 'indopak', 'night']
const MUSHAF_FONT_IDS: MushafFont[] = ['scheherazade', 'uthmani', 'indopak', 'amiri-quran', 'noto-naskh']

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']
function toArabicDigits(n: number): string {
  return String(n).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] || d)
}

const startPage = ref(1)
const pageCount = ref(1)
const portionRange = ref<{ start: number; end: number } | null>(null)
const pageGroups = ref<MushafPageGroup[]>([])
const completionNotice = ref<string | null>(null)
const activeDrawer = ref<'none' | 'jump' | 'style' | 'audio'>('none')
const selectedWord = ref<SelectedWordState | null>(null)
const searchQuery = ref('')

interface QuickJumpItem {
  id: string
  label: string
  meta: string
  page: number
  count?: number
  hash?: string
}

const searchResults = computed<QuickJumpItem[]>(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return []
  const items: QuickJumpItem[] = []

  if (
    'dua khatm al-quran khatam completion supplication an-nas nas'.includes(q) ||
    q.includes('dua') ||
    q.includes('khatam') ||
    q.includes('khatm')
  ) {
    items.push({
      id: 'dua-khatam',
      label: KHATAM_DUA.title,
      meta: 'After Sūrah An-Nās (Page 604)',
      page: TOTAL_MUSHAF_PAGES,
      count: 1,
      hash: '#dua-khatam',
    })
  }

  const pageMatch = q.match(/^(?:page\s*|p\s*)?(\d{1,3})$/)
  if (pageMatch) {
    const pNum = Number(pageMatch[1])
    if (pNum >= 1 && pNum <= TOTAL_MUSHAF_PAGES) {
      items.push({
        id: `page-${pNum}`,
        label: `Mushaf Page ${pNum}`,
        meta: 'Jump to page',
        page: pNum,
      })
    }
  }

  for (const ch of chapters.value) {
    if (
      ch.nameSimple.toLowerCase().includes(q) ||
      ch.translatedName.toLowerCase().includes(q) ||
      String(ch.id) === q
    ) {
      items.push({
        id: `surah-${ch.id}`,
        label: `${ch.id}. ${ch.nameSimple}`,
        meta: `Page ${ch.pages[0]}`,
        page: ch.pages[0],
      })
      if (items.length >= 6) break
    }
  }

  return items
})

const endPage = computed(() => Math.min(TOTAL_MUSHAF_PAGES, startPage.value + pageCount.value - 1))
const rangeInfo = computed(() => describeRange(startPage.value, endPage.value))
const localizedJuzLabel = computed(() => {
  const m = rangeInfo.value.juzLabel.match(/\d+/)
  return m ? t.value.read.juzLabel(Number(m[0])) : rangeInfo.value.juzLabel
})
const localizedPagesLabel = computed(() => t.value.read.pagesRangeLabel(startPage.value, endPage.value))
const portionProgress = computed(() => {
  const active = portionRange.value
  if (!active || active.end <= active.start) return null
  if (startPage.value < active.start || startPage.value > active.end) return null
  const total = active.end - active.start + 1
  const current = startPage.value - active.start + 1
  return { current, total }
})
const allVerses = computed<CompactVerse[]>(() => pageGroups.value.flatMap((g) => g.verses))
const activeHighlightKey = computed(() =>
  plan.value.readingMode === 'listen'
    ? currentVerseKey.value
    : plan.value.readingMode === 'voice'
      ? matchedVerseKey.value
      : null
)

const mushafSheetClass = computed(() => {
  if (plan.value.mushafStyle === 'parchment') return 'mushaf-sheet--parchment'
  if (plan.value.mushafStyle === 'indopak') return 'mushaf-sheet--indopak'
  if (plan.value.mushafStyle === 'night') return 'mushaf-sheet--night'
  return ''
})

const mushafFontClass = computed(() => `mushaf-font--${plan.value.mushafFont || 'scheherazade'}`)

function wordDisplayText(tuple: CompactWordTuple): string {
  return plan.value.script === 'indopak' ? tuple[1] || tuple[0] : tuple[0]
}

function pageHeaderSurah(group: MushafPageGroup): string {
  const firstVerse = group.verses[0]
  if (!firstVerse) return ''
  const ch = getChapter(firstVerse.s)
  return ch ? `سورة ${ch.nameArabic}` : ''
}

function toggleDrawer(name: 'jump' | 'style' | 'audio') {
  activeDrawer.value = activeDrawer.value === name ? 'none' : name
}

function openSearchResult(item: QuickJumpItem) {
  searchQuery.value = ''
  activeDrawer.value = 'none'
  router.replace({
    query: { page: String(item.page), count: String(item.count ?? pageCount.value) },
    hash: item.hash || '',
  })
  if (item.hash) {
    setTimeout(() => {
      document.getElementById('dua-khatam')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 180)
  }
}

async function loadCurrentSlice() {
  stopWord()
  stopVoice()
  selectedWord.value = null
  pageGroups.value = await loadPageRange(startPage.value, endPage.value)
}

function syncFromRoute() {
  const qPage = Number(route.query.page)
  const qCount = Number(route.query.count)
  if (Number.isFinite(qPage) && qPage >= 1 && qPage <= TOTAL_MUSHAF_PAGES) {
    startPage.value = Math.floor(qPage)
  } else {
    startPage.value = todaySliceStart.value
  }
  if (Number.isFinite(qCount) && qCount >= 1 && qCount <= 20) {
    pageCount.value = Math.floor(qCount)
  } else {
    // Default to a single printed Mushaf page at a time so it feels like turning real pages
    pageCount.value = 1
  }

  const qPortion = String(route.query.portion || '')
  const match = qPortion.match(/^(\d+)-(\d+)$/)
  if (match) {
    const pStart = Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, Number(match[1])))
    const pEnd = Math.min(TOTAL_MUSHAF_PAGES, Math.max(pStart, Number(match[2])))
    portionRange.value = { start: pStart, end: pEnd }
  } else if (
    !portionRange.value &&
    todaySliceEnd.value > todaySliceStart.value &&
    startPage.value >= todaySliceStart.value &&
    startPage.value <= todaySliceEnd.value
  ) {
    portionRange.value = { start: todaySliceStart.value, end: todaySliceEnd.value }
  }
}

onMounted(async () => {
  await ensureIndexLoaded()
  syncFromRoute()
  await loadCurrentSlice()
  if (route.hash === '#dua-khatam') {
    setTimeout(() => {
      document.getElementById('dua-khatam')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 150)
  }
})

watch(
  () => [route.query.page, route.query.count, route.query.portion],
  async () => {
    syncFromRoute()
    await loadCurrentSlice()
  }
)

function goToPage(page: number, count = pageCount.value) {
  const safe = Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, page))
  completionNotice.value = null
  const query: Record<string, string> = { page: String(safe), count: String(count) }
  if (portionRange.value && safe >= portionRange.value.start && safe <= portionRange.value.end) {
    query.portion = `${portionRange.value.start}-${portionRange.value.end}`
  } else {
    portionRange.value = null
  }
  router.replace({ query })
}

function onSelectSurah(e: Event) {
  const surahId = Number((e.target as HTMLSelectElement).value)
  const ch = getChapter(surahId)
  if (ch) {
    activeDrawer.value = 'none'
    goToPage(ch.pages[0], pageCount.value)
  }
}

function onSelectJuz(e: Event) {
  const juzNum = Number((e.target as HTMLSelectElement).value)
  const approxPage = juzNum === 1 ? 1 : Math.min(TOTAL_MUSHAF_PAGES, (juzNum - 1) * 20 + 2)
  activeDrawer.value = 'none'
  goToPage(approxPage, pageCount.value)
}

function setMode(mode: ReadingMode) {
  stopAudio()
  stopVoice()
  updatePlan({ readingMode: mode })
  trackEvent('mushaf_mode_changed', { mode })
}

function setScript(script: QuranScript) {
  updatePlan({ script })
  trackEvent('mushaf_script_changed', { script })
}

function setMushafStyle(style: MushafStyle) {
  if (style === 'indopak') {
    updatePlan({ mushafStyle: style, script: 'indopak' })
  } else {
    updatePlan({ mushafStyle: style })
  }
  trackEvent('mushaf_style_changed', { style })
}

function adjustFont(delta: number) {
  const next = Math.min(3.2, Math.max(1.5, Number((plan.value.arabicFontRem + delta).toFixed(2))))
  updatePlan({ arabicFontRem: next })
}

function toggleListen(fromIndex = 0) {
  if (isPlaying.value && fromIndex === 0) {
    stopAudio()
    return
  }
  trackEvent('mushaf_audio_played', { page: startPage.value, reciter: plan.value.reciterId })
  playVerses(plan.value.reciterId, allVerses.value, fromIndex)
}

function onWordTap(verse: CompactVerse, wordIndex: number, tuple: CompactWordTuple) {
  const position = wordIndex + 1
  selectedWord.value = {
    verseKey: verse.k,
    surah: verse.s,
    ayah: verse.a,
    position,
    uthmani: tuple[0],
    indopak: tuple[1] || tuple[0],
    meaning: tuple[2] || t.value.read.meaningUnavailable,
    transliteration: tuple[3] || '',
  }
  trackEvent('mushaf_word_tapped', { verse: verse.k, position })
  playWordAudio(verse.s, verse.a, position)
}

function replaySelectedWord() {
  if (!selectedWord.value) return
  playWordAudio(selectedWord.value.surah, selectedWord.value.ayah, selectedWord.value.position)
}

function playFromAyah(verse: CompactVerse) {
  const idx = allVerses.value.findIndex((v) => v.k === verse.k)
  if (idx >= 0) {
    updatePlan({ readingMode: 'listen' })
    activeDrawer.value = 'audio'
    toggleListen(idx)
  }
}

function toggleVoice() {
  if (isListening.value) {
    stopVoice()
  } else {
    startVoice(allVerses.value)
  }
}

function markPortionAndContinue() {
  const count = endPage.value - startPage.value + 1
  if (startPage.value !== plan.value.currentPage) {
    setBookmarkPage(startPage.value)
  }
  markPagesComplete(count)
  trackEvent('khatam_portion_marked', { pages: count, page: startPage.value, source: 'reader' })
  completionNotice.value = t.value.read.markedComplete(localizedPagesLabel.value)
  if (endPage.value < TOTAL_MUSHAF_PAGES) {
    goToPage(endPage.value + 1, pageCount.value)
  } else {
    router.push(localePath('/'))
  }
}
</script>

<template>
  <div class="stack">
    <h1 class="visually-hidden">{{ t.read.srHeading }}</h1>
    <!-- Whisper-Quiet Compact Mushaf Control Strip -->
    <div class="mushaf-toolbar">
      <div class="mushaf-strip">
        <div class="row" style="gap: var(--space-xs);">
          <span class="badge badge-accent">{{ localizedJuzLabel }}</span>
          <span class="badge num">{{ localizedPagesLabel }}</span>
          <span v-if="portionProgress" class="badge badge-ok num">
            {{ t.read.portionBadge(portionProgress.current, portionProgress.total) }}
          </span>
        </div>

        <div class="row" style="gap: var(--space-2xs);">
          <button
            type="button"
            class="btn btn-sm"
            :class="{ 'btn-mint': activeDrawer === 'jump' }"
            :aria-expanded="activeDrawer === 'jump'"
            @click="toggleDrawer('jump')"
          >
            {{ t.read.indexBtn }}
          </button>
          <button
            type="button"
            class="btn btn-sm"
            :class="{ 'btn-mint': activeDrawer === 'audio' || isPlaying || isListening }"
            :aria-expanded="activeDrawer === 'audio'"
            @click="toggleDrawer('audio')"
          >
            {{ t.read.audioBtn }}
          </button>
          <button
            type="button"
            class="btn btn-sm"
            :class="{ 'btn-mint': activeDrawer === 'style' }"
            :aria-expanded="activeDrawer === 'style'"
            @click="toggleDrawer('style')"
          >
            {{ t.read.styleBtn }}
          </button>
          <button type="button" class="btn btn-sm" :aria-label="t.read.decreaseFontAria" @click="adjustFont(-0.15)">
            A-
          </button>
          <button type="button" class="btn btn-sm" :aria-label="t.read.increaseFontAria" @click="adjustFont(0.15)">
            A+
          </button>
        </div>
      </div>

      <!-- Expandable Drawer: Search, Surah & Juz Index -->
      <section v-if="activeDrawer === 'jump'" class="card-muted stack">
        <label class="visually-hidden" for="mushaf-search">{{ t.read.searchLabel }}</label>
        <input
          id="mushaf-search"
          v-model="searchQuery"
          type="search"
          class="input"
          :placeholder="t.read.searchPlaceholder"
        />
        <div v-if="searchResults.length" class="row">
          <button
            v-for="item in searchResults"
            :key="item.id"
            type="button"
            class="btn btn-sm"
            :class="{ 'btn-primary': item.id === 'dua-khatam' }"
            @click="openSearchResult(item)"
          >
            {{ item.label }} ({{ item.meta }})
          </button>
        </div>

        <div class="row">
          <label class="visually-hidden" for="jump-surah">{{ t.read.jumpSurah }}</label>
          <select id="jump-surah" class="select" @change="onSelectSurah">
            <option value="">{{ t.read.jumpSurah }}</option>
            <option v-for="c in chapters" :key="c.id" :value="c.id">
              {{ c.id }}. {{ c.nameSimple }}
            </option>
          </select>

          <label class="visually-hidden" for="jump-juz">{{ t.read.jumpJuz }}</label>
          <select id="jump-juz" class="select" @change="onSelectJuz">
            <option value="">{{ t.read.jumpJuz }}</option>
            <option v-for="n in 30" :key="n" :value="n">{{ t.read.juzOption(n) }}</option>
          </select>

          <label class="visually-hidden" for="slice-size">{{ t.read.pagesPerView }}</label>
          <select
            id="slice-size"
            class="select"
            :value="pageCount"
            @change="goToPage(startPage, Number(($event.target as HTMLSelectElement).value))"
          >
            <option :value="1">{{ t.read.bookView1 }}</option>
            <option :value="2">{{ t.read.nPagesOption(2) }}</option>
            <option :value="4">{{ t.read.nPagesOption(4) }}</option>
            <option :value="5">{{ t.read.nPagesOption(5) }}</option>
          </select>
        </div>
      </section>

      <!-- Expandable Drawer: Audio & Voice Follow -->
      <section v-if="activeDrawer === 'audio'" class="card-muted stack">
        <div class="segmented" role="tablist" :aria-label="t.read.readingModeAria">
          <button
            type="button"
            role="tab"
            class="seg-btn"
            :class="{ 'seg-btn--active': plan.readingMode === 'calm' }"
            :aria-selected="plan.readingMode === 'calm'"
            @click="setMode('calm')"
          >
            {{ t.read.calmRead }}
          </button>
          <button
            type="button"
            role="tab"
            class="seg-btn"
            :class="{ 'seg-btn--active': plan.readingMode === 'listen' }"
            :aria-selected="plan.readingMode === 'listen'"
            @click="setMode('listen')"
          >
            {{ t.read.listenAlong }}
          </button>
          <button
            type="button"
            role="tab"
            class="seg-btn"
            :class="{ 'seg-btn--active': plan.readingMode === 'voice' }"
            :aria-selected="plan.readingMode === 'voice'"
            @click="setMode('voice')"
          >
            {{ t.read.voiceFollow }}
          </button>
        </div>

        <div v-if="plan.readingMode === 'listen'" class="row-between">
          <div class="row">
            <button type="button" class="btn btn-primary btn-sm" @click="toggleListen(0)">
              {{ isPlaying ? t.read.stopAudio : t.read.playPage }}
            </button>
            <select
              :aria-label="t.read.selectQariAria"
              class="select"
              :value="plan.reciterId"
              @change="updatePlan({ reciterId: ($event.target as HTMLSelectElement).value })"
            >
              <option v-for="r in RECITERS" :key="r.id" :value="r.id">
                {{ r.name }}
              </option>
            </select>
            <select
              :aria-label="t.read.playbackSpeedAria"
              class="select"
              :value="playbackRate"
              @change="playbackRate = Number(($event.target as HTMLSelectElement).value)"
            >
              <option :value="0.85">0.85x</option>
              <option :value="1">1.0x</option>
              <option :value="1.15">1.15x</option>
            </select>
          </div>
          <span class="muted">
            {{ audioError || (currentVerseKey ? t.read.recitingAyah(currentVerseKey) : t.read.tapAyahHint) }}
          </span>
        </div>

        <div v-else-if="plan.readingMode === 'voice'" class="row">
          <button type="button" class="btn btn-primary btn-sm" @click="toggleVoice">
            {{ isListening ? t.read.pauseVoice : t.read.startVoice }}
          </button>
          <span class="muted">{{ micError || voiceStatus }}</span>
        </div>

        <p v-else class="muted" style="font-size: var(--text-xs);">
          {{ t.read.calmHint }}
        </p>
      </section>

      <!-- Expandable Drawer: Mushaf Style, Script & Font -->
      <section v-if="activeDrawer === 'style'" class="card-muted stack">
        <div class="row-between">
          <div class="field-group">
            <span class="field-label">{{ t.read.scriptLabel }}</span>
            <div class="segmented">
              <button
                type="button"
                class="seg-btn"
                :class="{ 'seg-btn--active': plan.script === 'uthmani' }"
                @click="setScript('uthmani')"
              >
                {{ t.read.uthmaniMadani }}
              </button>
              <button
                type="button"
                class="seg-btn"
                :class="{ 'seg-btn--active': plan.script === 'indopak' }"
                @click="setScript('indopak')"
              >
                {{ t.read.indopak }}
              </button>
            </div>
          </div>

          <div class="field-group">
            <label class="field-label" for="mushaf-font">{{ t.read.fontLabel }}</label>
            <select
              id="mushaf-font"
              class="select"
              :value="plan.mushafFont"
              @change="updatePlan({ mushafFont: ($event.target as HTMLSelectElement).value as MushafFont })"
            >
              <option v-for="fId in MUSHAF_FONT_IDS" :key="fId" :value="fId">
                {{ t.read.fonts[fId] }}
              </option>
            </select>
          </div>
        </div>

        <div class="field-group">
          <span class="field-label">{{ t.read.mushafLookLabel }}</span>
          <div class="row">
            <button
              v-for="styleId in MUSHAF_STYLE_IDS"
              :key="styleId"
              type="button"
              class="btn btn-sm"
              :class="{ 'btn-primary': plan.mushafStyle === styleId }"
              @click="setMushafStyle(styleId)"
            >
              {{ t.read.styles[styleId] }}
            </button>
          </div>
        </div>
      </section>

      <p v-if="completionNotice" class="badge badge-ok" style="align-self: center;">{{ completionNotice }}</p>
    </div>

    <!-- Loading / Error -->
    <section v-if="loading" class="mushaf-leaf">
      <div class="mushaf-leaf-inner">
        <p class="muted" style="text-align: center;">{{ t.read.openingPage }}</p>
      </div>
    </section>

    <section v-else-if="error" class="mushaf-leaf">
      <div class="mushaf-leaf-inner stack" style="align-items: center;">
        <p>{{ error }}</p>
        <button type="button" class="btn btn-sm" @click="loadCurrentSlice">{{ t.read.retry }}</button>
      </div>
    </section>

    <!-- Authentic Printed Mushaf Pages -->
    <section v-else class="stack-lg">
      <article
        v-for="group in pageGroups"
        :key="group.page"
        class="mushaf-leaf"
        :class="[mushafSheetClass, { 'mushaf-leaf--opening': group.page <= 2 }]"
      >
        <div class="mushaf-leaf-inner">
          <!-- Traditional Mushaf Running Header (RTL: Juz on right, Surah on left) -->
          <header class="mushaf-leaf-header">
            <span>الجزء {{ toArabicDigits(group.juz) }}</span>
            <span>{{ pageHeaderSurah(group) }}</span>
          </header>

          <!-- Justified Continuous Mushaf Text -->
          <div
            class="mushaf-body"
            :class="mushafFontClass"
            :style="{ fontSize: `${plan.arabicFontRem}rem` }"
          >
            <template v-for="verse in group.verses" :key="verse.k">
              <div v-if="verse.a === 1" class="mushaf-surah-cartouche">
                <span class="mushaf-ornament" aria-hidden="true">❖</span>
                <span>سورة {{ getChapter(verse.s)?.nameArabic }}</span>
                <span class="mushaf-ornament" aria-hidden="true">❖</span>
              </div>
              <div
                v-if="verse.a === 1 && getChapter(verse.s)?.bismillahPre"
                class="mushaf-bismillah"
                :class="mushafFontClass"
                dir="rtl"
              >
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </div>
              <span
                class="mushaf-ayah"
                :class="{ 'mushaf-ayah--active': activeHighlightKey === verse.k }"
              >
                <template v-if="verse.w && verse.w.length">
                  <button
                    v-for="(tuple, idx) in verse.w"
                    :key="`${verse.k}-${idx}`"
                    type="button"
                    class="mushaf-word"
                    :class="{
                      'mushaf-word--selected':
                        selectedWord?.verseKey === verse.k && selectedWord?.position === idx + 1,
                    }"
                    @click="onWordTap(verse, idx, tuple)"
                  >
                    {{ wordDisplayText(tuple) }}
                  </button>
                </template>
                <template v-else>
                  {{ plan.script === 'indopak' && verse.ti ? verse.ti : verse.t }}
                </template>
                <button
                  type="button"
                  class="mushaf-ayah-end"
                  :aria-label="`Play from ayah ${verse.k}`"
                  title="Play Qari audio from this ayah"
                  @click="playFromAyah(verse)"
                >
                  {{ toArabicDigits(verse.a) }}
                </button>
              </span>
            </template>
          </div>

          <!-- Du'a Khatm al-Qur'an immediately after Surah An-Nas (Page 604) -->
          <section
            v-if="group.page === TOTAL_MUSHAF_PAGES"
            id="dua-khatam"
            class="card-hill stack"
            style="margin-top: var(--space-lg);"
          >
            <div class="row-between">
              <h2>{{ isMl ? KHATAM_DUA_ML.title : KHATAM_DUA.title }}</h2>
              <div class="row">
                <button
                  v-if="hasDhikrAudio('khatam-dua')"
                  type="button"
                  class="btn btn-sm"
                  :class="{ 'btn-primary': dhikrPlayingId === 'khatam-dua' }"
                  @click="toggleDhikrAudio('khatam-dua')"
                >
                  {{ dhikrPlayingId === 'khatam-dua' ? t.read.stop : t.read.listen }}
                </button>
                <span class="badge badge-card">{{ t.read.afterAnNas }}</span>
              </div>
            </div>
            <p class="arabic-text arabic-text--compact" :class="mushafFontClass">
              {{ KHATAM_DUA.arabic }}
            </p>
            <p v-if="!isMl" class="muted">{{ KHATAM_DUA.transliteration }}</p>
            <p>{{ isMl ? KHATAM_DUA_ML.translation : KHATAM_DUA.translation }}</p>
          </section>

          <!-- Traditional Mushaf Page Number Footer -->
          <footer class="mushaf-leaf-footer">
            <span class="mushaf-page-num">{{ toArabicDigits(group.page) }}</span>
          </footer>
        </div>
      </article>
    </section>

    <!-- Sticky Tap-a-Word Pronunciation & Meaning Card -->
    <aside v-if="selectedWord" class="word-inspector stack" aria-live="polite">
      <div class="row-between">
        <div class="row" style="gap: var(--space-md);">
          <span
            class="arabic-text arabic-text--compact"
            :class="mushafFontClass"
            style="line-height: 1.4;"
          >
            {{ plan.script === 'indopak' ? selectedWord.indopak : selectedWord.uthmani }}
          </span>
          <div class="stack" style="gap: var(--space-3xs);">
            <strong>{{ selectedWord.meaning }}</strong>
            <span class="muted">
              <template v-if="selectedWord.transliteration">{{ selectedWord.transliteration }} </template>
              <span class="num">({{ getChapter(selectedWord.surah)?.nameSimple }} {{ selectedWord.verseKey }})</span>
            </span>
          </div>
        </div>

        <div class="row">
          <button
            type="button"
            class="btn btn-primary btn-sm"
            :disabled="isPlayingWord"
            @click="replaySelectedWord"
          >
            {{ isPlayingWord ? t.read.playingWord : t.read.pronounce }}
          </button>
          <button type="button" class="btn btn-sm" @click="selectedWord = null">
            {{ t.read.close }}
          </button>
        </div>
      </div>
      <p v-if="audioError" class="muted">{{ audioError }}</p>
    </aside>

    <!-- Page Turn & Completion Bar -->
    <div class="mushaf-toolbar">
      <section class="mushaf-strip">
        <button
          type="button"
          class="btn btn-sm"
          :disabled="startPage <= 1"
          @click="goToPage(Math.max(1, startPage - pageCount), pageCount)"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
          <span>{{ t.read.previous }}</span>
        </button>

        <button type="button" class="btn btn-primary btn-sm" @click="markPortionAndContinue">
          {{ t.read.markRead(localizedPagesLabel) }}
        </button>

        <button
          type="button"
          class="btn btn-sm"
          :disabled="endPage >= TOTAL_MUSHAF_PAGES"
          @click="goToPage(Math.min(TOTAL_MUSHAF_PAGES, endPage + 1), pageCount)"
        >
          <span>{{ t.read.nextPage }}</span>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </section>
    </div>
  </div>
</template>
