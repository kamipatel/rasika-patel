import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import App from './App'
import './styles/tailwind.css'
import './styles/tokens.css'
import './index.css'
import './styles/ideas.css'

/* A case study's prerendered first frame (scripts/prerender.js) stays on screen
   as the Suspense fallback while that page's chunk loads, so the swap from
   static HTML to React never flashes blank. Captured before React clears it. */
const rootEl = document.getElementById('root')
window.__firstFrame = rootEl.querySelector('.cf') ? rootEl.innerHTML : ''
window.__firstFramePath = window.location.pathname.replace(/\/$/, '')

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>
)
