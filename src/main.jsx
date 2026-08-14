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
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts'
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-700.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
