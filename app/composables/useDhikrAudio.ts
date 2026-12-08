import { ref, onMounted } from 'vue'
import { ADHKAR_ITEMS, KHATAM_DUA } from '~/data/adhkar'
import type { DhikrCategory, DhikrItem } from '~/types/khatam'

export interface DhikrAudioEntry {
  src: string
  source: 'human-hisn' | 'human-qari' | 'chirp3hd'
  label: string
}

export interface PlayAllCheckpoint {
  category: DhikrCategory
  itemId: string
  itemTitle: string
  repeat: number
  target: number
}

type DhikrManifest = Record<string, DhikrAudioEntry>

let manifestCache: DhikrManifest | null = null
const WARMUP_MS = 1000
const GAP_BETWEEN_REPEATS_MS = 350
const GAP_BETWEEN_ITEMS_MS = 700

// Module-level singleton state so playback continues across page navigation
const manifest = ref<DhikrManifest>(manifestCache || {})
const playingId = ref<string | null>(null)
const playingTitle = ref<string>('')
const playingCategory = ref<DhikrCategory | null>(null)
const isPlayingAll = ref(false)
const currentRepeat = ref(0)
const currentTarget = ref(0)
const checkpoint = ref<PlayAllCheckpoint | null>(null)
const audioError = ref<string | null>(null)

let audioEl: HTMLAudioElement | null = null
let cancelled = false
let manifestLoading = false

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function waitForAudioReady(el: HTMLAudioElement): Promise<void> {
  if (el.readyState >= 3) return Promise.resolve()
  return new Promise((resolve) => {
    let settled = false
    const done = () => {
      if (settled) return
      settled = true
      el.removeEventListener('canplay', done)
      el.removeEventListener('canplaythrough', done)
      el.removeEventListener('error', done)
      resolve()
    }
    el.addEventListener('canplay', done, { once: true })
    el.addEventListener('canplaythrough', done, { once: true })
    el.addEventListener('error', done, { once: true })
    setTimeout(done, 4500)
  })
}

function resolveItemMeta(id: string): { title: string; category: DhikrCategory | null } {
  if (id === 'khatam-dua') {
    return { title: KHATAM_DUA.title, category: null }
  }
  const found = ADHKAR_ITEMS.find((i) => i.id === id)
  return {
    title: found?.title || 'Adhkār',
    category: found?.category || null,
  }
}

export function useDhikrAudio() {
  async function ensureManifest() {
    if (manifestCache) {
      manifest.value = manifestCache
      return
    }
    if (manifestLoading) return
    manifestLoading = true
    try {
      const res = await fetch('/audio/dhikr/manifest.json', { cache: 'no-store' })
      if (!res.ok) return
      manifestCache = (await res.json()) as DhikrManifest
      manifest.value = manifestCache
    } catch {
      // Manifest not generated yet; fail silently
    } finally {
      manifestLoading = false
    }
  }

  function stop(_preserveCheckpoint = false) {
    cancelled = true
    if (audioEl) {
      audioEl.pause()
      audioEl.src = ''
      audioEl = null
    }
    playingId.value = null
    playingTitle.value = ''
    playingCategory.value = null
    isPlayingAll.value = false
    currentRepeat.value = 0
    currentTarget.value = 0
  }

  function clearCheckpoint() {
    checkpoint.value = null
  }

  function hasAudio(id: string): boolean {
    return Boolean(manifest.value[id]?.src)
  }

  function getEntry(id: string): DhikrAudioEntry | undefined {
    return manifest.value[id]
  }

  function playClipOnce(src: string, warmup: boolean): Promise<void> {
    return new Promise(async (resolve, reject) => {
      if (cancelled) {
        resolve()
        return
      }
      const el = new Audio(`${src}?v=3`)
      el.preload = 'auto'
      audioEl = el
      el.onended = () => resolve()
      el.onerror = () => reject(new Error('Could not play audio clip.'))

      try {
        el.load()
        if (warmup) {
          await Promise.all([waitForAudioReady(el), sleep(WARMUP_MS)])
        } else {
          await waitForAudioReady(el)
        }
        if (cancelled) {
          resolve()
          return
        }
        el.currentTime = 0
        await el.play()
      } catch (err) {
        reject(err)
      }
    })
  }

  async function togglePlay(id: string) {
    if (playingId.value === id && !isPlayingAll.value) {
      stop(true)
      return
    }
    stop(true)
    cancelled = false
    audioError.value = null
    const entry = manifest.value[id]
    if (!entry?.src) return

    const meta = resolveItemMeta(id)
    playingId.value = id
    playingTitle.value = meta.title
    playingCategory.value = meta.category
    try {
      await playClipOnce(entry.src, true)
    } catch {
      if (!cancelled) {
        audioError.value = 'Could not play audio clip.'
      }
    } finally {
      if (!cancelled && playingId.value === id) {
        playingId.value = null
        playingTitle.value = ''
        playingCategory.value = null
      }
    }
  }

  async function playAll(
    items: DhikrItem[],
    onRepeatComplete?: (item: DhikrItem) => void,
    resumeFrom?: PlayAllCheckpoint | null
  ) {
    if (isPlayingAll.value) {
      stop(true)
      return
    }
    stop(true)
    const playable = items.filter((i) => hasAudio(i.id))
    if (!playable.length) return

    let startIndex = 0
    let startRepeat = 1
    if (resumeFrom) {
      const idx = playable.findIndex((i) => i.id === resumeFrom.itemId)
      if (idx >= 0) {
        startIndex = idx
        startRepeat = Math.max(1, resumeFrom.repeat)
      }
    }

    cancelled = false
    audioError.value = null
    isPlayingAll.value = true

    try {
      let isFirstClip = true
      for (let i = startIndex; i < playable.length; i++) {
        const item = playable[i]!
        if (cancelled) break
        const entry = manifest.value[item.id]
        if (!entry?.src) continue

        playingId.value = item.id
        playingTitle.value = item.title
        playingCategory.value = item.category
        const repeats = Math.max(1, item.targetCount || 1)
        currentTarget.value = repeats
        const firstRep = i === startIndex ? Math.min(repeats, startRepeat) : 1

        for (let r = firstRep; r <= repeats; r++) {
          if (cancelled) break
          currentRepeat.value = r
          checkpoint.value = {
            category: item.category,
            itemId: item.id,
            itemTitle: item.title,
            repeat: r,
            target: repeats,
          }
          await playClipOnce(entry.src, isFirstClip)
          isFirstClip = false
          if (cancelled) break
          onRepeatComplete?.(item)
          if (r < repeats) {
            checkpoint.value = {
              category: item.category,
              itemId: item.id,
              itemTitle: item.title,
              repeat: r + 1,
              target: repeats,
            }
            await sleep(GAP_BETWEEN_REPEATS_MS)
          }
        }

        if (!cancelled) {
          const nextItem = playable[i + 1]
          if (nextItem) {
            checkpoint.value = {
              category: nextItem.category,
              itemId: nextItem.id,
              itemTitle: nextItem.title,
              repeat: 1,
              target: Math.max(1, nextItem.targetCount || 1),
            }
          }
          await sleep(GAP_BETWEEN_ITEMS_MS)
        }
      }

      if (!cancelled) {
        checkpoint.value = null
      }
    } catch {
      if (!cancelled) {
        audioError.value = 'Playback interrupted.'
      }
    } finally {
      if (!cancelled) {
        playingId.value = null
        playingTitle.value = ''
        playingCategory.value = null
        isPlayingAll.value = false
        currentRepeat.value = 0
        currentTarget.value = 0
      }
    }
  }

  onMounted(ensureManifest)

  return {
    manifest,
    playingId,
    playingTitle,
    playingCategory,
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
    stop,
  }
}
