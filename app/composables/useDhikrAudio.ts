import { ref, onMounted, onBeforeUnmount } from 'vue'
import type { DhikrItem } from '~/types/khatam'

export interface DhikrAudioEntry {
  src: string
  source: 'human-hisn' | 'human-qari' | 'chirp3hd'
  label: string
}

type DhikrManifest = Record<string, DhikrAudioEntry>

let manifestCache: DhikrManifest | null = null
const WARMUP_MS = 1000
const GAP_BETWEEN_REPEATS_MS = 350
const GAP_BETWEEN_ITEMS_MS = 700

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

export function useDhikrAudio() {
  const manifest = ref<DhikrManifest>(manifestCache || {})
  const playingId = ref<string | null>(null)
  const isPlayingAll = ref(false)
  const currentRepeat = ref(0)
  const currentTarget = ref(0)
  const audioError = ref<string | null>(null)

  let audioEl: HTMLAudioElement | null = null
  let cancelled = false

  async function ensureManifest() {
    if (manifestCache) {
      manifest.value = manifestCache
      return
    }
    try {
      const res = await fetch('/audio/dhikr/manifest.json', { cache: 'no-store' })
      if (!res.ok) return
      manifestCache = (await res.json()) as DhikrManifest
      manifest.value = manifestCache
    } catch {
      // Manifest not generated yet; fail silently
    }
  }

  function stop() {
    cancelled = true
    if (audioEl) {
      audioEl.pause()
      audioEl.src = ''
      audioEl = null
    }
    playingId.value = null
    isPlayingAll.value = false
    currentRepeat.value = 0
    currentTarget.value = 0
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
      stop()
      return
    }
    stop()
    cancelled = false
    audioError.value = null
    const entry = manifest.value[id]
    if (!entry?.src) return

    playingId.value = id
    try {
      await playClipOnce(entry.src, true)
    } catch {
      if (!cancelled) {
        audioError.value = 'Could not play audio clip.'
      }
    } finally {
      if (!cancelled && playingId.value === id) {
        playingId.value = null
      }
    }
  }

  async function playAll(
    items: DhikrItem[],
    onRepeatComplete?: (item: DhikrItem) => void
  ) {
    if (isPlayingAll.value) {
      stop()
      return
    }
    stop()
    const playable = items.filter((i) => hasAudio(i.id))
    if (!playable.length) return

    cancelled = false
    audioError.value = null
    isPlayingAll.value = true

    try {
      let isFirstClip = true
      for (const item of playable) {
        if (cancelled) break
        const entry = manifest.value[item.id]
        if (!entry?.src) continue

        playingId.value = item.id
        const repeats = Math.max(1, item.targetCount || 1)
        currentTarget.value = repeats

        for (let r = 1; r <= repeats; r++) {
          if (cancelled) break
          currentRepeat.value = r
          await playClipOnce(entry.src, isFirstClip)
          isFirstClip = false
          if (cancelled) break
          onRepeatComplete?.(item)
          if (r < repeats) {
            await sleep(GAP_BETWEEN_REPEATS_MS)
          }
        }

        if (!cancelled) {
          await sleep(GAP_BETWEEN_ITEMS_MS)
        }
      }
    } catch {
      if (!cancelled) {
        audioError.value = 'Playback interrupted.'
      }
    } finally {
      if (!cancelled) {
        playingId.value = null
        isPlayingAll.value = false
        currentRepeat.value = 0
        currentTarget.value = 0
      }
    }
  }

  onMounted(ensureManifest)
  onBeforeUnmount(stop)

  return {
    manifest,
    playingId,
    isPlayingAll,
    currentRepeat,
    currentTarget,
    audioError,
    hasAudio,
    getEntry,
    togglePlay,
    playAll,
    stop,
  }
}
