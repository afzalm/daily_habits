import { ref, onBeforeUnmount } from 'vue'
import type { CompactVerse } from '~/types/khatam'

export interface ReciterOption {
  id: string
  name: string
  style: string
}

export const RECITERS: ReciterOption[] = [
  { id: 'Husary_128kbps', name: 'Mahmoud Khalil Al-Husary', style: 'Measured & Clear' },
  { id: 'Minshawy_Murattal_128kbps', name: 'Muhammad Siddiq Al-Minshawi', style: 'Murattal' },
  { id: 'Alafasy_128kbps', name: 'Mishary Rashid Alafasy', style: 'Murattal' },
]

const AUDIO_CACHE_NAME = 'khatam-qari-audio-v1'
const WARMUP_SECONDS = 3
const WORD_WARMUP_MS = 350

export function buildAyahAudioUrl(reciterId: string, surah: number, ayah: number): string {
  const s = String(surah).padStart(3, '0')
  const a = String(ayah).padStart(3, '0')
  return `https://everyayah.com/data/${reciterId}/${s}${a}.mp3`
}

export function buildWordAudioUrl(surah: number, ayah: number, position: number): string {
  const s = String(surah).padStart(3, '0')
  const a = String(ayah).padStart(3, '0')
  const p = String(position).padStart(3, '0')
  return `https://audio.qurancdn.com/wbw/${s}_${a}_${p}.mp3`
}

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

export function useQariAudio() {
  const isPlaying = ref(false)
  const isPreparing = ref(false)
  const prepareSeconds = ref(0)
  const isPlayingWord = ref(false)
  const currentVerseKey = ref<string | null>(null)
  const audioError = ref<string | null>(null)
  const playbackRate = ref(1)

  let audioEl: HTMLAudioElement | null = null
  let wordAudioEl: HTMLAudioElement | null = null
  let cancelled = false
  let wordCancelled = false

  function stop() {
    cancelled = true
    isPreparing.value = false
    prepareSeconds.value = 0
    if (audioEl) {
      audioEl.pause()
      audioEl.src = ''
      audioEl = null
    }
    isPlaying.value = false
    currentVerseKey.value = null
  }

  function stopWord() {
    wordCancelled = true
    if (wordAudioEl) {
      wordAudioEl.pause()
      wordAudioEl.src = ''
      wordAudioEl = null
    }
    isPlayingWord.value = false
  }

  function waitWarmupSeconds(seconds = WARMUP_SECONDS): Promise<boolean> {
    return new Promise((resolve) => {
      isPreparing.value = true
      prepareSeconds.value = seconds
      const timer = setInterval(() => {
        if (cancelled) {
          clearInterval(timer)
          isPreparing.value = false
          prepareSeconds.value = 0
          resolve(false)
          return
        }
        if (prepareSeconds.value > 1) {
          prepareSeconds.value -= 1
        } else {
          clearInterval(timer)
          isPreparing.value = false
          prepareSeconds.value = 0
          resolve(true)
        }
      }, 1000)
    })
  }

  async function resolveAudioSrc(url: string): Promise<string> {
    if (typeof caches !== 'undefined') {
      try {
        const cache = await caches.open(AUDIO_CACHE_NAME)
        const cached = await cache.match(url)
        if (cached) {
          const blob = await cached.blob()
          return URL.createObjectURL(blob)
        }
      } catch {
        // Fallback to network
      }
    }
    return url
  }

  function playUrl(src: string, rate: number, warmup = false): Promise<void> {
    return new Promise(async (resolve, reject) => {
      if (cancelled) {
        resolve()
        return
      }
      const el = new Audio(src)
      el.preload = 'auto'
      el.playbackRate = rate
      audioEl = el
      el.onended = () => {
        if (src.startsWith('blob:')) URL.revokeObjectURL(src)
        resolve()
      }
      el.onerror = () => {
        if (src.startsWith('blob:')) URL.revokeObjectURL(src)
        reject(new Error('Could not play Qari audio. Check your connection or try another reciter.'))
      }
      el.load()

      if (warmup) {
        const [ok] = await Promise.all([waitWarmupSeconds(WARMUP_SECONDS), waitForAudioReady(el)])
        if (!ok || cancelled) {
          if (src.startsWith('blob:')) URL.revokeObjectURL(src)
          resolve()
          return
        }
      } else {
        await waitForAudioReady(el)
        if (cancelled) {
          if (src.startsWith('blob:')) URL.revokeObjectURL(src)
          resolve()
          return
        }
      }

      el.currentTime = 0
      el.play().catch(reject)
    })
  }

  async function playVerses(reciterId: string, verses: CompactVerse[], startIndex = 0) {
    stop()
    stopWord()
    if (!verses.length) return
    cancelled = false
    audioError.value = null
    isPlaying.value = true

    try {
      let isFirst = true
      for (let i = startIndex; i < verses.length; i++) {
        if (cancelled) break
        const v = verses[i]!
        currentVerseKey.value = v.k
        const url = buildAyahAudioUrl(reciterId, v.s, v.a)
        const src = await resolveAudioSrc(url)
        await playUrl(src, playbackRate.value, isFirst)
        isFirst = false
      }
    } catch (err) {
      if (!cancelled) {
        audioError.value = err instanceof Error ? err.message : 'Audio playback error'
      }
    } finally {
      if (!cancelled) {
        isPlaying.value = false
        currentVerseKey.value = null
      }
    }
  }

  async function playWordAudio(surah: number, ayah: number, position: number) {
    stopWord()
    wordCancelled = false
    audioError.value = null
    const url = buildWordAudioUrl(surah, ayah, position)
    isPlayingWord.value = true
    try {
      let src = url
      if (typeof caches !== 'undefined') {
        try {
          const cache = await caches.open(AUDIO_CACHE_NAME)
          const cached = await cache.match(url)
          if (cached) {
            src = URL.createObjectURL(await cached.blob())
          } else {
            const res = await fetch(url)
            if (res.ok) {
              await cache.put(url, res.clone())
              src = URL.createObjectURL(await res.blob())
            }
          }
        } catch {
          src = url
        }
      }
      if (wordCancelled) {
        if (src.startsWith('blob:')) URL.revokeObjectURL(src)
        return
      }
      const el = new Audio(src)
      el.preload = 'auto'
      wordAudioEl = el
      el.onended = () => {
        if (src.startsWith('blob:')) URL.revokeObjectURL(src)
        isPlayingWord.value = false
      }
      el.onerror = () => {
        if (src.startsWith('blob:')) URL.revokeObjectURL(src)
        isPlayingWord.value = false
        audioError.value = 'Could not load word pronunciation audio.'
      }
      el.load()
      await Promise.all([waitForAudioReady(el), sleep(WORD_WARMUP_MS)])
      if (wordCancelled) {
        if (src.startsWith('blob:')) URL.revokeObjectURL(src)
        return
      }
      el.currentTime = 0
      await el.play()
    } catch {
      if (!wordCancelled) {
        isPlayingWord.value = false
        audioError.value = 'Could not play word pronunciation audio.'
      }
    }
  }

  onBeforeUnmount(() => {
    stop()
    stopWord()
  })

  return {
    isPlaying,
    isPreparing,
    prepareSeconds,
    isPlayingWord,
    currentVerseKey,
    audioError,
    playbackRate,
    playVerses,
    playWordAudio,
    stop,
    stopWord,
  }
}
