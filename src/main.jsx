/**
 * Application entry.
 *
 * Why it exists:
 * index.html loads this module as the production entry. The startup order
 * here is intentional: fonts first (preload + weight stylesheets so text
 * renders in the right face), then the global stylesheet, then the App
 * tree. Rearranging the import order changes render timing.
 *
 * Used by:
 * index.html (module script) - the only entry in the production build.
 *
 * Data:
 * None directly; App and its sections read src/data/*.json themselves.
 *
 * Routing:
 * App is wrapped in BrowserRouter so the site has real paths: "/" is the
 * landing page and "/offices/:officeId" is a per-office detail page (see
 * App.jsx). Netlify redirects unknown paths back to index.html (netlify.
 * toml) so deep links resolve client-side.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './fonts'
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-700.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
