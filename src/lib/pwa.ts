// ---------------------------------------------------------------------------
// MRK MediFlow — PWA helpers: service-worker registration + install prompt.
// ---------------------------------------------------------------------------

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent
  }
}

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
  prompt: () => Promise<void>
}

export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    if (import.meta.env.DEV) console.warn('[PWA] Service workers are not supported.')
    return
  }
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        console.log('[PWA] Service worker registered. Scope:', reg.scope)
        // Skip waiting so an updated worker activates without a reload.
        reg.addEventListener('updatefound', () => {
          const worker = reg.installing
          if (!worker) return
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              worker.postMessage({ type: 'SKIP_WAITING' })
            }
          })
        })
      })
      .catch((err) => console.error('[PWA] Service worker registration failed:', err))
  })
}

export function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true
  )
}
