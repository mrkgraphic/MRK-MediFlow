import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'
import { isStandalone } from '../../lib/pwa'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

/**
 * Floating install prompt. Renders nothing unless the browser fires
 * `beforeinstallprompt` (installable) or the app is running on iOS Safari
 * (where we show "Add to Home Screen" instructions instead).
 */
export function InstallPWA() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const [installed, setInstalled] = useState(isStandalone())
  const [isIOS, setIsIOS] = useState(false)
  const [showIOSHint, setShowIOSHint] = useState(false)

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setInstalled(true)
      setDeferred(null)
    }
    const ua = navigator.userAgent
    const ios = /iPad|iPhone|iPod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream
    setIsIOS(ios)

    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const install = async () => {
    if (!deferred) return
    await deferred.prompt()
    const { outcome } = await deferred.userChoice
    if (outcome === 'accepted') {
      setInstalled(true)
      setDeferred(null)
    } else {
      setDeferred(null)
    }
  }

  if (installed) return null

  // iOS: show a small hint explaining Add to Home Screen.
  if (isIOS && !showIOSHint && !dismissed) {
    return (
      <div className="fixed bottom-4 right-4 z-50 flex max-w-xs items-start gap-2 rounded-xl border border-surface-border bg-white p-3 shadow-card-hover animate-fadeIn">
        <div className="flex-1">
          <p className="text-xs font-bold text-ink-900">Install MediFlow</p>
          <p className="mt-1 text-[11px] leading-snug text-ink-500">
            Tap <span className="font-semibold">Share</span> then{' '}
            <span className="font-semibold">Add to Home Screen</span> to install.
          </p>
        </div>
        <button
          onClick={() => setShowIOSHint(true)}
          className="text-ink-300 hover:text-ink-600"
          aria-label="Dismiss"
        >
          <X size={14} />
        </button>
      </div>
    )
  }

  if (!deferred) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex max-w-xs items-center gap-2 rounded-full border border-brand-200 bg-white py-2 pl-3 pr-2 shadow-card-hover animate-fadeIn">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-brand-700">
        <Download size={13} />
      </span>
      <span className="text-xs font-bold text-ink-900">Install MediFlow</span>
      <button
        onClick={install}
        className="rounded-full bg-brand-800 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-brand-700"
      >
        Install
      </button>
      <button
        onClick={() => setDismissed(true)}
        className="ml-0.5 text-ink-300 hover:text-ink-600"
        aria-label="Dismiss"
      >
        <X size={14} />
      </button>
    </div>
  )
}
