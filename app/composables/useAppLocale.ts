import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { EN_STRINGS, ML_STRINGS, type AppStrings } from '~/data/i18n.ml'

export type AppLocale = 'en' | 'ml'

export function useAppLocale() {
  const route = useRoute()

  const isMl = computed(() => route.path === '/ml' || route.path.startsWith('/ml/'))
  const locale = computed<AppLocale>(() => (isMl.value ? 'ml' : 'en'))
  const t = computed<AppStrings>(() => (isMl.value ? ML_STRINGS : EN_STRINGS))

  function localePath(path: string): string {
    if (!isMl.value) return path
    const [rawPath, hashPart] = path.split('#')
    const [pathname, queryPart] = (rawPath || '/').split('?')
    const normalized = pathname === '/' ? '/ml' : `/ml${pathname?.startsWith('/') ? pathname : `/${pathname}`}`
    const withQuery = queryPart ? `${normalized}?${queryPart}` : normalized
    return hashPart ? `${withQuery}#${hashPart}` : withQuery
  }

  const switchLocalePath = computed(() => {
    const queryStr = new URLSearchParams(
      Object.entries(route.query)
        .filter(([, v]) => v !== undefined && v !== null)
        .map(([k, v]) => [k, Array.isArray(v) ? String(v[0] ?? '') : String(v)])
    ).toString()
    const suffix = queryStr ? `?${queryStr}` : ''
    if (isMl.value) {
      const stripped = route.path.replace(/^\/ml(?=\/|$)/, '') || '/'
      return `${stripped}${suffix}`
    }
    const prefixed = route.path === '/' ? '/ml' : `/ml${route.path}`
    return `${prefixed}${suffix}`
  })

  function canonicalFor(basePath: string, siteUrl: string): { canonical: string; enUrl: string; mlUrl: string } {
    const cleanBase = siteUrl.replace(/\/$/, '')
    const normalized = basePath === '/' ? '/' : basePath
    const enUrl = normalized === '/' ? `${cleanBase}/` : `${cleanBase}${normalized}`
    const mlUrl = normalized === '/' ? `${cleanBase}/ml` : `${cleanBase}/ml${normalized}`
    return {
      canonical: isMl.value ? mlUrl : enUrl,
      enUrl,
      mlUrl,
    }
  }

  return {
    isMl,
    locale,
    t,
    localePath,
    switchLocalePath,
    canonicalFor,
  }
}
