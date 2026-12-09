<script setup lang="ts">
import { onMounted, watch, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useKhatamStore } from '~/composables/useKhatamStore'
import { usePrayerAndHijri } from '~/composables/usePrayerAndHijri'
import { useQuranBundle } from '~/composables/useQuranBundle'
import { usePwaInstall } from '~/composables/usePwaInstall'
import { useDhikrAudio } from '~/composables/useDhikrAudio'
import { useQariAudio } from '~/composables/useQariAudio'
import { useAnalytics } from '~/composables/useAnalytics'

const route = useRoute()
const { plan, toggleTheme } = useKhatamStore()
const { hijri, nextPrayer } = usePrayerAndHijri()
const { ensureIndexLoaded } = useQuranBundle()
const { canPromptNative, isIos, showInstallBanner, showManualSteps, installApp, dismissBanner } = usePwaInstall()
const { playingId: dhikrPlayingId } = useDhikrAudio()
const { isPlaying: qariIsPlaying } = useQariAudio()
const { trackEvent, trackPageView } = useAnalytics()

const hasActiveAudio = computed(() => Boolean(dhikrPlayingId.value || qariIsPlaying.value))

onMounted(() => {
  ensureIndexLoaded()
  trackPageView(route.fullPath)
})

watch(
  () => route.fullPath,
  (path) => {
    trackPageView(path)
  }
)

function onToggleTheme() {
  toggleTheme()
  trackEvent('theme_toggled', { theme: plan.value.theme })
}
</script>

<template>
  <div class="app-shell" :class="{ 'app-shell--with-audio': hasActiveAudio }">
    <NuxtPwaManifest />
    <header class="topbar">
      <div class="topbar-top">
        <NuxtLink to="/" class="topbar-brand">
          <span class="topbar-brand-mark" aria-hidden="true">خ</span>
          <span>Quran Daily</span>
        </NuxtLink>

        <div class="topbar-context">
          <span class="badge topbar-hijri">{{ hijri.formatted }}</span>
          <span class="badge badge-accent">
            {{ nextPrayer.label }} in {{ nextPrayer.countdown }}
          </span>
          <button
            v-if="canPromptNative"
            type="button"
            class="btn btn-primary btn-sm"
            @click="installApp"
          >
            Install App
          </button>
          <button
            type="button"
            class="btn btn-sm"
            :aria-label="plan.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'"
            :title="plan.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'"
            @click="onToggleTheme"
          >
            <!-- Moon icon when light (switch to dark) -->
            <svg
              v-if="plan.theme === 'light'"
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
            <!-- Sun icon when dark (switch to light) -->
            <svg
              v-else
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
          </button>
        </div>
      </div>

      <nav class="topbar-nav" aria-label="Primary">
        <div class="topbar-nav-group">
          <NuxtLink to="/" class="nav-link" exact-active-class="router-link-active">Today</NuxtLink>
          <NuxtLink to="/read" class="nav-link">Read Mushaf</NuxtLink>
          <NuxtLink to="/dhikr" class="nav-link">Daily Dhikr</NuxtLink>
        </div>
        <div class="topbar-nav-group topbar-nav-group--right">
          <NuxtLink to="/plan" class="nav-link">Khatam Plan</NuxtLink>
          <NuxtLink to="/prayer" class="nav-link">Prayer &amp; Fasting</NuxtLink>
        </div>
      </nav>
    </header>

    <!-- 3-Second Delayed PWA Install Overlay Modal -->
    <div
      v-if="showInstallBanner"
      class="pwa-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-title"
      @click.self="dismissBanner"
    >
      <div class="pwa-modal-card stack">
        <button
          type="button"
          class="pwa-modal-close"
          aria-label="Close install prompt"
          @click="dismissBanner"
        >
          ×
        </button>

        <div class="stack" style="gap: var(--space-xs); padding-right: var(--space-xl);">
          <h2 id="pwa-install-title" style="font-size: var(--text-title);">Install Quran Daily</h2>
          <p class="muted">
            Add to your home screen for full-screen offline Mushaf reading, Adhkār audio, and prayer times.
          </p>
        </div>

        <p v-if="showManualSteps" class="card-muted" style="font-size: var(--text-sm);">
          <template v-if="isIos">
            Tap the <strong>Share (⎋)</strong> button at the bottom of Safari, then select <strong>Add to Home Screen</strong>.
          </template>
          <template v-else>
            Open your browser menu (<strong>⋮</strong>) and tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.
          </template>
        </p>

        <div class="row">
          <button type="button" class="btn btn-primary" style="width: 100%;" @click="installApp">
            Install
          </button>
        </div>
      </div>
    </div>

    <main>
      <NuxtPage />
    </main>

    <!-- Persistent Bottom Audio Player (stays active across page switches) -->
    <GlobalAudioBar />

    <!-- Native-feel Mobile Bottom Tab Bar -->
    <nav class="mobile-tabbar" aria-label="Mobile navigation">
      <NuxtLink to="/" class="mobile-tab" exact-active-class="router-link-active">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
        </svg>
        <span>Today</span>
      </NuxtLink>

      <NuxtLink to="/read" class="mobile-tab">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M2 5a2 2 0 0 1 2-2h6a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4a2 2 0 0 1-2-2z" />
          <path d="M22 5a2 2 0 0 0-2-2h-6a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h7a2 2 0 0 0 2-2z" />
        </svg>
        <span>Read</span>
      </NuxtLink>

      <NuxtLink to="/dhikr" class="mobile-tab">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4l2.5 2.5" />
        </svg>
        <span>Dhikr</span>
      </NuxtLink>

      <NuxtLink to="/plan" class="mobile-tab">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h10" />
        </svg>
        <span>Khatam</span>
      </NuxtLink>

      <NuxtLink to="/prayer" class="mobile-tab">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 3a7 7 0 0 0 7 7c0 5-3.5 9-7 11-3.5-2-7-6-7-11a7 7 0 0 0 7-7z" />
        </svg>
        <span>Prayer</span>
      </NuxtLink>
    </nav>
  </div>
</template>
