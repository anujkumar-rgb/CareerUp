import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { loadCatalog } from '@/data/catalog'
import { errorMessage } from '@/lib/api'

const root = createRoot(document.getElementById('root')!)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => null)
  })
}

// Catalog data comes from MongoDB through the API, so load it before the first render.
loadCatalog()
  .then(() => {
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
  .catch((err: unknown) => {
    root.render(
      <div style={{ padding: 32, fontFamily: 'system-ui, sans-serif' }}>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>CareerUp can’t reach its server</h1>
        <p style={{ marginTop: 8 }}>{errorMessage(err)}</p>
        <p style={{ marginTop: 8, color: '#666' }}>Start the API (<code>npm run dev</code> in the server folder) and MongoDB, then refresh.</p>
      </div>,
    )
  })
