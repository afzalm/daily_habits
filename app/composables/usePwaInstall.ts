import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useAnalytics } from '~/composables/useAnalytics'

const USAGE_KEY = 'khatam:usage:v1'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export interface AppUsageStats {
  installed: boolean
  installedAt: string | null
  installCount: number
  sessionCount: number
  standaloneSessions: number
  lastOpenedAt: string
}

const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null)
const isStandalone = ref(false)
const isMobile = ref(false)
const isIos = ref(false)
const delayElapsed = ref(false)
const dismissedThisVisit = ref(false)
const showManualSteps = ref(false)
const installedJustNow = ref(false)
const usageStats = ref<AppUsageStats>({
  installed: false,
  installedAt: null,
  installCount: 0,
  sessionCount: 0,
  standaloneSessions: 0,
  lastOpenedAt: '',
})
let sessionRecorded = false
let delayTimer: ReturnType<typeof setTimeout> | null = null

function loadUsage(): AppUsageStats {
  if (typeof window === 'undefined') return usageStats.value
  try {
    const raw = localStorage.getItem(USAGE_KEY)
    if (raw) {
      usageStats.value = { ...usageStats.value, ...(JSON.parse(raw) as Partial<AppUsageStats>) }
    }
  } catch {
    // Ignore storage errors
  }
  return usageStats.value
}

function saveUsage(patch: Partial<AppUsageStats>) {
  usageStats.value = { ...usageStats.value, ...patch }
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(USAGE_KEY, JSON.stringify(usageStats.value))
  } catch {
    // Ignore storage errors
  }
}

export function usePwaInstall() {
  const { trackEvent } = useAnalytics()

  function onBeforeInstallPrompt(e: Event) {
    e.preventDefault()
    deferredPrompt.value = e as BeforeInstallPromptEvent
    showManualSteps.value = false
  }

  function onAppInstalled() {
    deferredPrompt.value = null
    isStandalone.value = true
    installedJustNow.value = true
    const current = loadUsage()
    saveUsage({
      installed: true,
      installedAt: current.installedAt || new Date().toISOString(),
      installCount: (current.installCount || 0) + 1,
    })
    trackEvent('pwa_installed', { platform: isIos.value ? 'ios' : isMobile.value ? 'android' : 'desktop' })
  }

  onMounted(() => {
    if (typeof window === 'undefined') return

    // Pick up early beforeinstallprompt captured in <head> before Vue mounted
    if ((window as any).__pwaPrompt && !deferredPrompt.value) {
      deferredPrompt.value = (window as any).__pwaPrompt as BeforeInstallPromptEvent
    }

    const standaloneMatch = window.matchMedia?.('(display-mode: standalone)').matches
    const iosStandalone = Boolean((window.navigator as any).standalone)
    isStandalone.value = Boolean(standaloneMatch || iosStandalone)

    const ua = window.navigator.userAgent || ''
    const isIpadOs = /Macintosh/i.test(ua) && (window.navigator.maxTouchPoints || 0) > 1
    isIos.value = /iPhone|iPad|iPod/i.test(ua) || isIpadOs
    const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false
    isMobile.value = isIos.value || /Android|webOS|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua) || coarsePointer

    if (!sessionRecorded) {
      sessionRecorded = true
      const prev = loadUsage()
      const nowIso = new Date().toISOString()
      const nextStandalone = isStandalone.value ? (prev.standaloneSessions || 0) + 1 : prev.standaloneSessions || 0
      saveUsage({
        installed: prev.installed || isStandalone.value,
        installedAt: prev.installedAt || (isStandalone.value ? nowIso : null),
        sessionCount: (prev.sessionCount || 0) + 1,
        standaloneSessions: nextStandalone,
        lastOpenedAt: nowIso,
      })
    }

    if (!isStandalone.value && !isIos.value && !delayTimer) {
      delayTimer = setTimeout(() => {
        delayElapsed.value = true
        if (!dismissedThisVisit.value && canPromptNative.value) {
          trackEvent('pwa_install_prompt_shown', {
            platform: isMobile.value ? 'android_or_mobile' : 'desktop',
          })
        }
      }, 3000)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onAppInstalled)
  })

  onBeforeUnmount(() => {
    if (typeof window === 'undefined') return
    if (delayTimer) {
      clearTimeout(delayTimer)
      delayTimer = null
    }
    window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.removeEventListener('appinstalled', onAppInstalled)
  })

  const canPromptNative = computed(() => Boolean(deferredPrompt.value) && !isStandalone.value && !isIos.value)

  // Appears 3 seconds after load only when the browser's native 1-click install prompt is ready (never on iOS)
  const showInstallBanner = computed(() => {
    if (isIos.value || isStandalone.value || dismissedThisVisit.value || !delayElapsed.value) return false
    return canPromptNative.value
  })

  async function installApp() {
    trackEvent('pwa_install_clicked', { native_prompt: canPromptNative.value })
    const promptEvent = deferredPrompt.value || ((window as any).__pwaPrompt as BeforeInstallPromptEvent | null)
    if (promptEvent) {
      await promptEvent.prompt()
      const choice = await promptEvent.userChoice
      if (choice.outcome === 'accepted') {
        installedJustNow.value = true
        const current = loadUsage()
        saveUsage({
          installed: true,
          installedAt: current.installedAt || new Date().toISOString(),
          installCount: (current.installCount || 0) + 1,
        })
        trackEvent('pwa_installed', { source: 'native_prompt' })
      }
      deferredPrompt.value = null
      ;(window as any).__pwaPrompt = null
      dismissedThisVisit.value = true
      showManualSteps.value = false
      return
    }
    // Fallback when browser doesn't support native prompt (e.g. iOS Safari)
    showManualSteps.value = true
  }

  function dismissBanner() {
    // Only hides for the current visit so next open prompts again if still not installed
    dismissedThisVisit.value = true
    showManualSteps.value = false
    trackEvent('pwa_install_dismissed')
  }

  return {
    isStandalone,
    isMobile,
    isIos,
    canPromptNative,
    showInstallBanner,
    showManualSteps,
    installedJustNow,
    usageStats,
    installApp,
    dismissBanner,
  }
}
