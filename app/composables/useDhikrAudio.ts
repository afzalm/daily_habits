import { ref, onMounted, onBeforeUnmount } from 'vue'

export interface DhikrAudioEntry {
  src: string
  source: 'human-hisn' | 'human-qari' | 'chirp3hd'
  label: string
}

type DhikrManifest = Record<string, DhikrAudioEntry>

let manifestCache: DhikrManifest | null = null
const WARMUP_MS = 320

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
    setTimeout(done, 3500)
  })
}

export function useDhikrAudio() {
  const manifest = ref<DhikrManifest>(manifestCache || {})
  const playingId = ref<string | null>(null)
  const audioError = ref<string | null>(null)

  let audioEl: HTMLAudioElement | null = null
  let cancelled = false

  async function ensureManifest() {
    if (manifestCache) {
      manifest.value = manifestCache
      return
    }
    try {
      const res = await fetch('/audio/dhikr/manifest.json')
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
  }

  function hasAudio(id: string): boolean {
    return Boolean(manifest.value[id]?.src)
  }

  function getEntry(id: string): DhikrAudioEntry | undefined {
    return manifest.value[id]
  }

  async function togglePlay(id: string) {
    if (playingId.value === id) {
      stop()
      return
    }
    stop()
    cancelled = false
    audioError.value = null
    const entry = manifest.value[id]
    if (!entry?.src) return

    const el = new Audio(entry.src)
    el.preload = 'auto'
    audioEl = el
    playingId.value = id

    el.onended = () => {
      if (playingId.value === id) playingId.value = null
    }
    el.onerror = () => {
      if (playingId.value === id) playingId.value = null
      audioError.value = 'Could not play audio clip.'
    }

    try {
      el.load()
      await Promise.all([waitForAudioReady(el), sleep(WARMUP_MS)])
      if (cancelled || playingId.value !== id) return
      el.currentTime = 0
      await el.play()
    } catch {
      if (!cancelled) {
        playingId.value = null
        audioError.value = 'Playback was blocked by the browser.'
      }
    }
  }

  onMounted(ensureManifest)
  onBeforeUnmount(stop)

  return {
    manifest,
    playingId,
    audioError,
    hasAudio,
    getEntry,
    togglePlay,
    stop,
  }
}
