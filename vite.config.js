import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Vite build configuration.
 *
 * Why it exists:
 * Centralizes the Vite plugins for the project. Tailwind v4 is wired
 * through its dedicated Vite plugin rather than a PostCSS config file,
 * which is the current recommended setup.
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
