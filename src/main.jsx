import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { PrefsProvider } from '@/lib/prefs'

ReactDOM.createRoot(document.getElementById('root')).render(
  <PrefsProvider>
    <App />
  </PrefsProvider>
)

// Guarda los archivos de la app para usarla sin internet.
if ('serviceWorker' in navigator && /^https?:/.test(location.protocol) && import.meta.env.PROD) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
