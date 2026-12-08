export function useAnalytics() {
  function trackEvent(eventName: string, params?: Record<string, string | number | boolean>) {
    if (typeof window === 'undefined') return
    const gtag = (window as any).gtag
    if (typeof gtag === 'function') {
      gtag('event', eventName, params || {})
    }
  }

  function trackPageView(path: string, title?: string) {
    if (typeof window === 'undefined') return
    const gtag = (window as any).gtag
    if (typeof gtag === 'function') {
      gtag('event', 'page_view', {
        page_path: path,
        page_title: title || document.title,
      })
    }
  }

  return {
    trackEvent,
    trackPageView,
  }
}
