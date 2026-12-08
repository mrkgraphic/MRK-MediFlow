import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './App'
import { AppProvider } from './data/store'
import { ToastProvider } from './components/ui/Toast'
import { registerServiceWorker } from './lib/pwa'

// Register the offline PWA service worker in production builds only.
// In development Vite HMR is used and a service worker would cache stale files.
if (import.meta.env.PROD) {
  registerServiceWorker()
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </AppProvider>
  </StrictMode>,
)
