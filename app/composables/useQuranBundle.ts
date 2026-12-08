import { ref } from 'vue'
import type { ChapterMeta, CompactVerse, JuzMeta, PageIndexEntry } from '~/types/khatam'

let chaptersCache: ChapterMeta[] | null = null
let juzsCache: JuzMeta[] | null = null
let pagesIndexCache: PageIndexEntry[] | null = null
const juzVersesCache = new Map<number, CompactVerse[]>()

export interface MushafPageGroup {
  page: number
  juz: number
  hizb: number
  verses: CompactVerse[]
}

export function useQuranBundle() {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const chapters = ref<ChapterMeta[]>(chaptersCache || [])
  const juzs = ref<JuzMeta[]>(juzsCache || [])
  const pagesIndex = ref<PageIndexEntry[]>(pagesIndexCache || [])

  async function ensureIndexLoaded() {
    if (chaptersCache && juzsCache && pagesIndexCache) {
      chapters.value = chaptersCache
      juzs.value = juzsCache
      pagesIndex.value = pagesIndexCache
      return
    }
    loading.value = true
    error.value = null
    try {
      const [cRes, jRes, pRes] = await Promise.all([
        fetch('/data/quran/chapters.json'),
        fetch('/data/quran/juzs.json'),
        fetch('/data/quran/pages-index.json'),
      ])
      if (!cRes.ok || !jRes.ok || !pRes.ok) {
        throw new Error('Could not load local Quran index')
      }
      chaptersCache = (await cRes.json()) as ChapterMeta[]
      juzsCache = (await jRes.json()) as JuzMeta[]
      pagesIndexCache = (await pRes.json()) as PageIndexEntry[]

      chapters.value = chaptersCache
      juzs.value = juzsCache
      pagesIndex.value = pagesIndexCache
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load local Quran index'
    } finally {
      loading.value = false
    }
  }

  async function loadJuz(juzNumber: number): Promise<CompactVerse[]> {
    const safeJuz = Math.min(30, Math.max(1, juzNumber))
    if (juzVersesCache.has(safeJuz)) {
      return juzVersesCache.get(safeJuz)!
    }
    const res = await fetch(`/data/quran/juz-${safeJuz}.json`)
    if (!res.ok) {
      throw new Error(`Could not load local Juz ${safeJuz}`)
    }
    const data = (await res.json()) as CompactVerse[]
    juzVersesCache.set(safeJuz, data)
    return data
  }

  async function loadPageRange(fromPage: number, toPage: number): Promise<MushafPageGroup[]> {
    await ensureIndexLoaded()
    const start = Math.min(604, Math.max(1, fromPage))
    const end = Math.min(604, Math.max(start, toPage))

    loading.value = true
    error.value = null
    try {
      const neededJuzs = new Set<number>()
      for (const entry of pagesIndex.value) {
        if (entry.p >= start && entry.p <= end) {
          neededJuzs.add(entry.j)
          // A page near a juz boundary may span two juz files
          if (entry.j < 30 && entry.p + 1 <= 604) {
            const nextEntry = pagesIndex.value[entry.p]
            if (nextEntry && nextEntry.j !== entry.j) {
              neededJuzs.add(nextEntry.j)
            }
          }
        }
      }
      if (neededJuzs.size === 0) neededJuzs.add(1)

      const loadedArrays = await Promise.all(Array.from(neededJuzs).map((j) => loadJuz(j)))
      const merged = loadedArrays
        .flat()
        .filter((v) => v.p >= start && v.p <= end)
        .sort((a, b) => a.id - b.id)

      const groupsMap = new Map<number, MushafPageGroup>()
      for (const v of merged) {
        let group = groupsMap.get(v.p)
        if (!group) {
          group = { page: v.p, juz: v.j, hizb: v.h, verses: [] }
          groupsMap.set(v.p, group)
        }
        group.verses.push(v)
      }
      return Array.from(groupsMap.values()).sort((a, b) => a.page - b.page)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load Mushaf pages'
      return []
    } finally {
      loading.value = false
    }
  }

  function getChapter(surahId: number): ChapterMeta | undefined {
    return chapters.value.find((c) => c.id === surahId)
  }

  function getPageMeta(page: number): PageIndexEntry | undefined {
    const safe = Math.min(604, Math.max(1, page))
    return pagesIndex.value[safe - 1]
  }

  function describeRange(fromPage: number, toPage: number): {
    juzLabel: string
    rangeLabel: string
    pagesLabel: string
  } {
    const start = Math.min(604, Math.max(1, fromPage))
    const end = Math.min(604, Math.max(start, toPage))
    const first = getPageMeta(start)
    const last = getPageMeta(end)
    if (!first || !last) {
      return {
        juzLabel: 'Juz 1',
        rangeLabel: 'Al-Fatihah 1 – Al-Baqarah',
        pagesLabel: start === end ? `Page ${start}` : `Pages ${start}–${end}`,
      }
    }
    const startSurah = getChapter(first.s)?.nameSimple || `Surah ${first.s}`
    const endSurah = getChapter(last.eS)?.nameSimple || `Surah ${last.eS}`
    const juzLabel = first.j === last.j ? `Juz ${first.j}` : `Juz ${first.j}–${last.j}`
    const rangeLabel = `${startSurah} ${first.a} – ${endSurah} ${last.eA}`
    const pagesLabel = start === end ? `Page ${start}` : `Pages ${start}–${end}`
    return { juzLabel, rangeLabel, pagesLabel }
  }

  return {
    loading,
    error,
    chapters,
    juzs,
    pagesIndex,
    ensureIndexLoaded,
    loadPageRange,
    getChapter,
    getPageMeta,
    describeRange,
  }
}
