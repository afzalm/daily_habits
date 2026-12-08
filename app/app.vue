<script setup lang="ts">
import { onMounted } from 'vue'
import { useKhatamStore } from '~/composables/useKhatamStore'
import { usePrayerAndHijri } from '~/composables/usePrayerAndHijri'
import { useQuranBundle } from '~/composables/useQuranBundle'
import { usePwaInstall } from '~/composables/usePwaInstall'

const { plan, toggleTheme } = useKhatamStore()
const { hijri, nextPrayer } = usePrayerAndHijri()
const { ensureIndexLoaded } = useQuranBundle()
const { canPromptNative, isIosSafari, showInstallBanner, installApp, dismissBanner } = usePwaInstall()

onMounted(() => {
  ensureIndexLoaded()
})
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="topbar-top">
        <NuxtLink to="/" class="topbar-brand">
          <span class="topbar-brand-mark" aria-hidden="true">خ</span>
          <span>Khatam &amp; Wird</span>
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
            @click="toggleTheme"
          >
            {{ plan.theme === 'light' ? 'Dark' : 'Light' }}
          </button>
        </div>
      </div>

      <nav class="topbar-nav" aria-label="Primary">
        <NuxtLink to="/" class="nav-link" exact-active-class="router-link-active">Today</NuxtLink>
        <NuxtLink to="/read" class="nav-link">Read Mushaf</NuxtLink>
        <NuxtLink to="/dhikr" class="nav-link">Daily Dhikr</NuxtLink>
        <NuxtLink to="/plan" class="nav-link">Khatam Plan</NuxtLink>
        <NuxtLink to="/prayer" class="nav-link">Prayer &amp; Fasting</NuxtLink>
      </nav>
    </header>

    <!-- PWA Install Prompt Banner -->
    <aside v-if="showInstallBanner" class="pwa-banner row-between" aria-label="Install app">
      <div class="stack" style="gap: var(--space-3xs);">
        <strong>Install Khatam &amp; Wird on your home screen</strong>
        <p v-if="canPromptNative" class="muted">
          Read the full Mushaf, track your Khatam, and check prayer times offline like a native app.
        </p>
        <p v-else-if="isIosSafari" class="muted">
          Tap the Share button in Safari, then choose Add to Home Screen for full-screen offline access.
        </p>
      </div>
      <div class="row">
        <button v-if="canPromptNative" type="button" class="btn btn-primary btn-sm" @click="installApp">
          Install
        </button>
        <button type="button" class="btn btn-sm" @click="dismissBanner">
          Later
        </button>
      </div>
    </aside>

    <main>
      <NuxtPage />
    </main>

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
